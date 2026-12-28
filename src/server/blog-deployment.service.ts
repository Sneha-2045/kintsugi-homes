type DeploymentDependencies = { env?: NodeJS.ProcessEnv; fetcher?: typeof fetch; now?: () => Date };

export type VercelDeploymentStatus = {
  configured: boolean;
  status: "unconfigured" | "unknown" | "building" | "ready" | "error";
  checkedAt: string;
  deploymentUrl: string | null;
  commitSha: string | null;
  error: string | null;
};

export async function checkVercelDeploymentStatus(
  dependencies: DeploymentDependencies = {},
): Promise<VercelDeploymentStatus> {
  const env = dependencies.env ?? process.env;
  const token = env["VERCEL_API_TOKEN"]?.trim();
  const projectId = env["VERCEL_PROJECT_ID"]?.trim();
  const teamId = env["VERCEL_TEAM_ID"]?.trim();
  const checkedAt = (dependencies.now?.() ?? new Date()).toISOString();
  const configured = Boolean(token && projectId);
  const result: VercelDeploymentStatus = {
    configured,
    status: configured ? "unknown" : "unconfigured",
    checkedAt,
    deploymentUrl: null,
    commitSha: null,
    error: configured ? null : "Vercel API token and project ID are not configured.",
  };
  if (!configured || !token || !projectId) return result;

  const url = new URL("https://api.vercel.com/v6/deployments");
  url.searchParams.set("projectId", projectId);
  url.searchParams.set("target", "production");
  url.searchParams.set("limit", "1");
  if (teamId) url.searchParams.set("teamId", teamId);
  try {
    const response = await (dependencies.fetcher ?? fetch)(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      result.status = "error";
      result.error = `Vercel deployment lookup returned HTTP ${response.status}.`;
      return result;
    }
    const body = (await response.json()) as { deployments?: unknown };
    if (!Array.isArray(body.deployments)) {
      result.status = "error";
      result.error = "Vercel returned an invalid deployment listing.";
      return result;
    }
    const deployment = body.deployments[0];
    if (!deployment || typeof deployment !== "object") {
      result.status = "unknown";
      result.error = "No production deployment was returned for the configured Vercel project.";
      return result;
    }
    const record = deployment as Record<string, unknown>;
    const state = String(record["readyState"] ?? record["state"] ?? "").toUpperCase();
    result.status =
      state === "READY"
        ? "ready"
        : ["BUILDING", "INITIALIZING", "QUEUED"].includes(state)
          ? "building"
          : ["ERROR", "CANCELED"].includes(state)
            ? "error"
            : "unknown";
    if (typeof record["url"] === "string") result.deploymentUrl = `https://${record["url"]}`;
    const meta = record["meta"];
    if (meta && typeof meta === "object") {
      const sha = (meta as Record<string, unknown>)["githubCommitSha"];
      if (typeof sha === "string") result.commitSha = sha;
    }
    if (result.status === "unknown")
      result.error = "Vercel returned an unrecognized production deployment state.";
    return result;
  } catch (error) {
    result.status = "error";
    result.error =
      error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name)
        ? "Vercel deployment lookup timed out."
        : "Vercel deployment lookup failed.";
    return result;
  }
}
