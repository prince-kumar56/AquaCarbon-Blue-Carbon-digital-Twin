CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS districts (
    id            SERIAL PRIMARY KEY,
    name          TEXT    NOT NULL,
    source_type   TEXT    NOT NULL CHECK (source_type IN ('industrial','transport','residential')),
    geom          GEOMETRY(Point, 4326) NOT NULL,
    base_emission NUMERIC(10, 2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_districts_geom ON districts USING GIST (geom);

CREATE TABLE IF NOT EXISTS emission_readings (
    id             BIGSERIAL PRIMARY KEY,
    district_id    INTEGER REFERENCES districts(id),
    emission_level NUMERIC(10, 2) NOT NULL,
    recorded_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_emission_district ON emission_readings (district_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS traffic_events (
    id              BIGSERIAL PRIMARY KEY,
    geom            GEOMETRY(Point, 4326) NOT NULL,
    traffic_density NUMERIC(5, 2) NOT NULL,
    carbon_output   NUMERIC(10, 2) NOT NULL,
    speed_kmh       NUMERIC(6, 2),
    vehicle_count   INTEGER,
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_traffic_geom ON traffic_events USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_traffic_time ON traffic_events (recorded_at DESC);