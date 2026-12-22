import { createHash } from "node:crypto";
import { ConciergeEmbedding, PropertyModel } from "./models.ts";

const modelName = () => process.env["AI_EMBEDDING_MODEL"]?.trim() || "Xenova/all-MiniLM-L6-v2";
const cache = new Map<string, number[]>();
let loading: Promise<Extractor> | null = null;
let state: "idle" | "loading" | "ready" | "failed" = "idle";
let failures = 0;
let generationFailures = 0;
let retryAt = 0;
type Extractor = (text: string | string[], options: { pooling: "mean"; normalize: true }) => Promise<{ tolist(): number[][] | number[] }>;
export function embeddingStatus() {
  return { state, failures, generationFailures, model: modelName(), device: "cpu" };
}
async function extractor(): Promise<Extractor> {
  if (loading) return loading;
  if (Date.now() < retryAt) throw new Error("Embedding model temporarily unavailable.");
  state = "loading";
  loading = (async () => {
    try {
      if ((process.env["AI_EMBEDDING_DEVICE"] || "cpu") !== "cpu")
        throw new Error("Only CPU embedding execution is configured.");
      const { pipeline, env } = await import("@huggingface/transformers");
      if (process.env["AI_EMBEDDING_CACHE_DIR"]) env.cacheDir = process.env["AI_EMBEDDING_CACHE_DIR"];
      env.allowRemoteModels = process.env["AI_EMBEDDING_OFFLINE"] !== "true";
      const result = await pipeline("feature-extraction", modelName(), {
        device: "cpu", dtype: "q8",
        session_options: { intraOpNumThreads: 2, interOpNumThreads: 1 },
      });
      state = "ready";
      return result as unknown as Extractor;
    } catch {
      state = "failed"; failures++; retryAt = Date.now() + 60_000;
      loading = null;
      throw new Error("Local embedding model could not be loaded.");
    }
  })();
  return loading;
}
let inferenceTail: Promise<unknown> = Promise.resolve();
let pending = 0;
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (!texts.length) return [];
  if (pending >= 8) throw new Error("Local embedding queue is busy.");
  pending++;
  const job = inferenceTail.then(async () => {
    const extract = await extractor();
    return extract(texts.map(t => t.slice(0, 8000)), { pooling: "mean", normalize: true });
  });
  inferenceTail = job.catch(() => {}).finally(() => { pending--; });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const output = await Promise.race([
      job,
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Embedding timeout.")), 30_000); }),
    ]);
    const vectors = output.tolist();
    if (!Array.isArray(vectors[0]) || !(vectors as number[][]).every(v => v.length && v.every(Number.isFinite)))
      throw new Error("Invalid embedding output.");
    return vectors as number[][];
  } catch (error) {
    generationFailures++;
    throw error;
  } finally { if (timer) clearTimeout(timer); }
}

/** Refresh only the affected cache entry after an application-side listing change. */
export function scheduleConciergePropertyRefresh(id: string) {
  if (process.env["AI_PROPERTY_CONCIERGE_ENABLED"] === "false" ||
      process.env["AI_EMBEDDING_CACHE_ENABLED"] === "false") return;
  void (async () => {
    const property = await PropertyModel.findOne({
      _id: id, status: { $in: ["published", "active"] }, listingType: "rent",
    }).select("_id title description features city propertyType").lean();
    if (property) await propertyVectors([property]);
    else await ConciergeEmbedding.deleteMany({ propertyId: id });
  })().catch(() => console.warn("[concierge] Property cache refresh failed; periodic refresh will retry."));
}
export function cosine(a: number[], b: number[]) {
  if (a.length !== b.length || !a.length) return 0;
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]! * b[i]!; aa += a[i]! ** 2; bb += b[i]! ** 2; }
  return aa && bb ? Math.max(0, dot / Math.sqrt(aa * bb)) : 0;
}
type SearchDocument = { _id: unknown; title: string; description?: string | null; features?: string[]; city?: string | null; propertyType?: string | null };
function searchable(doc: SearchDocument) {
  return [doc.title, doc.description, doc.city, doc.propertyType, ...(doc.features ?? [])].filter(Boolean).join(" ").slice(0, 8000);
}
let vectorTail: Promise<unknown> = Promise.resolve();
let vectorJobs = 0;
export async function propertyVectors(docs: SearchDocument[]) {
  if (vectorJobs >= 8) throw new Error("Property embedding queue is busy.");
  vectorJobs++;
  const job = vectorTail.then(() => generatePropertyVectors(docs));
  vectorTail = job.catch(() => {}).finally(() => { vectorJobs--; });
  return job;
}
async function generatePropertyVectors(docs: SearchDocument[]) {
  const model = modelName();
  const entries = docs.map(doc => {
    const text = searchable(doc);
    const fingerprint = createHash("sha256").update(text).digest("hex");
    return { id: String(doc._id), text, fingerprint, key: model + ":" + fingerprint };
  });
  const vectors = new Map<string, number[]>();
  if (process.env["AI_EMBEDDING_CACHE_ENABLED"] !== "false") {
    const stored = await ConciergeEmbedding.find({ model, propertyId: { $in: entries.map(e => e.id) } }).lean();
    for (const entry of entries) {
      const hit = stored.find(row => String(row.propertyId) === entry.id && row.fingerprint === entry.fingerprint);
      const value = cache.get(entry.key) ?? hit?.vector;
      if (value) vectors.set(entry.id, value);
    }
  }
  const missing = entries.filter(e => !vectors.has(e.id));
  const size = Math.max(1, Math.min(32, Number(process.env["AI_EMBEDDING_BATCH_SIZE"]) || 16));
  for (let i = 0; i < missing.length; i += size) {
    const batch = missing.slice(i, i + size);
    const values = await embedTexts(batch.map(e => e.text));
    const writes: Parameters<typeof ConciergeEmbedding.bulkWrite>[0] = [];
    batch.forEach((entry, index) => {
      const vector = values[index];
      if (!vector) return;
      vectors.set(entry.id, vector);
      if (process.env["AI_EMBEDDING_CACHE_ENABLED"] !== "false") {
        if (cache.size >= 1000) cache.delete(cache.keys().next().value!);
        cache.set(entry.key, vector);
        writes.push({ updateOne: { filter: { propertyId: entry.id, model }, update: { $set: { fingerprint: entry.fingerprint, vector } }, upsert: true } });
      }
    });
    if (writes.length) await ConciergeEmbedding.bulkWrite(writes);
  }
  return vectors;
}

let indexing = false;
export async function refreshConciergeEmbeddings() {
  if (indexing || process.env["AI_EMBEDDING_CACHE_ENABLED"] === "false") return;
  indexing = true;
  try {
    const cursor = PropertyModel.find({ status: { $in: ["published", "active"] }, listingType: "rent" })
      .select("_id title description features city propertyType").lean().cursor();
    let batch: SearchDocument[] = [];
    for await (const doc of cursor) {
      batch.push(doc);
      if (batch.length === 16) { await propertyVectors(batch); batch = []; }
    }
    if (batch.length) await propertyVectors(batch);
    // Remove cache entries for listings that no longer exist or are no longer active rentals.
    const stale = ConciergeEmbedding.find({ model: modelName() }).select("propertyId").lean().cursor();
    for await (const entry of stale) {
      const exists = await PropertyModel.exists({ _id: entry.propertyId, status: { $in: ["published", "active"] }, listingType: "rent" });
      if (!exists) await ConciergeEmbedding.deleteOne({ _id: entry._id });
    }
  } finally { indexing = false; }
}
