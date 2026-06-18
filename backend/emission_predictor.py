# backend/app/ml/emission_predictor.py

import math
import random
from datetime import datetime

import numpy as np

try:
    from sklearn.linear_model import Ridge
    from sklearn.preprocessing import StandardScaler
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False


def _build_features(hour: int, district_base: float, day_of_week: int) -> list:
    hour_sin = math.sin(2 * math.pi * hour / 24)
    hour_cos = math.cos(2 * math.pi * hour / 24)
    is_weekend = 1 if day_of_week >= 5 else 0
    morning_peak = math.exp(-0.5 * ((hour - 8) / 2) ** 2)
    evening_peak = math.exp(-0.5 * ((hour - 18) / 2) ** 2)
    return [hour_sin, hour_cos, district_base, is_weekend, morning_peak, evening_peak]


def train_model(district_base: float = 200.0):
    if not SKLEARN_AVAILABLE:
        return None, None

    X, y = [], []
    for day in range(7):
        for hour in range(24):
            features = _build_features(hour, district_base, day)
            tod = 0.4 + 0.6 * max(
                math.exp(-0.5 * ((hour - 8) / 2) ** 2),
                math.exp(-0.5 * ((hour - 18) / 2) ** 2),
            )
            label = district_base * tod * random.uniform(0.95, 1.05)
            X.append(features)
            y.append(label)

    X, y = np.array(X), np.array(y)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    model = Ridge(alpha=1.0)
    model.fit(X_scaled, y)
    return model, scaler


def predict_next_hour(district_base: float = 200.0) -> dict:
    model, scaler = train_model(district_base)
    now = datetime.utcnow()
    next_hour = (now.hour + 1) % 24
    day_of_week = now.weekday()

    features = _build_features(next_hour, district_base, day_of_week)
    if model and scaler:
        X = np.array(features).reshape(1, -1)
        X_scaled = scaler.transform(X)
        prediction = float(model.predict(X_scaled)[0])
    else:
        tod = 0.4 + 0.6 * max(
            math.exp(-0.5 * ((next_hour - 8) / 2) ** 2),
            math.exp(-0.5 * ((next_hour - 18) / 2) ** 2),
        )
        prediction = district_base * tod

    return {
        "predicted_hour": next_hour,
        "predicted_emission": round(prediction, 2),
        "confidence_low": round(prediction * 0.92, 2),
        "confidence_high": round(prediction * 1.08, 2),
        "model": "Ridge" if SKLEARN_AVAILABLE else "heuristic_fallback",
    }