import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import type { Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

type ParcelFeature = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;
type Bounds = { west: number; south: number; east: number; north: number; zoom: number };
type LandParcelMapProps = {
  boundary: GeoJSON.Geometry | null;
  coordinates: { latitude: number; longitude: number };
  satellite: boolean;
  showBoundary: boolean;
  showMarker?: boolean;
  focusZoom?: number;
  parcelFeatures?: ParcelFeature[];
  selectedParcelId?: string | null;
  onParcelSelect?: (feature: ParcelFeature) => void;
  onViewportChange?: (bounds: Bounds) => void;
  onMapCoordinateSelect?: (point: { latitude: number; longitude: number }) => void;
};

const satelliteStyle = {
  version: 8 as const,
  sources: {
    imagery: {
      type: "raster" as const,
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community",
    },
    labels: {
      type: "raster" as const,
      tiles: [
        "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "Labels © Esri",
    },
  },
  layers: [
    { id: "imagery", type: "raster" as const, source: "imagery" },
    { id: "labels", type: "raster" as const, source: "labels", paint: { "raster-opacity": 0.8 } },
  ],
};
const standardStyle: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    openstreetmap: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    },
  },
  layers: [{ id: "openstreetmap", type: "raster", source: "openstreetmap" }],
};

export function LandParcelMap({
  boundary,
  coordinates,
  satellite,
  showBoundary,
  showMarker = false,
  focusZoom = 15,
  parcelFeatures = [],
  selectedParcelId,
  onParcelSelect,
  onViewportChange,
  onMapCoordinateSelect,
}: LandParcelMapProps) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const callbacks = useRef({ onParcelSelect, onViewportChange, onMapCoordinateSelect });
  const featuresRef = useRef(parcelFeatures);
  const latest = useRef({ boundary, coordinates, showBoundary, showMarker, selectedParcelId });
  callbacks.current = { onParcelSelect, onViewportChange, onMapCoordinateSelect };
  featuresRef.current = parcelFeatures;
  latest.current = { boundary, coordinates, showBoundary, showMarker, selectedParcelId };

  // Create one map per basemap style; latest mutable refs keep event handlers fresh.
  useEffect(() => {
    if (!nodeRef.current) return;
    const map = new maplibregl.Map({
      container: nodeRef.current,
      style: satellite ? (satelliteStyle as maplibregl.StyleSpecification) : standardStyle,
      center: [coordinates.longitude, coordinates.latitude],
      zoom: showMarker ? focusZoom : 3.5,
      attributionControl: {},
    });
    map.addControl(new maplibregl.NavigationControl(), "top-right");
    mapRef.current = map;
    const emitBounds = () => {
      const bounds = map.getBounds();
      callbacks.current.onViewportChange?.({
        west: bounds.getWest(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        north: bounds.getNorth(),
        zoom: map.getZoom(),
      });
    };
    map.on("load", () => {
      map.addSource("parcels", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        generateId: true,
      });
      map.addLayer({
        id: "parcel-fill",
        type: "fill",
        source: "parcels",
        paint: {
          "fill-color": [
            "case",
            ["boolean", ["feature-state", "hover"], false],
            "#fbbf24",
            ["==", ["get", "parcelId"], selectedParcelId ?? ""],
            "#38bdf8",
            "#377ff5",
          ],
          "fill-opacity": [
            "case",
            ["boolean", ["feature-state", "hover"], false],
            0.5,
            ["==", ["get", "parcelId"], selectedParcelId ?? ""],
            0.42,
            0.16,
          ],
        },
      });
      map.addLayer({
        id: "parcel-line",
        type: "line",
        source: "parcels",
        paint: {
          "line-color": [
            "case",
            ["boolean", ["feature-state", "hover"], false],
            "#fbbf24",
            ["==", ["get", "parcelId"], selectedParcelId ?? ""],
            "#7dd3fc",
            "#60a5fa",
          ],
          "line-width": [
            "case",
            ["boolean", ["feature-state", "hover"], false],
            2.5,
            ["==", ["get", "parcelId"], selectedParcelId ?? ""],
            3,
            1,
          ],
        },
      });
      map.addSource("selected-boundary", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "selected-boundary-line",
        type: "line",
        source: "selected-boundary",
        paint: { "line-color": "#fbbf24", "line-width": 4 },
      });
      (map.getSource("parcels") as maplibregl.GeoJSONSource).setData({
        type: "FeatureCollection",
        features: featuresRef.current.filter((feature) => feature.geometry),
      });
      (map.getSource("selected-boundary") as maplibregl.GeoJSONSource).setData(
        latest.current.boundary
          ? { type: "Feature", geometry: latest.current.boundary, properties: {} }
          : { type: "FeatureCollection", features: [] },
      );
      if (latest.current.showMarker)
        markerRef.current = new maplibregl.Marker({ color: "#377ff5" })
          .setLngLat([latest.current.coordinates.longitude, latest.current.coordinates.latitude])
          .addTo(map);
      map.on("click", "parcel-fill", (event) => {
        const feature = event.features?.[0] as unknown as ParcelFeature | undefined;
        if (feature) callbacks.current.onParcelSelect?.(feature);
      });
      let hoveredFeatureId: string | number | undefined;
      map.on("mousemove", "parcel-fill", (event) => {
        const featureId = event.features?.[0]?.id;
        if (featureId === undefined || featureId === hoveredFeatureId) return;
        if (hoveredFeatureId !== undefined)
          map.setFeatureState({ source: "parcels", id: hoveredFeatureId }, { hover: false });
        hoveredFeatureId = featureId;
        map.setFeatureState({ source: "parcels", id: hoveredFeatureId }, { hover: true });
      });
      map.on("mouseenter", "parcel-fill", (event) => {
        map.getCanvas().style.cursor = "pointer";
        const feature = event.features?.[0];
        if (!feature) return;
        const props = feature.properties ?? {};
        const popupContent = document.createElement("div");
        const addressLine = document.createElement("strong");
        addressLine.textContent = String(props["address"] ?? "Parcel");
        const apnLine = document.createElement("div");
        apnLine.textContent = `APN ${String(props["apn"] ?? "not listed")}`;
        popupContent.append(addressLine, apnLine);
        popupRef.current?.remove();
        popupRef.current = new maplibregl.Popup({
          closeButton: false,
          closeOnClick: false,
          offset: 8,
        })
          .setLngLat(event.lngLat)
          .setDOMContent(popupContent)
          .addTo(map);
      });
      map.on("mouseleave", "parcel-fill", () => {
        map.getCanvas().style.cursor = "crosshair";
        if (hoveredFeatureId !== undefined)
          map.setFeatureState({ source: "parcels", id: hoveredFeatureId }, { hover: false });
        hoveredFeatureId = undefined;
        popupRef.current?.remove();
        popupRef.current = null;
      });
      map.on("click", (event) => {
        if (map.queryRenderedFeatures(event.point, { layers: ["parcel-fill"] }).length) return;
        callbacks.current.onMapCoordinateSelect?.({
          latitude: event.lngLat.lat,
          longitude: event.lngLat.lng,
        });
      });
      map.on("moveend", emitBounds);
      map.getCanvas().style.cursor = "crosshair";
      emitBounds();
    });
    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      popupRef.current?.remove();
      popupRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // Map style and initial setup only; changing parcel data updates its GeoJSON source below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [satellite]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!map.isStyleLoaded()) {
      map.once("load", () => {
        if (!map.getSource("parcels")) return;
        (map.getSource("parcels") as maplibregl.GeoJSONSource).setData({
          type: "FeatureCollection",
          features: featuresRef.current.filter((feature) => feature.geometry),
        });
        (map.getSource("selected-boundary") as maplibregl.GeoJSONSource).setData(
          latest.current.boundary
            ? { type: "Feature", geometry: latest.current.boundary, properties: {} }
            : { type: "FeatureCollection", features: [] },
        );
      });
      return;
    }
    const collection: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: parcelFeatures.filter((feature) => feature.geometry),
    };
    (map.getSource("parcels") as maplibregl.GeoJSONSource | undefined)?.setData(collection);
    if (boundary)
      (map.getSource("selected-boundary") as maplibregl.GeoJSONSource | undefined)?.setData({
        type: "Feature",
        geometry: boundary,
        properties: {},
      });
    else
      (map.getSource("selected-boundary") as maplibregl.GeoJSONSource | undefined)?.setData({
        type: "FeatureCollection",
        features: [],
      });
    map.setLayoutProperty("parcel-fill", "visibility", showBoundary ? "visible" : "none");
    map.setLayoutProperty("parcel-line", "visibility", showBoundary ? "visible" : "none");
    map.setLayoutProperty(
      "selected-boundary-line",
      "visibility",
      showBoundary ? "visible" : "none",
    );
    map.setPaintProperty("parcel-fill", "fill-color", [
      "case",
      ["boolean", ["feature-state", "hover"], false],
      "#fbbf24",
      ["==", ["get", "parcelId"], selectedParcelId ?? ""],
      "#38bdf8",
      "#377ff5",
    ]);
    map.setPaintProperty("parcel-fill", "fill-opacity", [
      "case",
      ["boolean", ["feature-state", "hover"], false],
      0.5,
      ["==", ["get", "parcelId"], selectedParcelId ?? ""],
      0.42,
      0.16,
    ]);
    map.setPaintProperty("parcel-line", "line-color", [
      "case",
      ["boolean", ["feature-state", "hover"], false],
      "#fbbf24",
      ["==", ["get", "parcelId"], selectedParcelId ?? ""],
      "#7dd3fc",
      "#60a5fa",
    ]);
    map.setPaintProperty("parcel-line", "line-width", [
      "case",
      ["boolean", ["feature-state", "hover"], false],
      2.5,
      ["==", ["get", "parcelId"], selectedParcelId ?? ""],
      3,
      1,
    ]);
    if (selectedParcelId) {
      const selected = parcelFeatures.find(
        (feature) => String(feature.properties?.["parcelId"] ?? "") === selectedParcelId,
      );
      const points: [number, number][] = [];
      const collectPoints = (value: unknown) => {
        if (!Array.isArray(value)) return;
        if (value.length >= 2 && typeof value[0] === "number" && typeof value[1] === "number") {
          points.push([value[0], value[1]]);
          return;
        }
        value.forEach(collectPoints);
      };
      if (selected?.geometry && "coordinates" in selected.geometry)
        collectPoints(selected.geometry.coordinates);
      if (points.length) {
        const parcelBounds = points.reduce(
          (bounds, point) => bounds.extend(point),
          new maplibregl.LngLatBounds(points[0]!, points[0]!),
        );
        map.fitBounds(parcelBounds, { padding: 64, maxZoom: 18, duration: 500 });
      }
    }
    markerRef.current?.remove();
    markerRef.current = null;
    if (showMarker)
      markerRef.current = new maplibregl.Marker({ color: "#377ff5" })
        .setLngLat([coordinates.longitude, coordinates.latitude])
        .addTo(map);
  }, [
    boundary,
    coordinates.latitude,
    coordinates.longitude,
    parcelFeatures,
    selectedParcelId,
    showBoundary,
    showMarker,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [coordinates.longitude, coordinates.latitude],
      zoom: showMarker ? focusZoom : 3.5,
      essential: true,
    });
  }, [coordinates.latitude, coordinates.longitude, focusZoom, showMarker]);

  return (
    <div
      ref={nodeRef}
      className="h-full min-h-[320px] w-full overflow-hidden rounded-xl"
      aria-label="Map showing US parcels"
    />
  );
}
