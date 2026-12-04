import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import type { Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

type LandParcelMapProps = {
  boundary: GeoJSON.Geometry | null;
  coordinates: { latitude: number; longitude: number };
  satellite: boolean;
  showBoundary: boolean;
  showMarker?: boolean;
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
const parcelData: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

export function LandParcelMap({
  boundary,
  coordinates,
  satellite,
  showBoundary,
  showMarker = false,
  onMapCoordinateSelect,
}: LandParcelMapProps) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  useEffect(() => {
    if (!nodeRef.current) return;
    const map = new maplibregl.Map({
      container: nodeRef.current,
      style: satellite ? (satelliteStyle as maplibregl.StyleSpecification) : standardStyle,
      center: [coordinates.longitude, coordinates.latitude],
      zoom: showMarker ? 16 : 3.5,
      attributionControl: true,
    });
    map.addControl(new maplibregl.NavigationControl(), "top-right");
    if (onMapCoordinateSelect) {
      map.on("click", (event) =>
        onMapCoordinateSelect({ latitude: event.lngLat.lat, longitude: event.lngLat.lng }),
      );
      map.getCanvas().style.cursor = "crosshair";
    }
    mapRef.current = map;
    map.on("load", () => {
      if (showMarker)
        new maplibregl.Marker({ color: "#377ff5" })
          .setLngLat([coordinates.longitude, coordinates.latitude])
          .addTo(map);
      if (boundary) {
        const source: GeoJSON.Feature = { type: "Feature", geometry: boundary, properties: {} };
        map.addSource("parcel", { type: "geojson", data: source });
        map.addLayer({
          id: "parcel-fill",
          type: "fill",
          source: "parcel",
          paint: { "fill-color": "#377ff5", "fill-opacity": 0.16 },
        });
        map.addLayer({
          id: "parcel-line",
          type: "line",
          source: "parcel",
          paint: { "line-color": "#59a0ff", "line-width": 3 },
        });
        if (boundary.type === "Polygon") {
          const ring = boundary.coordinates[0];
          if (ring?.length) {
            const bounds = ring.reduce(
              (b, point) => b.extend(point as [number, number]),
              new maplibregl.LngLatBounds(ring[0] as [number, number], ring[0] as [number, number]),
            );
            map.fitBounds(bounds, { padding: 48, maxZoom: 18, duration: 0 });
          }
        }
      } else {
        map.addSource("parcel", { type: "geojson", data: parcelData });
      }
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [
    boundary,
    coordinates.latitude,
    coordinates.longitude,
    onMapCoordinateSelect,
    satellite,
    showMarker,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (map?.getLayer("parcel-fill"))
      map.setLayoutProperty("parcel-fill", "visibility", showBoundary ? "visible" : "none");
    if (map?.getLayer("parcel-line"))
      map.setLayoutProperty("parcel-line", "visibility", showBoundary ? "visible" : "none");
  }, [showBoundary]);

  return (
    <div
      ref={nodeRef}
      className="h-full min-h-[320px] w-full overflow-hidden rounded-xl"
      aria-label="Map showing the selected land parcel"
    />
  );
}
