"""
Mumbai House Price Estimator — Python ML Pipeline & Synthetic Dataset Engine
-----------------------------------------------------------------------------
Trains and serializes a Scikit-learn Multiple Linear Regression pipeline
(ColumnTransformer + OneHotEncoder + LinearRegression) via Joblib on a
reproducible 210-record synthetic Mumbai housing dataset across 7 localities.
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

MODEL_DIR = Path(__file__).resolve().parent / "models"
MODEL_PATH = MODEL_DIR / "mumbai_mlr_pipeline.joblib"
DATASET_PATH = MODEL_DIR / "mumbai_synthetic_housing.csv"

LOCALITIES = [
    "Andheri",
    "Bandra",
    "Borivali",
    "Thane",
    "Navi Mumbai",
    "Dadar",
    "Powai",
]

LOCALITY_PROFILES: dict[str, dict[str, Any]] = {
    "Bandra": {
        "name": "Bandra",
        "tier": "Ultra-Prime",
        "zone": "Western Suburbs (Prime)",
        "base_intercept_lakhs": 310.0,
        "rate_hint_per_sqft": 38500,
        "highlights": "Sea-facing promenades, Pali Hill & BKC adjacency, luxury lifestyle demand.",
        "badge_color": "#8B5CF6",
    },
    "Dadar": {
        "name": "Dadar",
        "tier": "Prime Central",
        "zone": "South-Central Mumbai",
        "base_intercept_lakhs": 190.0,
        "rate_hint_per_sqft": 33500,
        "highlights": "Central transit hub, Shivaji Park heritage precinct, high redevelopment value.",
        "badge_color": "#6366F1",
    },
    "Powai": {
        "name": "Powai",
        "tier": "Upper-Prime",
        "zone": "Central-East Tech Corridor",
        "base_intercept_lakhs": 110.0,
        "rate_hint_per_sqft": 24500,
        "highlights": "Hiranandani townships, Powai Lake views, IIT Bombay & corporate park proximity.",
        "badge_color": "#3B82F6",
    },
    "Andheri": {
        "name": "Andheri",
        "tier": "High-Demand Hub",
        "zone": "Western Suburbs (Central)",
        "base_intercept_lakhs": 85.0,
        "rate_hint_per_sqft": 22800,
        "highlights": "Metro & airport connectivity, commercial hubs in Andheri East & Lokhandwala.",
        "badge_color": "#0EA5E9",
    },
    "Borivali": {
        "name": "Borivali",
        "tier": "Established Residential",
        "zone": "North-Western Suburbs",
        "base_intercept_lakhs": 42.0,
        "rate_hint_per_sqft": 17800,
        "highlights": "Sanjay Gandhi National Park greenery, strong family townships, metro access.",
        "badge_color": "#14B8A6",
    },
    "Thane": {
        "name": "Thane",
        "tier": "Growth Corridor",
        "zone": "Thane Metropolitan Region",
        "base_intercept_lakhs": 8.0,
        "rate_hint_per_sqft": 13800,
        "highlights": "Ghodbunder Road high-rises, lakes, expansive gated communities & metro links.",
        "badge_color": "#10B981",
    },
    "Navi Mumbai": {
        "name": "Navi Mumbai",
        "tier": "Planned Value Node",
        "zone": "Harbour / Palm Beach Belt",
        "base_intercept_lakhs": -8.0,
        "rate_hint_per_sqft": 12600,
        "highlights": "Planned CIDCO sectors, Atal Setu & upcoming international airport appreciation.",
        "badge_color": "#06B6D4",
    },
}

PRESET_SCENARIOS = [
    {
        "name": "Bandra Sea-View 3 BHK",
        "tag": "Ultra-Prime",
        "input": {
            "locality": "Bandra",
            "carpet_area": 1380,
            "building_age": 4,
            "floor": 14,
            "bedrooms": 3,
            "bathrooms": 3,
            "parking": True,
            "lift": True,
            "gym": True,
        },
    },
    {
        "name": "Powai Lakefront 2 BHK",
        "tag": "Tech Corridor",
        "input": {
            "locality": "Powai",
            "carpet_area": 960,
            "building_age": 6,
            "floor": 11,
            "bedrooms": 2,
            "bathrooms": 2,
            "parking": True,
            "lift": True,
            "gym": True,
        },
    },
    {
        "name": "Thane Township 2 BHK",
        "tag": "Growth Value",
        "input": {
            "locality": "Thane",
            "carpet_area": 840,
            "building_age": 3,
            "floor": 16,
            "bedrooms": 2,
            "bathrooms": 2,
            "parking": True,
            "lift": True,
            "gym": False,
        },
    },
]

ML_WORKFLOW_STEPS = [
    {
        "step": 1,
        "title": "Dataset Collection",
        "description": "Gather Mumbai residential property listings spanning 7 key micro-markets (Andheri, Bandra, Borivali, Thane, Navi Mumbai, Dadar, Powai).",
        "tools": "Pandas / Synthetic Generator",
    },
    {
        "step": 2,
        "title": "Data Cleaning",
        "description": "Validate carpet area & floor bounds, standardize prices into INR Lakhs, and enforce consistent boolean amenity flags.",
        "tools": "Pandas, NumPy",
    },
    {
        "step": 3,
        "title": "Exploratory Data Analysis",
        "description": "Analyze price skewness, carpet area linearity, locality price tiers, building age depreciation, and correlation heatmaps.",
        "tools": "Pandas, Plotly",
    },
    {
        "step": 4,
        "title": "Feature Selection",
        "description": "Select 9 high-signal predictors: Locality, Carpet Area, Bedrooms, Bathrooms, Floor, Building Age, Parking, Lift, and Gym.",
        "tools": "Correlation Matrix, Domain Logic",
    },
    {
        "step": 5,
        "title": "Data Preprocessing",
        "description": "Apply OneHotEncoder for categorical Locality features and numeric passthrough for area, room counts, and binary amenities.",
        "tools": "Scikit-learn ColumnTransformer",
    },
    {
        "step": 6,
        "title": "Train-Test Split",
        "description": "Partition the 210-record dataset into an 80% Training set (168 records) and a 20% unseen Testing set (42 records) with fixed random_state.",
        "tools": "train_test_split (80:20)",
    },
    {
        "step": 7,
        "title": "Model Training",
        "description": "Fit a Scikit-learn Multiple Linear Regression estimator (OLS) to learn optimal slope coefficients (β) and intercept across all features.",
        "tools": "Scikit-learn LinearRegression",
    },
    {
        "step": 8,
        "title": "Prediction & Serialization",
        "description": "Serialize the trained Pipeline via Joblib (mumbai_mlr_pipeline.joblib) for instant interactive inference in Streamlit.",
        "tools": "Joblib, Streamlit",
    },
    {
        "step": 9,
        "title": "Model Evaluation",
        "description": "Benchmark generalization performance on the 20% test split using MAE, MSE, RMSE, R² Score, and Residual diagnostics.",
        "tools": "Scikit-learn metrics",
    },
]

PYTHON_TECH_STACK = [
    {
        "name": "Python",
        "role": "Core ML Runtime",
        "detail": "Powers data pipelines, regression training, and interactive Streamlit runtime.",
    },
    {
        "name": "Streamlit",
        "role": "Interactive Web App",
        "detail": "Turns the entire Python ML pipeline into a responsive multi-view analytics dashboard.",
    },
    {
        "name": "Pandas & NumPy",
        "role": "Data Wrangling",
        "detail": "DataFrame ingestion, filtering, correlation matrices, and vectorized residual algebra.",
    },
    {
        "name": "Scikit-learn",
        "role": "ML Modeling & Metrics",
        "detail": "ColumnTransformer, OneHotEncoder, train_test_split, LinearRegression, and MAE/MSE/R².",
    },
    {
        "name": "Plotly",
        "role": "Interactive Visualizations",
        "detail": "Interactive scatter plots, histograms, correlation heatmaps, donut charts, and residual diagnostics.",
    },
    {
        "name": "Joblib",
        "role": "Model Serialization",
        "detail": "Persists trained Scikit-learn MLR pipeline (mumbai_mlr_pipeline.joblib) for fast inference.",
    },
]

FEATURE_COLS = [
    "locality",
    "carpet_area",
    "building_age",
    "floor",
    "bedrooms",
    "bathrooms",
    "parking",
    "lift",
    "gym",
]


def format_indian_number(value: int | float) -> str:
    """Format an integer/float using the Indian numbering system (e.g. 1,85,400)."""
    num = int(round(value))
    sign = "-" if num < 0 else ""
    s = str(abs(num))
    if len(s) <= 3:
        return f"{sign}{s}"
    last3 = s[-3:]
    rest = s[:-3]
    groups = []
    while len(rest) > 2:
        groups.append(rest[-2:])
        rest = rest[:-2]
    if rest:
        groups.append(rest)
    return f"{sign}{','.join(reversed(groups))},{last3}"


def format_lakhs_to_display(price_lakhs: float | None) -> str:
    if price_lakhs is None or (isinstance(price_lakhs, float) and math.isnan(price_lakhs)):
        return "—"
    if price_lakhs >= 100:
        return f"₹{price_lakhs / 100:.2f} Cr"
    return f"₹{price_lakhs:.1f} L"


def format_lakhs_exact(price_lakhs: float | None) -> str:
    if price_lakhs is None or (isinstance(price_lakhs, float) and math.isnan(price_lakhs)):
        return "—"
    return f"₹{price_lakhs:.2f} Lakhs"


def format_inr_full(price_lakhs: float | None) -> str:
    if price_lakhs is None or (isinstance(price_lakhs, float) and math.isnan(price_lakhs)):
        return "—"
    return f"₹{format_indian_number(price_lakhs * 100000)}"


def format_area(sqft: float | int | None) -> str:
    if sqft is None or (isinstance(sqft, float) and math.isnan(sqft)):
        return "—"
    return f"{format_indian_number(sqft)} sq. ft."


def generate_synthetic_dataset(seed: int = 20261214) -> pd.DataFrame:
    """Generate 210 deterministic synthetic Mumbai residential listings (30 per locality)."""
    rng = np.random.default_rng(seed)
    bhk_area_ranges = {
        1: (410, 660),
        2: (680, 1080),
        3: (1100, 1650),
        4: (1700, 2650),
    }

    records: list[dict[str, Any]] = []
    id_counter = 101

    for locality in LOCALITIES:
        profile = LOCALITY_PROFILES[locality]
        for _ in range(30):
            bhk_roll = rng.random()
            if bhk_roll < 0.20:
                bedrooms = 1
            elif bhk_roll < 0.60:
                bedrooms = 2
            elif bhk_roll < 0.88:
                bedrooms = 3
            else:
                bedrooms = 4

            min_area, max_area = bhk_area_ranges[bedrooms]
            area_boost = 80 if locality in ("Bandra", "Powai") else (40 if locality in ("Thane", "Navi Mumbai") else 0)
            carpet_area = int(round(min_area + rng.random() * (max_area - min_area) + area_boost * rng.random()))

            if bedrooms == 1:
                bathrooms = 1 if rng.random() < 0.80 else 2
            elif bedrooms == 2:
                bathrooms = 2
            elif bedrooms == 3:
                bathrooms = 3 if rng.random() < 0.75 else 2
            else:
                bathrooms = 4 if rng.random() < 0.70 else 3

            building_age = int(rng.integers(0, 26))
            max_floor = 32 if locality in ("Powai", "Thane", "Bandra") else 22
            floor = int(rng.integers(1, max_floor + 1))

            parking = bool(rng.random() < (0.85 if bedrooms >= 2 else 0.45))
            lift = bool(rng.random() < (0.94 if floor >= 4 else 0.68))
            gym = bool(rng.random() < (0.76 if locality in ("Powai", "Thane", "Bandra") else 0.52))

            # Ground-truth additive pricing equation (in ₹ Lakhs)
            true_price = (
                12.0
                + profile["base_intercept_lakhs"]
                + 0.148 * carpet_area
                + bedrooms * 11.5
                + bathrooms * 5.0
                + floor * 0.80
                - building_age * 1.45
                + (9.5 if parking else 0.0)
                + (4.5 if lift else 0.0)
                + (7.5 if gym else 0.0)
            )
            noise_scale = max(10.0, true_price * 0.055)
            actual_price = max(32.0, round(float(true_price + rng.normal(0.0, noise_scale)), 1))

            records.append(
                {
                    "id": f"MUM-{id_counter}",
                    "title": f"{bedrooms} BHK in {locality}",
                    "locality": locality,
                    "carpet_area": carpet_area,
                    "building_age": building_age,
                    "floor": floor,
                    "bedrooms": bedrooms,
                    "bathrooms": bathrooms,
                    "parking": parking,
                    "lift": lift,
                    "gym": gym,
                    "price": actual_price,
                    "price_per_sqft": int(round((actual_price * 100000) / carpet_area)),
                    "is_synthetic": True,
                }
            )
            id_counter += 1

    return pd.DataFrame(records)


def build_and_train_model(force_retrain: bool = False) -> dict[str, Any]:
    """Train (or load cached) Scikit-learn MLR pipeline and compute evaluation artifacts."""
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    df = generate_synthetic_dataset()

    # Deterministic 80:20 stratified train-test split (168 Train / 42 Test)
    train_idx, test_idx = train_test_split(
        df.index,
        test_size=0.20,
        random_state=42,
        stratify=df["locality"],
    )
    df["split"] = "Train"
    df.loc[test_idx, "split"] = "Test"

    train_df = df.loc[train_idx]
    test_df = df.loc[test_idx]

    if MODEL_PATH.exists() and not force_retrain:
        pipeline = joblib.load(MODEL_PATH)
    else:
        preprocessor = ColumnTransformer(
            transformers=[
                (
                    "locality_ohe",
                    OneHotEncoder(
                        categories=[LOCALITIES],
                        drop="first",
                        sparse_output=False,
                        handle_unknown="ignore",
                    ),
                    ["locality"],
                ),
                (
                    "numeric",
                    "passthrough",
                    [
                        "carpet_area",
                        "building_age",
                        "floor",
                        "bedrooms",
                        "bathrooms",
                        "parking",
                        "lift",
                        "gym",
                    ],
                ),
            ]
        )
        pipeline = Pipeline(
            steps=[
                ("preprocessor", preprocessor),
                ("regressor", LinearRegression()),
            ]
        )
        X_train = train_df[FEATURE_COLS].copy()
        for col in ("parking", "lift", "gym"):
            X_train[col] = X_train[col].astype(int)
        pipeline.fit(X_train, train_df["price"])
        joblib.dump(pipeline, MODEL_PATH)

    X_all = df[FEATURE_COLS].copy()
    for col in ("parking", "lift", "gym"):
        X_all[col] = X_all[col].astype(int)

    preds_all = np.maximum(28.0, np.round(pipeline.predict(X_all), 2))
    df["predicted_price"] = preds_all
    df["residual"] = np.round(df["price"] - df["predicted_price"], 2)

    df.to_csv(DATASET_PATH, index=False)

    test_subset = df[df["split"] == "Test"]
    train_subset = df[df["split"] == "Train"]

    mae = float(round(mean_absolute_error(test_subset["price"], test_subset["predicted_price"]), 2))
    mse = float(round(mean_squared_error(test_subset["price"], test_subset["predicted_price"]), 2))
    rmse = float(round(math.sqrt(mse), 2))
    r2 = float(round(r2_score(test_subset["price"], test_subset["predicted_price"]), 3))

    metrics = {
        "mae": mae,
        "mse": mse,
        "rmse": rmse,
        "r2": r2,
        "test_count": len(test_subset),
        "train_count": len(train_subset),
        "total_count": len(df),
    }

    # Extract fitted coefficients
    ohe = pipeline.named_steps["preprocessor"].named_transformers_["locality_ohe"]
    ohe_names = list(ohe.get_feature_names_out(["locality"]))
    numeric_names = [
        "carpet_area",
        "building_age",
        "floor",
        "bedrooms",
        "bathrooms",
        "parking",
        "lift",
        "gym",
    ]
    all_feat_names = ohe_names + numeric_names
    coefs = pipeline.named_steps["regressor"].coef_
    intercept = float(pipeline.named_steps["regressor"].intercept_)

    coef_map = dict(zip(all_feat_names, coefs))
    coef_map["intercept"] = intercept

    coefficients_rows = [
        {
            "Feature": "Carpet Area (per sq. ft.)",
            "Coefficient (β)": round(float(coef_map["carpet_area"]), 4),
            "Formatted Weight": f"+₹{coef_map['carpet_area']:.3f} L / sq.ft.",
            "Effect": "Positive" if coef_map["carpet_area"] >= 0 else "Negative",
        },
        {
            "Feature": "Bedrooms (BHK)",
            "Coefficient (β)": round(float(coef_map["bedrooms"]), 2),
            "Formatted Weight": f"+₹{coef_map['bedrooms']:.2f} L / room",
            "Effect": "Positive" if coef_map["bedrooms"] >= 0 else "Negative",
        },
        {
            "Feature": "Bathrooms",
            "Coefficient (β)": round(float(coef_map["bathrooms"]), 2),
            "Formatted Weight": f"+₹{coef_map['bathrooms']:.2f} L / bath",
            "Effect": "Positive" if coef_map["bathrooms"] >= 0 else "Negative",
        },
        {
            "Feature": "Floor Number",
            "Coefficient (β)": round(float(coef_map["floor"]), 2),
            "Formatted Weight": f"+₹{coef_map['floor']:.2f} L / floor",
            "Effect": "Positive" if coef_map["floor"] >= 0 else "Negative",
        },
        {
            "Feature": "Parking Availability",
            "Coefficient (β)": round(float(coef_map["parking"]), 2),
            "Formatted Weight": f"+₹{coef_map['parking']:.2f} L",
            "Effect": "Positive" if coef_map["parking"] >= 0 else "Negative",
        },
        {
            "Feature": "Lift Availability",
            "Coefficient (β)": round(float(coef_map["lift"]), 2),
            "Formatted Weight": f"+₹{coef_map['lift']:.2f} L",
            "Effect": "Positive" if coef_map["lift"] >= 0 else "Negative",
        },
        {
            "Feature": "Gym Availability",
            "Coefficient (β)": round(float(coef_map["gym"]), 2),
            "Formatted Weight": f"+₹{coef_map['gym']:.2f} L",
            "Effect": "Positive" if coef_map["gym"] >= 0 else "Negative",
        },
        {
            "Feature": "Building Age (per year)",
            "Coefficient (β)": round(float(coef_map["building_age"]), 2),
            "Formatted Weight": f"{coef_map['building_age']:.2f} L / year",
            "Effect": "Depreciation" if coef_map["building_age"] < 0 else "Positive",
        },
    ]

    return {
        "df": df,
        "pipeline": pipeline,
        "metrics": metrics,
        "coef_map": coef_map,
        "coefficients_df": pd.DataFrame(coefficients_rows),
        "model_path": str(MODEL_PATH),
    }


def predict_house_price(artifacts: dict[str, Any], user_input: dict[str, Any]) -> dict[str, Any]:
    """Run live Scikit-learn pipeline prediction and compute feature-level breakdown."""
    pipeline: Pipeline = artifacts["pipeline"]
    coef_map: dict[str, float] = artifacts["coef_map"]
    rmse_margin: float = artifacts["metrics"]["rmse"]

    locality = user_input["locality"]
    carpet_area = float(user_input["carpet_area"])
    building_age = float(user_input["building_age"])
    floor = float(user_input["floor"])
    bedrooms = int(user_input["bedrooms"])
    bathrooms = int(user_input["bathrooms"])
    parking = bool(user_input["parking"])
    lift = bool(user_input["lift"])
    gym = bool(user_input["gym"])

    row_df = pd.DataFrame(
        [
            {
                "locality": locality,
                "carpet_area": carpet_area,
                "building_age": building_age,
                "floor": floor,
                "bedrooms": bedrooms,
                "bathrooms": bathrooms,
                "parking": int(parking),
                "lift": int(lift),
                "gym": int(gym),
            }
        ]
    )

    raw_pred = float(pipeline.predict(row_df)[0])
    estimated_lakhs = max(28.0, round(raw_pred, 2))
    min_range_lakhs = max(25.0, round(estimated_lakhs - rmse_margin, 2))
    max_range_lakhs = round(estimated_lakhs + rmse_margin, 2)
    price_per_sqft = int(round((estimated_lakhs * 100000) / max(1.0, carpet_area)))

    # Decompose prediction using exact fitted Scikit-learn OLS weights
    loc_coef = coef_map.get(f"locality_{locality}", 0.0)
    locality_base_val = round(coef_map["intercept"] + loc_coef, 2)
    area_val = round(coef_map["carpet_area"] * carpet_area, 2)
    config_val = round(coef_map["bedrooms"] * bedrooms + coef_map["bathrooms"] * bathrooms, 2)
    floor_val = round(coef_map["floor"] * floor, 2)
    amenities_val = round(
        (coef_map["parking"] if parking else 0.0)
        + (coef_map["lift"] if lift else 0.0)
        + (coef_map["gym"] if gym else 0.0),
        2,
    )
    age_val = round(coef_map["building_age"] * building_age, 2)

    profile = LOCALITY_PROFILES[locality]
    amenity_list = [
        "Covered Parking" if parking else None,
        "High-Speed Lift" if lift else None,
        "Fitness / Gym" if gym else None,
    ]
    active_amenities = [a for a in amenity_list if a]

    breakdown = [
        {
            "label": "Locality Market Base",
            "value_lakhs": locality_base_val,
            "detail": f"{locality} ({profile['tier']}) baseline + intercept",
        },
        {
            "label": "Carpet Area Value",
            "value_lakhs": area_val,
            "detail": f"{int(carpet_area)} sq. ft. × ₹{int(round(coef_map['carpet_area'] * 100000)):,}/sq.ft.",
        },
        {
            "label": "BHK & Bath Configuration",
            "value_lakhs": config_val,
            "detail": f"{bedrooms} BHK + {bathrooms} Bath linear weight",
        },
        {
            "label": "Floor Elevation Factor",
            "value_lakhs": floor_val,
            "detail": f"Floor {int(floor)} elevation factor",
        },
        {
            "label": "Building Amenities",
            "value_lakhs": amenities_val,
            "detail": ", ".join(active_amenities) if active_amenities else "No added amenities selected",
        },
        {
            "label": "Building Age Impact",
            "value_lakhs": age_val,
            "detail": f"{int(building_age)} yrs × {coef_map['building_age']:.2f} L/yr",
        },
    ]

    age_desc = (
        "newly constructed"
        if building_age <= 3
        else ("well-established" if building_age <= 12 else "mature residential")
    )
    amenity_note = (
        f"Included amenities ({', '.join(active_amenities)}) contribute ₹{amenities_val:+.2f} L."
        if active_amenities
        else "Adding parking, lift, or gym amenities increases estimated value."
    )
    summary = (
        f"This {age_desc} {bedrooms} BHK residence spanning {format_indian_number(carpet_area)} sq. ft. "
        f"on Floor {int(floor)} in {locality} ({profile['tier']}) has an estimated valuation of "
        f"₹{estimated_lakhs:.2f} Lakhs (₹{format_indian_number(price_per_sqft)}/sq.ft.) predicted by the "
        f"Scikit-learn Multiple Linear Regression pipeline. {amenity_note} "
        f"Note: Trained on a 210-record synthetic Mumbai dataset for demonstration."
    )

    return {
        "estimated_price_lakhs": estimated_lakhs,
        "estimated_price_crores": round(estimated_lakhs / 100, 2),
        "min_range_lakhs": min_range_lakhs,
        "max_range_lakhs": max_range_lakhs,
        "price_per_sqft": price_per_sqft,
        "breakdown": breakdown,
        "summary": summary,
        "input_snapshot": dict(user_input),
    }


def get_locality_analytics(df: pd.DataFrame) -> pd.DataFrame:
    """Aggregate property statistics by locality."""
    rows = []
    for locality in LOCALITIES:
        sub = df[df["locality"] == locality]
        profile = LOCALITY_PROFILES[locality]
        if len(sub) == 0:
            rows.append(
                {
                    "locality": locality,
                    "tier": profile["tier"],
                    "zone": profile["zone"],
                    "highlights": profile["highlights"],
                    "badge_color": profile["badge_color"],
                    "count": 0,
                    "avg_price": 0.0,
                    "avg_area": 0,
                    "avg_age": 0.0,
                    "avg_price_per_sqft": 0,
                    "min_price": 0.0,
                    "max_price": 0.0,
                }
            )
        else:
            rows.append(
                {
                    "locality": locality,
                    "tier": profile["tier"],
                    "zone": profile["zone"],
                    "highlights": profile["highlights"],
                    "badge_color": profile["badge_color"],
                    "count": int(len(sub)),
                    "avg_price": round(float(sub["price"].mean()), 1),
                    "avg_area": int(round(float(sub["carpet_area"].mean()))),
                    "avg_age": round(float(sub["building_age"].mean()), 1),
                    "avg_price_per_sqft": int(round(float(sub["price_per_sqft"].mean()))),
                    "min_price": round(float(sub["price"].min()), 1),
                    "max_price": round(float(sub["price"].max()), 1),
                }
            )
    return pd.DataFrame(rows).sort_values("avg_price", ascending=False).reset_index(drop=True)


def compute_correlation_matrix(df: pd.DataFrame) -> pd.DataFrame:
    """Compute Pearson correlation matrix across numeric ML features and Price."""
    corr_df = pd.DataFrame(
        {
            "Carpet Area": df["carpet_area"],
            "Bedrooms": df["bedrooms"],
            "Bathrooms": df["bathrooms"],
            "Floor": df["floor"],
            "Building Age": df["building_age"],
            "Parking": df["parking"].astype(int),
            "Gym": df["gym"].astype(int),
            "Price": df["price"],
        }
    )
    return corr_df.corr().round(2)
