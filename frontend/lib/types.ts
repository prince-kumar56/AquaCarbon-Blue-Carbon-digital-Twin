// frontend/lib/types.ts

export interface Region {
  id: string;
  name: string;
  lat: number;
  lng: number;
  ecosystem_type: "Mangrove" | "Seagrass" | "Salt Marsh";
  carbon_stored_tons: number;
  vegetation_health: number; // 0 to 100
  area_hectares: number;
  risk_level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
}

export interface Alert {
  id: string;
  region: string;
  alert_type: string; // Deforestation, Flood Warning, Carbon Loss
  message: string;
  severity: "warning" | "error" | "info";
  timestamp: string;
}

export interface TelemetryPoint {
  id: string;
  lat: number;
  lng: number;
  region: string;
  salinity_ppt: number;
  temperature_c: number;
  ph: number;
  flux_gco2_m2_day: number;
  timestamp: string;
}

export interface BlueCarbonStats {
  total_carbon_stored_tons: number;
  total_area_monitored_hectares: number;
  carbon_emissions_prevented_co2_tons: number;
  active_satellites: number;
  ocean_telemetry_nodes: number;
  average_health_score: number;
  timestamp: string;
}

export interface WsMessage {
  type: "telemetry_update";
  payload: TelemetryPoint;
  meta: { counter: number };
}

export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";

export interface ClimateSimulationResult {
  future_carbon_storage: number;
  flood_risk: number;
  habitat_loss: number;
  params: {
    temp_increase: number;
    sea_level_rise_cm: number;
    deforestation_rate_pct: number;
  };
}