import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Download,
  Layers3,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/common/Button";
import { PageShell } from "@/components/layout/PageShell";
import { LandParcelMap } from "@/components/map/LandParcelMap";
import { api, ApiError } from "@/lib/api";

type DataSource = {
  provider: string;
  status: "available" | "unavailable";
  retrievedAt: string;
  dataVintage?: string;
  message?: string;
  url: string;
};
type Analysis = {
  status: "available" | "unavailable";
  provider: string;
  retrievedAt: string;
  value?: unknown;
  message?: string;
  url: string;
  dataVintage?: string;
};
type Report = {
  reportId?: string;
  parcelId: string;
  address: string;
  apn?: string | null;
  coordinates: { latitude: number; longitude: number };
  boundary: GeoJSON.Geometry | null;
  parcel: Record<string, unknown>;
  analyses: Record<string, Analysis>;
  feasibility: {
    score: number | null;
    coveragePercent: number;
    confidence: string;
    methodology: string;
    components: Array<{ name: string; score: number; explanation: string }>;
    riskScores: Record<string, number | null>;
    riskScoreCoverage: Record<string, string>;
    zoningCompatibility: { status: string; classification?: string; message: string };
    recommendations: string[];
    dueDiligence: string[];
  };
  dataSources: DataSource[];
  retrievedAt: string;
};
type SavedReport = Pick<Report, "reportId" | "parcelId" | "address" | "apn" | "retrievedAt"> & {
  feasibility?: Report["feasibility"];
};
type LocationOption = {
  id: string;
  title: string;
  address: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  location: string;
  latitude: number | null;
  longitude: number | null;
};
const DEFAULT_MAP_CENTER = { latitude: 39.8283, longitude: -98.5795 };

export const Route = createFileRoute("/land-intelligence")({
  head: () => ({
    meta: [
      { title: "Land Intelligence | Rylestate" },
      {
        name: "description",
        content:
          "Review parcel records, mapped hazards, terrain and source-backed land feasibility indicators.",
      },
    ],
  }),
  component: LandIntelligencePage,
});

function LandIntelligencePage() {
  const { user } = useAuth();
  const [address, setAddress] = useState("");
  const [apn, setApn] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [locationOptions, setLocationOptions] = useState<LocationOption[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [satellite, setSatellite] = useState(false);
  const [showBoundary, setShowBoundary] = useState(true);

  const selectMapPoint = useCallback((point: { latitude: number; longitude: number }) => {
    setReport(null);
    setLatitude(point.latitude.toFixed(6));
    setLongitude(point.longitude.toFixed(6));
    setAddress("");
    setApn("");
  }, []);

  const loadReports = useCallback(async () => {
    if (!user) return;
    try {
      const result = await api<{ reports: SavedReport[] }>("/api/land-intelligence/reports");
      setSavedReports(result.reports);
    } catch {
      /* Keep the analysis usable if report history is temporarily unavailable. */
    }
  }, [user]);
  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  useEffect(() => {
    const query = address.trim();
    if (!locationDropdownOpen) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setLocationsLoading(true);
      try {
        const result = await api<{ properties: LocationOption[] }>(
          `/api/properties/search?${query.length >= 2 ? `q=${encodeURIComponent(query)}&` : ""}limit=20&sortBy=updatedAt&sortOrder=desc`,
        );
        if (active)
          setLocationOptions(
            result.properties.filter((item) => item.latitude !== null && item.longitude !== null),
          );
      } catch {
        if (active) setLocationOptions([]);
      } finally {
        if (active) setLocationsLoading(false);
      }
    }, 450);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [address, locationDropdownOpen]);

  const hasCoordinates = Boolean(latitude.trim() && longitude.trim());
  const canAnalyze = Boolean(apn.trim() || hasCoordinates || /\d/.test(address));
  const parsedLatitude = Number(latitude);
  const parsedLongitude = Number(longitude);
  const hasValidMapCoordinates =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Number.isFinite(parsedLatitude) &&
    Number.isFinite(parsedLongitude) &&
    parsedLatitude >= -90 &&
    parsedLatitude <= 90 &&
    parsedLongitude >= -180 &&
    parsedLongitude <= 180;
  const mapCoordinates = hasValidMapCoordinates
    ? { latitude: parsedLatitude, longitude: parsedLongitude }
    : (report?.coordinates ?? DEFAULT_MAP_CENTER);

  function selectLocation(option: LocationOption) {
    if (option.latitude === null || option.longitude === null) return;
    setReport(null);
    setAddress(option.address ?? option.title);
    setApn("");
    setLatitude(String(option.latitude));
    setLongitude(String(option.longitude));
    setLocationDropdownOpen(false);
    setError("");
  }

  async function analyze(
    refresh = false,
    search?: { address?: string; apn?: string; latitude?: number; longitude?: number },
  ) {
    if (!apn.trim() && !hasCoordinates && !/\d/.test(address)) return;
    const input = search ?? {
      ...(address.trim() ? { address: address.trim() } : {}),
      ...(apn.trim() ? { apn: apn.trim() } : {}),
      ...(latitude.trim() && longitude.trim()
        ? { latitude: Number(latitude), longitude: Number(longitude) }
        : {}),
    };
    setLoading(true);
    setError("");
    try {
      const result = await api<Report>(
        `/api/land-intelligence/${refresh ? "refresh" : "analyze"}`,
        { method: "POST", body: JSON.stringify(input) },
      );
      setReport(result);
      setAddress(result.address);
      setApn(result.apn ?? "");
      setLatitude(String(result.coordinates.latitude));
      setLongitude(String(result.coordinates.longitude));
      await loadReports();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : "Parcel analysis could not be completed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function openReport(saved: SavedReport) {
    setLoading(true);
    setError("");
    try {
      const loaded = await api<Report>(`/api/land-intelligence/reports/${saved.reportId}`);
      setReport({
        ...loaded,
        reportId: String((loaded as Report & { _id?: string })._id ?? saved.reportId),
      });
      setAddress(loaded.address);
      setApn(loaded.apn ?? "");
      setLatitude(String(loaded.coordinates.latitude));
      setLongitude(String(loaded.coordinates.longitude));
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Saved report could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  const flood = report?.analyses["flood"];
  const terrain = report?.analyses["terrain"];
  const soil = report?.analyses["soil"];
  const wildfire = report?.analyses["wildfire"];
  const environment = report?.analyses["environment"];
  const amenities = report?.analyses["amenities"];
  const zoning = report?.feasibility.zoningCompatibility;

  return (
    <PageShell
      title="Land Intelligence"
      description="Parcel-level property research with source attribution and clear data coverage."
    >
      <div className="space-y-8">
        <section
          className="rounded-2xl border border-border bg-card p-5 md:p-7"
          aria-label="Search for a land parcel"
        >
          <div className="mb-5 flex items-start gap-3">
            <span className="rounded-xl bg-primary/10 p-3 text-primary-light">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-semibold">Analyze a US parcel</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search a street address, assessor parcel number, or map coordinates. Results are
                preliminary research, not a development approval.
              </p>
            </div>
          </div>
          <form
            className="grid gap-3 md:grid-cols-2 xl:grid-cols-4"
            onSubmit={(event) => {
              event.preventDefault();
              void analyze();
            }}
          >
            <label className="text-sm font-medium">
              Location
              <div className="relative mt-1.5">
                <input
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={locationDropdownOpen}
                  aria-controls="land-location-options"
                  value={address}
                  onFocus={() => setLocationDropdownOpen(true)}
                  onBlur={() => window.setTimeout(() => setLocationDropdownOpen(false), 150)}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    setReport(null);
                    setApn("");
                    setLatitude("");
                    setLongitude("");
                    setLocationDropdownOpen(true);
                    setError("");
                  }}
                  placeholder="Type a city or street address"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground"
                />
                {locationDropdownOpen ? (
                  <div
                    id="land-location-options"
                    role="listbox"
                    className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-xl"
                  >
                    {locationsLoading ? (
                      <p className="px-3 py-2 text-sm text-muted-foreground">
                        Finding available locations…
                      </p>
                    ) : locationOptions.length ? (
                      locationOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => selectLocation(option)}
                          className="block w-full rounded-lg px-3 py-2 text-left hover:bg-primary/10 focus:bg-primary/10 focus:outline-none"
                        >
                          <span className="block text-sm font-medium">
                            {option.address ?? option.title}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {option.location ||
                              [option.city, option.state, option.zipCode]
                                .filter(Boolean)
                                .join(", ")}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-2 text-sm text-muted-foreground">
                        No matching available locations. Keep typing or enter an APN or coordinates.
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
            </label>
            <label className="text-sm font-medium">
              APN (optional)
              <input
                value={apn}
                onChange={(event) => {
                  setApn(event.target.value);
                  setReport(null);
                }}
                placeholder="County parcel number"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground"
              />
            </label>
            <label className="text-sm font-medium">
              Latitude
              <input
                inputMode="decimal"
                value={latitude}
                onChange={(event) => {
                  setLatitude(event.target.value);
                  setReport(null);
                }}
                placeholder="30.2672"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground"
              />
            </label>
            <label className="text-sm font-medium">
              Longitude
              <input
                inputMode="decimal"
                value={longitude}
                onChange={(event) => {
                  setLongitude(event.target.value);
                  setReport(null);
                }}
                placeholder="-97.7431"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground"
              />
            </label>
            <div className="flex items-end md:col-span-2 xl:col-span-4">
              <Button type="submit" disabled={loading || !canAnalyze} className="min-w-44">
                {loading ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Search className="mr-2 h-4 w-4" />
                )}
                Analyze parcel
              </Button>
            </div>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">
            Locations are matched against available property listings. Selecting one fills its
            latitude and longitude automatically. Regrid bills by parcel records returned. A nearby
            lookup is capped at 10 records; repeated refreshes use the same plan quota when data is
            fetched again.
          </p>
          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}
        </section>

        <section
          className="overflow-hidden rounded-2xl border border-border bg-card"
          aria-label="Location map"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
            <div>
              <h2 className="font-semibold">Location map</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {hasValidMapCoordinates || report
                  ? "Click the map to choose a different location."
                  : "The map is ready. Click anywhere to set parcel coordinates, or choose a location above."}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSatellite(!satellite)}
                className="rounded-lg border border-border px-3 py-2 text-sm"
              >
                {satellite ? "Switch to OpenStreetMap" : "Switch to satellite"}
              </button>
              {report?.boundary ? (
                <button
                  type="button"
                  onClick={() => setShowBoundary(!showBoundary)}
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <Layers3 className="mr-1 inline h-4 w-4" />
                  {showBoundary ? "Hide boundary" : "Show boundary"}
                </button>
              ) : null}
            </div>
          </div>
          <div className="h-[420px]">
            <LandParcelMap
              boundary={report?.boundary ?? null}
              coordinates={mapCoordinates}
              satellite={satellite}
              showBoundary={showBoundary}
              showMarker={hasValidMapCoordinates || Boolean(report)}
              onMapCoordinateSelect={selectMapPoint}
            />
          </div>
        </section>

        {savedReports.length ? (
          <section aria-labelledby="saved-land-reports">
            <h2 id="saved-land-reports" className="mb-3 text-lg font-semibold">
              Your saved parcel reports
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {savedReports.map((saved) => (
                <button
                  type="button"
                  key={saved.reportId}
                  onClick={() => void openReport(saved)}
                  className="min-w-64 rounded-xl border border-border bg-card p-4 text-left hover:border-primary/50"
                >
                  <span className="block font-medium">{saved.address}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    APN {saved.apn ?? "not provided"} ·{" "}
                    {new Date(saved.retrievedAt).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {report ? (
          <article className="space-y-6" aria-label="Land feasibility report">
            <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 md:p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary-light">
                  Parcel report
                </p>
                <h2 className="mt-2 text-2xl font-bold">{report.address}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  APN {String(report.apn ?? "Not supplied")} · Retrieved{" "}
                  {new Date(report.retrievedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading}
                  onClick={() => void analyze(true)}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
                <Button type="button" variant="outline" onClick={() => window.print()}>
                  <Download className="mr-2 h-4 w-4" />
                  Export / print PDF
                </Button>
              </div>
            </header>

            <div className="grid gap-5">
              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary-light" />
                  <h3 className="font-semibold">Preliminary feasibility</h3>
                </div>
                <div className="mt-5 flex items-end gap-2">
                  <strong className="text-5xl">{report.feasibility.score ?? "—"}</strong>
                  <span className="pb-1 text-muted-foreground">/ 100</span>
                </div>
                <p className="mt-2 text-sm font-medium capitalize">
                  {report.feasibility.confidence} confidence · {report.feasibility.coveragePercent}%
                  weighted coverage
                </p>
                <p className="mt-4 text-sm text-muted-foreground">
                  {report.feasibility.methodology}
                </p>
                <div className="mt-5 space-y-3">
                  {report.feasibility.components.map((part) => (
                    <div key={part.name} className="rounded-lg bg-background p-3">
                      <div className="flex justify-between gap-3 text-sm font-medium">
                        <span className="capitalize">{part.name}</span>
                        <span>{part.score}/100</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{part.explanation}</p>
                    </div>
                  ))}
                </div>
                <h4 className="mt-5 text-sm font-semibold">Risk & suitability indicators</h4>
                <dl className="mt-2 space-y-2 text-sm">
                  {Object.entries(report.feasibility.riskScores).map(([name, value]) => (
                    <div
                      key={name}
                      className="flex items-start justify-between gap-3 border-b border-border py-2"
                    >
                      <dt className="capitalize">{name.replace(/([A-Z])/g, " $1")}</dt>
                      <dd className="text-right">
                        <span className="font-semibold">
                          {value === null ? "Unknown" : `${value}/100`}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {report.feasibility.riskScoreCoverage[name] ?? "Unknown"}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            <section
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
              aria-label="Parcel intelligence data"
            >
              <DataCard title="Parcel & assessment" result={report.analyses["parcel"]}>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <Field label="Acreage" value={report.parcel["acreage"]} />
                  <Field label="Land use" value={report.parcel["landUse"]} />
                  <Field label="Assessed value" value={report.parcel["assessedValue"]} />
                  <Field label="Owner" value={report.parcel["owner"]} />
                  <Field label="County" value={report.parcel["county"]} />
                  <Field label="Data updated" value={report.parcel["lastUpdated"]} />
                </dl>
              </DataCard>
              <DataCard title="Zoning & land use" result={report.analyses["parcel"]}>
                <p className="text-sm">
                  <strong>{zoning?.classification ?? "No zoning classification returned"}</strong>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{zoning?.message}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Confirm restrictions, permitted uses and entitlements with the local planning
                  authority.
                </p>
              </DataCard>
              <DataCard title="Flood mapping" result={flood}>
                <p className="text-sm">
                  {flood?.status === "available"
                    ? (flood.value?.["mappedIntersections"] as unknown[] | undefined)?.length
                      ? "Mapped FEMA flood feature(s) intersect this parcel search."
                      : "No FEMA NFHL feature intersected this geometry."
                    : "Flood map data unavailable."}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  A missing mapped intersection does not establish that the parcel is free from
                  flood risk.
                </p>
              </DataCard>
              <DataCard title="Terrain & elevation" result={terrain}>
                <ValueSummary
                  value={terrain?.value}
                  keys={[
                    ["Elevation (m)", "elevationMeters"],
                    ["Approx. slope (%)", "estimatedSlopePercent"],
                    ["Method", "method"],
                  ]}
                />
              </DataCard>
              <DataCard title="Soils" result={soil}>
                <ValueSummary
                  value={soil?.value}
                  keys={[
                    ["Map unit", "mapUnitName"],
                    ["Map symbol", "mapSymbol"],
                    ["Note", "note"],
                  ]}
                />
              </DataCard>
              <DataCard title="Wildfire potential" result={wildfire}>
                <ValueSummary value={wildfire?.value} />
              </DataCard>
              <DataCard title="Environmental records" result={environment}>
                <NearbyRecords
                  value={environment?.value}
                  nameKeys={["FacilityName", "facility_name", "name"]}
                  detailKeys={["searchedProgram", "CityName", "StateAbbr"]}
                  empty="No nearby records were returned in the searched EPA programs."
                />
                <p className="text-sm text-muted-foreground">
                  EPA FRS facility searches cover SEMS Superfund, RCRAInfo and TRI records within a
                  five-mile radius. These program records do not describe every environmental
                  condition or establish contamination at this parcel.
                </p>
              </DataCard>
              <DataCard title="Nearby amenities" result={amenities}>
                <NearbyRecords
                  value={
                    amenities?.value &&
                    typeof amenities.value === "object" &&
                    "records" in amenities.value
                      ? (amenities.value as { records: unknown[] }).records
                      : undefined
                  }
                  nameKeys={["name"]}
                  detailKeys={["category", "distanceMeters"]}
                  empty="No nearby amenities were returned."
                />
                <a
                  className="mt-2 inline-block text-xs text-primary-light underline"
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                >
                  © OpenStreetMap contributors
                </a>
              </DataCard>
              <DataCard title="Nearby parcels & sale records" result={report.analyses["market"]}>
                <ValueSummary
                  value={report.analyses["market"]?.value}
                  keys={[
                    ["Search radius (m)", "radiusMeters"],
                    ["Maximum records", "resultLimit"],
                    ["Note", "note"],
                  ]}
                />
                <NearbyRecords
                  value={
                    report.analyses["market"]?.value &&
                    typeof report.analyses["market"]?.value === "object" &&
                    "records" in report.analyses["market"]!.value
                      ? (report.analyses["market"]!.value as { records: unknown[] }).records
                      : undefined
                  }
                  nameKeys={["address", "apn", "regridId"]}
                  detailKeys={[
                    "acreage",
                    "assessedValue",
                    "lastSalePrice",
                    "lastSaleDate",
                    "landUse",
                  ]}
                  empty="No nearby parcel records were returned."
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Nearby parcel records may not be comparable sales; confirm transaction fields,
                  sale dates and parcel characteristics before using them as comps.
                </p>
              </DataCard>
              <DataCard title="Mapped area context" result={amenities}>
                <ValueSummary
                  value={amenities?.value}
                  keys={[
                    ["Mapped places", "count"],
                    ["Categories", "categoryCounts"],
                    ["Search radius (m)", "radiusMeters"],
                    ["Coverage note", "note"],
                  ]}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  OpenStreetMap provides mapped places, not Census demographics, household income,
                  rent estimates, or market statistics.
                </p>
              </DataCard>
              <DataCard title="AI feasibility notes" result={report.analyses["aiNarrative"]}>
                <ValueSummary
                  value={report.analyses["aiNarrative"]?.value}
                  keys={[
                    ["Summary", "summary"],
                    ["Red flags", "redFlags"],
                    ["Data gaps", "dataGaps"],
                    ["Follow-up checks", "followUpChecks"],
                  ]}
                />
              </DataCard>
              <DataCard title="Utilities & infrastructure" result={undefined}>
                <p className="text-sm text-muted-foreground">
                  Nearby amenities can be listed from OpenStreetMap, but proximity does not
                  establish water, electricity, sewer, road access, or service capacity. Confirm
                  each with the relevant utility and local authority.
                </p>
              </DataCard>
            </section>

            <section className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Due diligence before a decision
              </h3>
              <ul className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-3">
                {report.feasibility.dueDiligence.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold">Sources and freshness</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {report.dataSources.map((source) => (
                  <li
                    key={source.provider}
                    className="flex items-start justify-between gap-3 rounded-lg bg-background p-3 text-sm"
                  >
                    <span>
                      <strong>{source.provider}</strong>
                      <span className="block text-xs text-muted-foreground">
                        {source.dataVintage ?? new Date(source.retrievedAt).toLocaleString()}
                        {source.message ? ` · ${source.message}` : ""}
                      </span>
                    </span>
                    <a
                      className="shrink-0 text-primary-light"
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Source <ArrowRight className="inline h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </article>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
            <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-primary-light" />
            <p>
              Parcel reports appear here after an analysis. Source status and data coverage stay
              visible in every report.
            </p>
          </div>
        )}
      </div>
    </PageShell>
  );
}

function Field({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words font-medium">
        {value === undefined || value === null ? "Unavailable" : String(value)}
      </dd>
    </div>
  );
}
function ValueSummary({ value, keys }: { value?: unknown; keys?: Array<[string, string]> }) {
  if (!value) return <p className="text-sm text-muted-foreground">No provider data returned.</p>;
  if (Array.isArray(value)) {
    return (
      <div className="space-y-2 text-xs text-muted-foreground">
        {value.slice(0, 5).map((row, index) => (
          <p key={index}>{typeof row === "string" ? row : JSON.stringify(row)}</p>
        ))}
      </div>
    );
  }
  if (typeof value !== "object") return <p className="break-words text-sm">{String(value)}</p>;
  const record = value as Record<string, unknown>;
  const fields =
    keys ??
    Object.entries(record)
      .filter(([, item]) => ["string", "number", "boolean"].includes(typeof item))
      .slice(0, 5)
      .map(([key]) => [key, key] as [string, string]);
  return (
    <dl className="space-y-2 text-sm">
      {fields.map(([label, key]) => (
        <div key={key}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 break-words">
            {record[key] === undefined
              ? "Unavailable"
              : Array.isArray(record[key])
                ? (record[key] as unknown[]).join(", ")
                : typeof record[key] === "object" && record[key] !== null
                  ? JSON.stringify(record[key])
                  : String(record[key])}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function NearbyRecords({
  value,
  nameKeys,
  detailKeys,
  empty,
}: {
  value?: unknown;
  nameKeys: string[];
  detailKeys: string[];
  empty: string;
}) {
  const rows = Array.isArray(value)
    ? value.filter(
        (item): item is Record<string, unknown> => Boolean(item) && typeof item === "object",
      )
    : [];
  if (!rows.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  const read = (row: Record<string, unknown>, keys: string[]) =>
    keys.map((key) => row[key]).find((item) => item !== null && item !== undefined && item !== "");
  return (
    <ul className="space-y-2">
      {rows.slice(0, 8).map((row, index) => (
        <li
          key={String(row["RegistryId"] ?? row["id"] ?? index)}
          className="rounded-lg bg-background p-2 text-sm"
        >
          <strong className="block">{String(read(row, nameKeys) ?? "Nearby record")}</strong>
          <span className="text-xs text-muted-foreground">
            {detailKeys
              .map((key) => row[key])
              .filter((item) => item !== undefined && item !== null && item !== "")
              .map((item) => (Array.isArray(item) ? item.join(", ") : String(item)))
              .join(" · ")}
          </span>
        </li>
      ))}
    </ul>
  );
}
function DataCard({
  title,
  result,
  children,
}: {
  title: string;
  result?: Analysis;
  children: React.ReactNode;
}) {
  const isAvailable = result?.status === "available";
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-semibold">{title}</h3>
        <span
          className={`rounded-full px-2 py-1 text-xs ${isAvailable ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground"}`}
        >
          {isAvailable ? "Source available" : "Unavailable"}
        </span>
      </div>
      {children}
      <p className="mt-3 border-t border-border pt-2 text-[11px] text-muted-foreground">
        {result?.provider ?? "Provider not configured"}
        {result?.dataVintage
          ? ` · ${result.dataVintage}`
          : result?.retrievedAt
            ? ` · ${new Date(result.retrievedAt).toLocaleString()}`
            : ""}
        {result?.message ? ` · ${result.message}` : ""}
      </p>
    </section>
  );
}
