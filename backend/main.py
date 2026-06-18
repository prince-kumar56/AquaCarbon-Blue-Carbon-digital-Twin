# backend/main.py

import asyncio
import json
import math
import random
from datetime import datetime
from typing import List, Dict

import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="AquaCarbon: Blue Carbon Digital Twin API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Region(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    ecosystem_type: str  # Mangrove, Seagrass, Salt Marsh
    carbon_stored_tons: float
    vegetation_health: float  # 0 to 100
    area_hectares: float
    risk_level: str  # LOW, MEDIUM, HIGH, CRITICAL
    description: str

class Alert(BaseModel):
    id: str
    region: str
    alert_type: str  # Deforestation, Flood Warning, Carbon Loss
    message: str
    severity: str  # warning, error, info
    timestamp: str

class SimulationResult(BaseModel):
    future_carbon_storage: float
    flood_risk: float  # 0 to 100
    habitat_loss: float  # 0 to 100

REGIONS: List[Region] = [
    Region(
        id="sundarbans",
        name="Sundarbans Mangroves",
        lat=21.9497,
        lng=89.1833,
        ecosystem_type="Mangrove",
        carbon_stored_tons=24500000.0,
        vegetation_health=84.2,
        area_hectares=140000.0,
        risk_level="HIGH",
        description="World's largest contiguous mangrove forest, critical for biodiversity and storm surge shielding."
    ),
    Region(
        id="everglades",
        name="Florida Everglades",
        lat=25.2866,
        lng=-80.8987,
        ecosystem_type="Salt Marsh",
        carbon_stored_tons=12200000.0,
        vegetation_health=78.5,
        area_hectares=85000.0,
        risk_level="MEDIUM",
        description="Extensive subtropical wetlands facing rising sea levels and urban encroachment risks."
    ),
    Region(
        id="shark_bay",
        name="Shark Bay Seagrass",
        lat=-25.9292,
        lng=113.5264,
        ecosystem_type="Seagrass",
        carbon_stored_tons=18900000.0,
        vegetation_health=91.0,
        area_hectares=480000.0,
        risk_level="LOW",
        description="UNESCO World Heritage site containing the largest and richest seagrass beds in the world."
    ),
    Region(
        id="kenyan_mangroves",
        name="Kenyan Coastal Belt",
        lat=-4.4284,
        lng=39.5186,
        ecosystem_type="Mangrove",
        carbon_stored_tons=6100000.0,
        vegetation_health=72.1,
        area_hectares=22000.0,
        risk_level="CRITICAL",
        description="Coastal fringe forests suffering from illegal timber logging and rising soil salinity."
    ),
    Region(
        id="great_barrier_reef",
        name="GBR Seagrass Meadows",
        lat=-18.2871,
        lng=147.6992,
        ecosystem_type="Seagrass",
        carbon_stored_tons=15400000.0,
        vegetation_health=80.4,
        area_hectares=320000.0,
        risk_level="HIGH",
        description="Vast underwater meadows vulnerable to agricultural runoff and marine heatwaves."
    )
]

ALERTS: List[Alert] = [
    Alert(id="1", region="Kenyan Coastal Belt", alert_type="Deforestation", message="Illegal logging detected in Kwale mangrove sector. Estimated 4 hectares cleared.", severity="error", timestamp="01:12:45"),
    Alert(id="2", region="Florida Everglades", alert_type="Flood Warning", message="Extreme tidal surge observed. Salinity intrusion warning in brackish zones.", severity="warning", timestamp="02:34:10"),
    Alert(id="3", region="GBR Seagrass Meadows", alert_type="Carbon Loss", message="Seagrass dieback detected near Burdekin estuary. High thermal stress.", severity="error", timestamp="04:45:00"),
    Alert(id="4", region="Sundarbans Mangroves", alert_type="Deforestation", message="Erosion monitoring: Shoreline retreat rates exceeded 1.2m/year near south spit.", severity="warning", timestamp="06:15:30"),
    Alert(id="5", region="Shark Bay Seagrass", alert_type="Health Alert", message="Localized sea temperature spike of +1.8°C. Micro-bleaching monitored.", severity="info", timestamp="08:22:15"),
]

@app.get("/")
async def root():
    return {
        "message": "Welcome to the AquaCarbon Digital Twin API",
        "docs_url": "/docs",
        "health_check": "/health",
        "version": "1.0.0"
    }

@app.get("/api/blue-carbon/regions", response_model=List[Region])
async def get_regions():
    return REGIONS

@app.get("/api/blue-carbon/stats")
async def get_stats():
    # Sum carbon stored
    total_carbon = sum(r.carbon_stored_tons for r in REGIONS)
    total_area = sum(r.area_hectares for r in REGIONS)
    emissions_prevented = total_carbon * 3.67 * 0.12 # heuristic multiplier for CO2 equiv offset per year

    return {
        "total_carbon_stored_tons": round(total_carbon, 1),
        "total_area_monitored_hectares": round(total_area, 1),
        "carbon_emissions_prevented_co2_tons": round(emissions_prevented, 1),
        "active_satellites": 8,
        "ocean_telemetry_nodes": 248,
        "average_health_score": round(sum(r.vegetation_health for r in REGIONS) / len(REGIONS), 1),
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/api/blue-carbon/alerts", response_model=List[Alert])
async def get_alerts():
    return ALERTS

@app.get("/api/blue-carbon/predict")
async def get_climate_simulation(
    temp_increase: float = 1.5,
    sea_level_rise_cm: float = 20.0,
    deforestation_rate_pct: float = 5.0
):
    # Base Carbon Stored
    base_carbon = sum(r.carbon_stored_tons for r in REGIONS)
    
    # Heuristics for impacts
    # 1. Temperature increase causes seagrass dieback and mangrove stress
    temp_impact = temp_increase * 0.04 # 4% loss per degree C
    
    # 2. Sea level rise drowns salt marshes and erodes mangrove shorelines
    sea_level_impact = (sea_level_rise_cm / 100.0) * 0.15 # 15% loss per meter
    
    # 3. Deforestation is direct loss
    deforestation_impact = deforestation_rate_pct / 100.0
    
    # Combined multiplier
    remaining_ratio = max(0.2, 1.0 - (temp_impact + sea_level_impact + deforestation_impact))
    future_carbon = base_carbon * remaining_ratio
    
    # Flood risk increases with sea level rise and less mangrove buffers
    flood_risk = min(100.0, (sea_level_rise_cm * 0.8) + (deforestation_rate_pct * 0.6) + 15.0)
    
    # Habitat loss scales with temp and deforestation
    habitat_loss = min(100.0, (temp_increase * 12.0) + (deforestation_rate_pct * 1.5) + (sea_level_rise_cm * 0.3))
    
    return {
        "future_carbon_storage": round(future_carbon, 2),
        "flood_risk": round(flood_risk, 1),
        "habitat_loss": round(habitat_loss, 1),
        "params": {
            "temp_increase": temp_increase,
            "sea_level_rise_cm": sea_level_rise_cm,
            "deforestation_rate_pct": deforestation_rate_pct
        }
    }

@app.get("/api/blue-carbon/insights")
async def get_ai_insights():
    return {
        "insights": [
            "Sundarbans Mangroves lost 1.5% canopy cover due to Cyclonic erosion. Potential carbon loss: 36,000 tons. Coastal defense reinforcement recommended.",
            "Kenyan Coastal Belt shows severe high salinity alerts near Kwale. Local mangrove reforestation efforts can recoup 450 tons/year using Rhizophora mucronata.",
            "GBR Seagrass Meadows experienced localized marine heatwave (+2.1°C). Carbon sequestration capacity decayed temporarily by 8%. Restricting boat anchoring will preserve remaining root structure.",
            "Everglades Salt Marsh monitors showing high nutrient runoff. Expected 12% biodiversity decline unless upstream filter buffers are expanded."
        ]
    }

@app.websocket("/ws/live-traffic")
async def websocket_live_traffic(websocket: WebSocket):
    # Keep route same but stream Blue Carbon marine telemetry updates
    await websocket.accept()
    counter = 0
    try:
        while True:
            region = random.choice(REGIONS)
            lat = region.lat + random.uniform(-0.02, 0.02)
            lng = region.lng + random.uniform(-0.02, 0.02)
            
            # Simulated telemetry parameters
            salinity = round(random.uniform(32.5, 36.8), 2)  # ppt
            water_temp = round(random.uniform(22.1, 28.5), 1)  # C
            ph = round(random.uniform(7.9, 8.3), 2)
            carbon_flux = round(random.uniform(2.5, 8.4), 2)  # g CO2/m2/day sequestration
            
            payload = {
                "type": "telemetry_update",
                "payload": {
                    "id": f"node-{counter % 50}",
                    "lat": round(lat, 6),
                    "lng": round(lng, 6),
                    "region": region.name,
                    "salinity_ppt": salinity,
                    "temperature_c": water_temp,
                    "ph": ph,
                    "flux_gco2_m2_day": carbon_flux,
                    "timestamp": datetime.utcnow().isoformat(),
                },
                "meta": {"counter": counter},
            }
            await websocket.send_text(json.dumps(payload))
            counter += 1
            await asyncio.sleep(2)
            
    except WebSocketDisconnect:
        print(f"[WS] Client disconnected after {counter} messages")

@app.get("/health")
async def health():
    return {"status": "ok", "service": "blue-carbon-api"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)