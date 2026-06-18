// frontend/components/CityMap.tsx

"use client";

import { useCallback, useMemo, useState } from "react";
import Map, { Layer, Popup, Source } from "react-map-gl/maplibre";
import type { MapMouseEvent } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { Layers } from "lucide-react";
import { useTrafficWebSocket } from "@/hooks/useTrafficWebSocket";
import type { Region, TelemetryPoint } from "@/lib/types";

function buildRegionsGeoJSON(regions: Region[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: regions.map((r) => {
      const radius = 6 + (r.carbon_stored_tons / 10000000) * 8; // scaled radius
      const color = r.ecosystem_type === "Mangrove" ? "#00FF9D"
                  : r.ecosystem_type === "Seagrass" ? "#00E5FF" : "#FFB547";
      return {
        type: "Feature",
        geometry: { type: "Point", coordinates: [r.lng, r.lat] },
        properties: {
          id: r.id,
          name: r.name,
          ecosystem_type: r.ecosystem_type,
          carbon_stored: r.carbon_stored_tons,
          health: r.vegetation_health,
          risk: r.risk_level,
          radius,
          color,
        },
      };
    }),
  };
}

function buildTelemetryGeoJSON(points: globalThis.Map<string, any>): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: Array.from(points.values()).map((p) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [p.lng, p.lat] },
      properties: {
        id: p.id,
        region: p.region,
        salinity: p.salinity_ppt,
        temp: p.temperature_c,
        ph: p.ph,
        flux: p.flux_gco2_m2_day,
        color: "#00E5FF",
        radius: 6,
      },
    })),
  };
}

const regionCircleLayer: any = {
  id: "region-circles", type: "circle" as const,
  paint: {
    "circle-radius":         ["get", "radius"],
    "circle-color":          ["get", "color"],
    "circle-opacity":        0.65,
    "circle-blur":           0.1,
    "circle-stroke-width":   2,
    "circle-stroke-color":   "#ffffff",
    "circle-stroke-opacity": 0.4,
  },
};

const regionHaloLayer: any = {
  id: "region-halo", type: "circle" as const,
  paint: {
    "circle-radius":  ["*", ["get", "radius"], 1.6],
    "circle-color":   ["get", "color"],
    "circle-opacity": 0.12,
    "circle-blur":    1.2,
  },
};

const regionOuterRingLayer: any = {
  id: "region-outer-rings", type: "circle" as const,
  paint: {
    "circle-radius":         ["*", ["get", "radius"], 3.2],
    "circle-color":          "transparent",
    "circle-stroke-width":   0.8,
    "circle-stroke-color":   ["get", "color"],
    "circle-stroke-opacity": 0.22,
  },
};

const regionRingLayer: any = {
  id: "region-rings", type: "circle" as const,
  paint: {
    "circle-radius":         ["*", ["get", "radius"], 2.0],
    "circle-color":          "transparent",
    "circle-stroke-width":   1.2,
    "circle-stroke-color":   ["get", "color"],
    "circle-stroke-opacity": 0.45,
  },
};

const telemetryCircleLayer: any = {
  id: "telemetry-circles", type: "circle" as const,
  paint: {
    "circle-radius":         6,
    "circle-color":          "#00E5FF",
    "circle-opacity":        0.85,
    "circle-stroke-width":   1.5,
    "circle-stroke-color":   "#ffffff",
    "circle-stroke-opacity": 0.6,
  },
};

const telemetryHaloLayer: any = {
  id: "telemetry-halo", type: "circle" as const,
  paint: {
    "circle-radius":         13,
    "circle-color":          "#00E5FF",
    "circle-opacity":        0.24,
    "circle-blur":           0.8,
  },
};

interface PopupInfo {
  lng: number; lat: number;
  properties: Record<string, unknown>;
  kind: "region" | "telemetry";
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 font-mono text-[10px]">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-100 font-bold">{value}</span>
    </div>
  );
}

function Legend() {
  return (
    <div className="absolute bottom-6 right-4 z-10 glass-panel rounded-2xl p-4 space-y-3.5 text-xs text-slate-350 max-w-[200px]">
      <p className="text-[9px] font-mono font-semibold tracking-widest text-slate-500 uppercase">Reserves Legend</p>
      <div className="space-y-1.5">
        <p className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Ecosystems</p>
        {[{ color: "#00FF9D", label: "Mangroves" }, { color: "#00E5FF", label: "Seagrass" }, { color: "#FFB547", label: "Salt Marshes" }].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2 font-medium">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="space-y-1.5">
        <p className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Telemetry Nodes</p>
        <div className="flex items-center gap-2 font-medium">
          <span className="w-2 h-2 rounded-full bg-[#00E5FF]" />
          <span>Active Marine Float</span>
        </div>
      </div>
    </div>
  );
}

function LayerControl({ showReserves, setShowReserves, showTelemetry, setShowTelemetry }: {
  showReserves: boolean; setShowReserves: (v: boolean) => void;
  showTelemetry: boolean; setShowTelemetry: (v: boolean) => void;
}) {
  return (
    <div className="absolute top-4 right-4 z-10 glass-panel rounded-2xl p-3.5 space-y-2.5 text-xs text-slate-300">
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-white/5 pb-2">
        <Layers size={12} className="text-[#00E5FF]" />
        <span className="font-mono text-[9px] font-semibold tracking-widest text-slate-500 uppercase">Map Layers</span>
      </div>
      <div className="space-y-1.5">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showReserves}
            onChange={(e) => setShowReserves(e.target.checked)}
            className="rounded border-[#00E5FF30] bg-[#141B2B] text-[#00E5FF] focus:ring-0 w-3 h-3 cursor-pointer"
          />
          <span className="font-mono text-[9px]">Carbon Reserves</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showTelemetry}
            onChange={(e) => setShowTelemetry(e.target.checked)}
            className="rounded border-[#00FF9D30] bg-[#141B2B] text-[#00FF9D] focus:ring-0 w-3 h-3 cursor-pointer"
          />
          <span className="font-mono text-[9px]">Live float Telemetry</span>
        </label>
      </div>
    </div>
  );
}

export default function CityMap({ regions, mapStyle, timelineYear, onSelectRegion }: {
  regions: Region[];
  mapStyle: string;
  timelineYear: number;
  onSelectRegion: (id: string) => void;
}) {
  // Use WS stream to fetch live points
  const { livePoints, status, msgCount } = useTrafficWebSocket();
  const [popupInfo, setPopupInfo] = useState<PopupInfo | null>(null);
  const [showReserves, setShowReserves] = useState<boolean>(true);
  const [showTelemetry, setShowTelemetry] = useState<boolean>(true);

  const regionsGeoJSON = useMemo(() => {
    // Carbon stocks decay slightly with simulator time if no action is simulated
    const factor = Math.max(0.85, 1 - (timelineYear - 2026) / (2050 - 2026) * 0.15);
    const updatedRegions = regions.map(r => ({
      ...r,
      carbon_stored_tons: r.carbon_stored_tons * factor
    }));
    return buildRegionsGeoJSON(updatedRegions);
  }, [regions, timelineYear]);

  const telemetryGeoJSON = useMemo(() => {
    return buildTelemetryGeoJSON(livePoints);
  }, [livePoints]);

  const handleClick = useCallback((e: MapMouseEvent) => {
    const feature = e.features?.[0];
    if (!feature || feature.geometry.type !== "Point") { setPopupInfo(null); return; }
    
    const [lng, lat] = feature.geometry.coordinates as [number, number];
    const kind = feature.layer?.id === "region-circles" ? "region" : "telemetry";
    
    setPopupInfo({
      lng, lat,
      properties: feature.properties as Record<string, unknown>,
      kind,
    });

    if (kind === "region" && feature.properties?.id) {
      onSelectRegion(String(feature.properties.id));
    }
  }, [onSelectRegion]);

  const statusColor = { connected: "bg-[#00FF9D]", connecting: "bg-[#FFB547]", disconnected: "bg-slate-400", error: "bg-[#FF4D6D]" }[status];
  const statusLabel = { connected: "LIVE", connecting: "CONNECTING", disconnected: "OFFLINE", error: "ERROR" }[status];

  return (
    <div className="relative w-full h-full">
      <Map
        initialViewState={{ longitude: 10, latitude: 15, zoom: 1.6 }}
        style={{ width: "100%", height: "100%" }}
        mapStyle={mapStyle}
        interactiveLayerIds={["region-circles", "telemetry-circles"]}
        onClick={handleClick}
        cursor="pointer"
      >
        <Source id="regions" type="geojson" data={regionsGeoJSON}>
          {showReserves && <Layer {...regionHaloLayer} />}
          {showReserves && <Layer {...regionOuterRingLayer} />}
          {showReserves && <Layer {...regionRingLayer} />}
          {showReserves && <Layer {...regionCircleLayer} />}
        </Source>

        <Source id="telemetry" type="geojson" data={telemetryGeoJSON}>
          {showTelemetry && <Layer {...telemetryHaloLayer} />}
          {showTelemetry && <Layer {...telemetryCircleLayer} />}
        </Source>

        {popupInfo && (
          <Popup longitude={popupInfo.lng} latitude={popupInfo.lat}
                 anchor="bottom" onClose={() => setPopupInfo(null)}
                 closeButton={true} closeOnClick={false}>
            {popupInfo.kind === "region" ? (
              <div className="p-2 min-w-[170px] space-y-1">
                <p className="font-bold text-sm text-white">{String(popupInfo.properties.name)}</p>
                <p className="text-slate-450 font-mono text-[9px] uppercase tracking-wide">{String(popupInfo.properties.ecosystem_type)} Reserve</p>
                <div className="border-t border-slate-700/50 pt-2.5 mt-2 space-y-1">
                  <Row label="Carbon bound" value={`${(Number(popupInfo.properties.carbon_stored) / 1000000).toFixed(1)}M Tons`} />
                  <Row label="Health score" value={`${Number(popupInfo.properties.health).toFixed(1)}%`} />
                  <Row label="Risk Threat"  value={String(popupInfo.properties.risk)} />
                </div>
              </div>
            ) : (
              <div className="p-2 min-w-[190px] space-y-1">
                <p className="font-bold text-sm text-white">Marine Float Sensor</p>
                <p className="text-slate-450 font-mono text-[9px] uppercase truncate">{String(popupInfo.properties.region)} sector</p>
                <div className="border-t border-slate-700/50 pt-2.5 mt-2 space-y-1">
                  <Row label="Salinity"    value={`${Number(popupInfo.properties.salinity).toFixed(2)} ppt`} />
                  <Row label="Water temp"  value={`${Number(popupInfo.properties.temp).toFixed(1)} °C`} />
                  <Row label="pH Level"    value={Number(popupInfo.properties.ph).toFixed(2)} />
                  <Row label="Carbon flux" value={`+${Number(popupInfo.properties.flux).toFixed(2)} g/m²/d`} />
                </div>
              </div>
            )}
          </Popup>
        )}
      </Map>

      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 glass-panel rounded-full px-3 py-1.5">
        <span className={`relative flex h-2.5 w-2.5 rounded-full ${statusColor}`}>
          {status === "connected" && (
            <span className={`live-pulse absolute inline-flex h-full w-full rounded-full opacity-75 ${statusColor}`} />
          )}
        </span>
        <span className="font-mono text-[9px] font-bold tracking-widest text-slate-350">{statusLabel}</span>
        {status === "connected" && (
          <span className="font-mono text-[9px] text-slate-500 font-bold">#{msgCount}</span>
        )}
      </div>

      <LayerControl
        showReserves={showReserves}
        setShowReserves={setShowReserves}
        showTelemetry={showTelemetry}
        setShowTelemetry={setShowTelemetry}
      />
      <Legend />
    </div>
  );
}