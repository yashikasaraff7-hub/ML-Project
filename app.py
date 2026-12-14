"""
Mumbai House Price Estimator — Streamlit Application
====================================================
AI-Powered Real Estate Price Prediction & Analytics Dashboard
powered by Python, Streamlit, Scikit-learn (Multiple Linear Regression),
Pandas, Plotly, and Joblib.
"""

from __future__ import annotations

import time
from typing import Any

import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

from ml_pipeline import (
    LOCALITIES,
    LOCALITY_PROFILES,
    ML_WORKFLOW_STEPS,
    PRESET_SCENARIOS,
    PYTHON_TECH_STACK,
    build_and_train_model,
    compute_correlation_matrix,
    format_area,
    format_inr_full,
    format_lakhs_exact,
    format_lakhs_to_display,
    get_locality_analytics,
    predict_house_price,
)

# ---------------------------------------------------------------------------
# Page Config & Custom CSS
# ---------------------------------------------------------------------------
st.set_page_config(
    page_title="Mumbai House Price Estimator",
    page_icon="🏙️",
    layout="wide",
    initial_sidebar_state="expanded",
)

CUSTOM_CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap');

html, body, [class*="css"] {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.block-container {
    padding-top: 1.5rem;
    padding-bottom: 2.5rem;
    max-width: 1400px;
}

/* Glassmorphic Dark Navy Hero Banner */
.hero-banner {
    background: linear-gradient(135deg, #0B142B 0%, #111D3B 55%, #1A1642 100%);
    border: 1px solid rgba(59, 130, 246, 0.25);
    border-radius: 20px;
    padding: 28px 30px;
    margin-bottom: 1.25rem;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
}

.hero-pill {
    display: inline-block;
    background: rgba(59, 130, 246, 0.16);
    border: 1px solid rgba(96, 165, 250, 0.35);
    color: #93C5FD;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 4px 12px;
    border-radius: 999px;
    margin-bottom: 10px;
}

.hero-title {
    font-size: 1.85rem;
    font-weight: 800;
    color: #FFFFFF;
    margin: 0 0 8px 0;
    letter-spacing: -0.02em;
}

.hero-subtitle {
    color: #CBD5E1;
    font-size: 0.94rem;
    line-height: 1.55;
    margin: 0;
}

/* KPI Card */
.kpi-card {
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.75));
    border: 1px solid rgba(148, 163, 184, 0.16);
    border-radius: 16px;
    padding: 18px 20px;
    transition: border-color 0.2s ease, transform 0.2s ease;
    height: 100%;
}

.kpi-card:hover {
    border-color: rgba(59, 130, 246, 0.45);
}

.kpi-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.kpi-label {
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #94A3B8;
}

.kpi-badge {
    font-size: 0.68rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(59, 130, 246, 0.15);
    color: #93C5FD;
    border: 1px solid rgba(59, 130, 246, 0.25);
}

.kpi-value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.75rem;
    font-weight: 800;
    color: #F8FAFC;
    line-height: 1.15;
    margin-bottom: 4px;
}

.kpi-sub {
    font-size: 0.78rem;
    color: #94A3B8;
}

/* Valuation Card */
.valuation-card {
    background: linear-gradient(135deg, #0D1B38 0%, #1E1B4B 100%);
    border: 1px solid rgba(139, 92, 246, 0.35);
    border-radius: 20px;
    padding: 24px 26px;
    margin-bottom: 1.2rem;
    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.3);
}

.valuation-price {
    font-family: 'JetBrains Mono', monospace;
    font-size: 2.5rem;
    font-weight: 800;
    color: #FFFFFF;
    line-height: 1.1;
}

.valuation-exact {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.05rem;
    font-weight: 600;
    color: #93C5FD;
}

/* Locality & Workflow Cards */
.info-card {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.16);
    border-radius: 16px;
    padding: 18px 20px;
    margin-bottom: 12px;
}

.tier-pill {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 999px;
    color: #FFFFFF;
}

.mono {
    font-family: 'JetBrains Mono', monospace;
}

/* Sidebar branding */
[data-testid="stSidebar"] {
    background: #080F21;
    border-right: 1px solid rgba(148, 163, 184, 0.12);
}

.sidebar-brand {
    padding: 6px 4px 14px 4px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.14);
    margin-bottom: 12px;
}

.sidebar-brand h2 {
    font-size: 1.08rem;
    font-weight: 800;
    margin: 0;
    color: #F8FAFC;
}

.sidebar-brand p {
    font-size: 0.74rem;
    color: #94A3B8;
    margin: 2px 0 0 0;
}
</style>
"""
st.markdown(CUSTOM_CSS, unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Cached ML Artifacts & Session State
# ---------------------------------------------------------------------------
@st.cache_resource(show_spinner="Training & loading Scikit-learn MLR pipeline...")
def get_ml_artifacts() -> dict[str, Any]:
    return build_and_train_model(force_retrain=False)


artifacts = get_ml_artifacts()
df_all: pd.DataFrame = artifacts["df"]
metrics: dict[str, Any] = artifacts["metrics"]
coefficients_df: pd.DataFrame = artifacts["coefficients_df"]
locality_analytics_df: pd.DataFrame = get_locality_analytics(df_all)

PAGES = [
    ("Overview", "🏠 Overview"),
    ("Price Prediction", "🧮 Price Prediction"),
    ("Dataset Explorer", "🗂️ Dataset Explorer"),
    ("Data Analysis", "📊 Data Analysis (8 Charts)"),
    ("Model Performance", "🎯 Model Performance"),
    ("Locality Insights", "📍 Locality Insights"),
    ("Property Comparison", "⚖️ Property Comparison"),
    ("About Project", "📘 About Project"),
]


def init_session_state() -> None:
    if "active_page" not in st.session_state:
        st.session_state.active_page = "Overview"
    if "preset_input" not in st.session_state:
        st.session_state.preset_input = {
            "locality": "Andheri",
            "carpet_area": 950,
            "building_age": 5,
            "floor": 8,
            "bedrooms": 2,
            "bathrooms": 2,
            "parking": True,
            "lift": True,
            "gym": False,
        }
    if "last_prediction" not in st.session_state:
        st.session_state.last_prediction = None
    if "comparison_properties" not in st.session_state:
        bandra = df_all[(df_all["locality"] == "Bandra") & (df_all["bedrooms"] == 3)].head(1)
        powai = df_all[(df_all["locality"] == "Powai") & (df_all["bedrooms"] == 2)].head(1)
        seeded = []
        for row_df in (bandra, powai):
            if not row_df.empty:
                seeded.append(row_df.iloc[0].to_dict())
        st.session_state.comparison_properties = seeded


init_session_state()


def navigate_to(page_name: str) -> None:
    st.session_state.active_page = page_name
    st.rerun()


def add_to_comparison(prop_dict: dict[str, Any]) -> tuple[bool, str]:
    comps = st.session_state.comparison_properties
    if any(p["id"] == prop_dict["id"] for p in comps):
        return False, f"{prop_dict['id']} is already in your comparison list."
    if len(comps) >= 3:
        comps = comps[1:] + [prop_dict]
        st.session_state.comparison_properties = comps
        return True, f"Replaced oldest slot with {prop_dict['id']} ({prop_dict['locality']})."
    comps.append(prop_dict)
    st.session_state.comparison_properties = comps
    return True, f"Added {prop_dict['id']} ({prop_dict['locality']}) to comparison."


def render_kpi_card(title: str, value: str, subtext: str, badge: str) -> None:
    st.markdown(
        f"""
        <div class="kpi-card">
            <div class="kpi-top">
                <span class="kpi-label">{title}</span>
                <span class="kpi-badge">{badge}</span>
            </div>
            <div class="kpi-value">{value}</div>
            <div class="kpi-sub">{subtext}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def style_plotly(fig: go.Figure, height: int = 360) -> go.Figure:
    fig.update_layout(
        template="plotly_dark",
        paper_bgcolor="rgba(15, 23, 42, 0.55)",
        plot_bgcolor="rgba(7, 13, 27, 0.45)",
        height=height,
        margin=dict(l=40, r=24, t=42, b=40),
        font=dict(family="Inter, sans-serif", size=12, color="#CBD5E1"),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
    )
    fig.update_xaxes(gridcolor="rgba(148, 163, 184, 0.12)", zerolinecolor="rgba(148, 163, 184, 0.2)")
    fig.update_yaxes(gridcolor="rgba(148, 163, 184, 0.12)", zerolinecolor="rgba(148, 163, 184, 0.2)")
    return fig


# ---------------------------------------------------------------------------
# Sidebar Navigation
# ---------------------------------------------------------------------------
with st.sidebar:
    st.markdown(
        """
        <div class="sidebar-brand">
            <h2>🏙️ Mumbai Price AI</h2>
            <p>Scikit-learn MLR • Streamlit Dashboard</p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    page_keys = [p[0] for p in PAGES]
    page_labels = {p[0]: p[1] for p in PAGES}
    current_idx = page_keys.index(st.session_state.active_page)

    selected_page = st.radio(
        "Navigation",
        options=page_keys,
        index=current_idx,
        format_func=lambda k: page_labels[k],
        label_visibility="collapsed",
    )
    if selected_page != st.session_state.active_page:
        st.session_state.active_page = selected_page
        st.rerun()

    st.divider()
    st.markdown("**Model Status**")
    st.success(f"Scikit-learn OLS Ready (R² = {metrics['r2']:.3f})")
    st.caption(
        f"Dataset: {metrics['total_count']} synthetic Mumbai records "
        f"({metrics['train_count']} Train / {metrics['test_count']} Test)"
    )
    st.caption(f"Comparison Queue: {len(st.session_state.comparison_properties)} / 3 properties")

    if st.button("🔄 Retrain Joblib Model", width="stretch"):
        get_ml_artifacts.clear()
        build_and_train_model(force_retrain=True)
        st.toast("Re-trained & saved mumbai_mlr_pipeline.joblib!")
        st.rerun()


# ---------------------------------------------------------------------------
# PAGE 1: OVERVIEW
# ---------------------------------------------------------------------------
def page_overview() -> None:
    st.markdown(
        """
        <div class="hero-banner">
            <span class="hero-pill">⚡ Live Python Scikit-learn + Joblib Multiple Linear Regression</span>
            <h1 class="hero-title">Mumbai Residential Valuation Intelligence</h1>
            <p class="hero-subtitle">
                Estimate apartment prices across 7 Mumbai micro-markets, inspect 210 synthetic property records,
                explore 8 interactive Plotly ML diagnostics, and benchmark localities from Bandra to Navi Mumbai.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    col_cta1, col_cta2, col_cta3, col_cta4 = st.columns(4)
    with col_cta1:
        if st.button("🧮 Launch Price Predictor", type="primary", width="stretch"):
            navigate_to("Price Prediction")
    with col_cta2:
        if st.button("📊 Explore 8 ML Graphs", width="stretch"):
            navigate_to("Data Analysis")
    with col_cta3:
        if st.button("🗂️ Browse Dataset (210)", width="stretch"):
            navigate_to("Dataset Explorer")
    with col_cta4:
        if st.button("⚖️ Compare Properties", width="stretch"):
            navigate_to("Property Comparison")

    st.markdown("### Quick-Try Demo Scenarios")
    preset_cols = st.columns(3)
    for idx, preset in enumerate(PRESET_SCENARIOS):
        with preset_cols[idx]:
            inp = preset["input"]
            st.markdown(
                f"""
                <div class="info-card">
                    <span class="kpi-badge">{preset['tag']}</span>
                    <h4 style="margin:8px 0 4px 0;color:#F8FAFC;">{preset['name']}</h4>
                    <p style="font-size:0.8rem;color:#94A3B8;margin:0;">
                        {inp['carpet_area']} sq.ft. • Floor {inp['floor']} • Age {inp['building_age']} yrs
                    </p>
                </div>
                """,
                unsafe_allow_html=True,
            )
            if st.button(f"Run {preset['name']}", key=f"preset_btn_{idx}", width="stretch"):
                st.session_state.preset_input = dict(inp)
                st.session_state.last_prediction = predict_house_price(artifacts, inp)
                navigate_to("Price Prediction")

    st.markdown("### Key Platform & Model Metrics")
    k1, k2, k3 = st.columns(3)
    avg_price = float(df_all["price"].mean())
    avg_area = int(round(df_all["carpet_area"].mean()))
    with k1:
        render_kpi_card(
            "Total Properties Analysed",
            f"{metrics['total_count']}",
            f"{metrics['train_count']} Train / {metrics['test_count']} Test (80:20 Split)",
            "Synthetic Sample",
        )
    with k2:
        render_kpi_card(
            "Average Property Price",
            format_lakhs_to_display(avg_price),
            f"{format_lakhs_exact(avg_price)} across 7 localities",
            "Dataset Mean",
        )
    with k3:
        render_kpi_card(
            "Average Carpet Area",
            format_area(avg_area),
            "Spanning 1 BHK to 4 BHK layouts",
            "Dataset Mean",
        )

    st.markdown("<div style='height:10px'></div>", unsafe_allow_html=True)
    k4, k5, k6 = st.columns(3)
    with k4:
        render_kpi_card(
            "Model R² Score",
            f"{metrics['r2']:.3f}",
            f"{metrics['r2'] * 100:.1f}% variance explained (Test Split)",
            "Scikit-learn OLS",
        )
    with k5:
        render_kpi_card(
            "Model MAE",
            f"₹{metrics['mae']} L",
            "Mean Absolute Error on 20% unseen test set",
            "Test Metric",
        )
    with k6:
        render_kpi_card(
            "Model RMSE",
            f"₹{metrics['rmse']} L",
            "Root Mean Squared Error on 20% unseen test set",
            "Test Metric",
        )

    st.markdown("### Average Property Price by Locality")
    fig_loc = px.bar(
        locality_analytics_df,
        x="locality",
        y="avg_price",
        color="locality",
        color_discrete_map={r["locality"]: r["badge_color"] for _, r in locality_analytics_df.iterrows()},
        text="avg_price",
        labels={"locality": "Mumbai Locality", "avg_price": "Average Price (₹ Lakhs)"},
        title="Mean Synthetic Valuation across 7 Mumbai Micro-Markets",
    )
    fig_loc.update_traces(texttemplate="₹%{text:.1f} L", textposition="outside")
    fig_loc.update_layout(showlegend=False)
    st.plotly_chart(style_plotly(fig_loc, height=380), width="stretch")


# ---------------------------------------------------------------------------
# PAGE 2: PRICE PREDICTION
# ---------------------------------------------------------------------------
def page_price_prediction() -> None:
    st.title("🧮 AI House Price Predictor")
    st.caption(
        "Configure Mumbai apartment attributes below to run live inference via the "
        "Scikit-learn Multiple Linear Regression pipeline (`models/mumbai_mlr_pipeline.joblib`)."
    )

    st.info(
        "**Synthetic Training Notice:** The Scikit-learn `LinearRegression` model is trained on a "
        "210-record synthetic Mumbai housing dataset for demonstration and interactive experimentation.",
        icon="ℹ️",
    )

    preset = st.session_state.preset_input
    col_form, col_result = st.columns([5, 7], gap="large")

    with col_form:
        st.subheader("Property Configuration")
        with st.form("prediction_form"):
            loc_idx = LOCALITIES.index(preset["locality"]) if preset["locality"] in LOCALITIES else 0
            locality = st.selectbox(
                "Locality",
                options=LOCALITIES,
                index=loc_idx,
                format_func=lambda loc: f"{loc} — {LOCALITY_PROFILES[loc]['zone']} ({LOCALITY_PROFILES[loc]['tier']})",
            )

            carpet_area = st.slider(
                "Carpet Area (sq. ft.)",
                min_value=250,
                max_value=3500,
                value=int(preset.get("carpet_area", 950)),
                step=25,
            )

            c_age, c_floor = st.columns(2)
            with c_age:
                building_age = st.number_input(
                    "Building Age (years)",
                    min_value=0,
                    max_value=60,
                    value=int(preset.get("building_age", 5)),
                    step=1,
                )
            with c_floor:
                floor = st.number_input(
                    "Floor Number",
                    min_value=0,
                    max_value=70,
                    value=int(preset.get("floor", 8)),
                    step=1,
                )

            c_bhk, c_bath = st.columns(2)
            with c_bhk:
                bedrooms = st.selectbox(
                    "Bedrooms (BHK)",
                    options=[1, 2, 3, 4, 5],
                    index=[1, 2, 3, 4, 5].index(int(preset.get("bedrooms", 2))),
                )
            with c_bath:
                bathrooms = st.selectbox(
                    "Bathrooms",
                    options=[1, 2, 3, 4, 5, 6],
                    index=[1, 2, 3, 4, 5, 6].index(int(preset.get("bathrooms", 2))),
                )

            st.markdown("**Building Amenities**")
            a1, a2, a3 = st.columns(3)
            with a1:
                parking = st.checkbox("🚗 Parking", value=bool(preset.get("parking", True)))
            with a2:
                lift = st.checkbox("🛗 Lift", value=bool(preset.get("lift", True)))
            with a3:
                gym = st.checkbox("🏋️ Gym", value=bool(preset.get("gym", False)))

            b_submit, b_reset = st.columns([3, 1])
            with b_submit:
                submitted = st.form_submit_button("PREDICT HOUSE PRICE", type="primary", width="stretch")
            with b_reset:
                reset_clicked = st.form_submit_button("Reset", width="stretch")

        if reset_clicked:
            st.session_state.preset_input = {
                "locality": "Andheri",
                "carpet_area": 950,
                "building_age": 5,
                "floor": 8,
                "bedrooms": 2,
                "bathrooms": 2,
                "parking": True,
                "lift": True,
                "gym": False,
            }
            st.session_state.last_prediction = None
            st.rerun()

        if submitted:
            payload = {
                "locality": locality,
                "carpet_area": carpet_area,
                "building_age": building_age,
                "floor": floor,
                "bedrooms": bedrooms,
                "bathrooms": bathrooms,
                "parking": parking,
                "lift": lift,
                "gym": gym,
            }
            st.session_state.preset_input = payload
            st.session_state.last_prediction = predict_house_price(artifacts, payload)

    with col_result:
        res = st.session_state.last_prediction
        if res is None:
            st.markdown(
                """
                <div class="info-card" style="min-height: 420px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
                    <h3 style="color:#F8FAFC; margin-bottom:8px;">Ready to Estimate Property Value</h3>
                    <p style="color:#94A3B8; max-width:440px; font-size:0.9rem;">
                        Adjust locality, carpet area, configuration, and amenities on the left, then click
                        <strong style="color:#60A5FA;">PREDICT HOUSE PRICE</strong> to view the live Scikit-learn
                        prediction, RMSE confidence band, and feature-level price breakdown.
                    </p>
                </div>
                """,
                unsafe_allow_html=True,
            )
            if st.button("✨ Run Sample Prediction Now", type="primary"):
                st.session_state.last_prediction = predict_house_price(artifacts, st.session_state.preset_input)
                st.rerun()
        else:
            snap = res["input_snapshot"]
            st.markdown(
                f"""
                <div class="valuation-card">
                    <span class="hero-pill">✨ Scikit-learn LinearRegression Prediction</span>
                    <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;margin-top:6px;">
                        Estimated Property Price
                    </div>
                    <div style="margin-top:4px;">
                        <span class="valuation-price">{format_lakhs_to_display(res['estimated_price_lakhs'])}</span>
                        <span class="valuation-exact"> ({format_lakhs_exact(res['estimated_price_lakhs'])})</span>
                    </div>
                    <div class="mono" style="font-size:0.8rem;color:#CBD5E1;margin-top:6px;">
                        Exact Rupee Equivalent: {format_inr_full(res['estimated_price_lakhs'])} •
                        ₹{res['price_per_sqft']:,}/sq.ft.
                    </div>
                    <div style="margin-top:14px;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-size:0.8rem;color:#93C5FD;font-weight:600;">Estimated Range (±1 Test RMSE: ₹{metrics['rmse']} L)</span>
                        <span class="mono" style="font-size:0.88rem;color:#FFFFFF;font-weight:700;">
                            {format_lakhs_to_display(res['min_range_lakhs'])} — {format_lakhs_to_display(res['max_range_lakhs'])}
                        </span>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )

            if st.button("⚖️ Add Predicted Property to Comparison", width="stretch"):
                custom_prop = {
                    "id": f"PRED-{int(time.time()) % 10000:04d}",
                    "title": f"Predicted {snap['bedrooms']} BHK in {snap['locality']}",
                    "locality": snap["locality"],
                    "carpet_area": int(snap["carpet_area"]),
                    "building_age": int(snap["building_age"]),
                    "floor": int(snap["floor"]),
                    "bedrooms": int(snap["bedrooms"]),
                    "bathrooms": int(snap["bathrooms"]),
                    "parking": bool(snap["parking"]),
                    "lift": bool(snap["lift"]),
                    "gym": bool(snap["gym"]),
                    "price": res["estimated_price_lakhs"],
                    "predicted_price": res["estimated_price_lakhs"],
                    "price_per_sqft": res["price_per_sqft"],
                    "is_custom_prediction": True,
                }
                _, msg = add_to_comparison(custom_prop)
                st.toast(msg)

            # Breakdown Bar Chart & Snapshot
            bd_df = pd.DataFrame(res["breakdown"])
            bd_df["color"] = bd_df.apply(
                lambda r: "#F43F5E"
                if r["value_lakhs"] < 0
                else ("#3B82F6" if "Area" in r["label"] else "#8B5CF6"),
                axis=1,
            )
            fig_bd = go.Figure(
                go.Bar(
                    x=bd_df["value_lakhs"],
                    y=bd_df["label"],
                    orientation="h",
                    marker_color=bd_df["color"],
                    text=[f"{v:+.2f} L" for v in bd_df["value_lakhs"]],
                    textposition="outside",
                    hovertext=bd_df["detail"],
                )
            )
            fig_bd.add_vline(x=0, line_color="#64748B", line_width=1.5)
            fig_bd.update_layout(title="Price Breakdown by Linear Model Feature (₹ Lakhs)")
            st.plotly_chart(style_plotly(fig_bd, height=300), width="stretch")

            with st.expander("📋 Selected Property Snapshot & Breakdown Table", expanded=True):
                c_snap, c_bd = st.columns(2)
                with c_snap:
                    st.table(
                        pd.DataFrame(
                            [
                                ("Locality", snap["locality"]),
                                ("Carpet Area", format_area(snap["carpet_area"])),
                                ("Configuration", f"{snap['bedrooms']} BHK, {snap['bathrooms']} Bath"),
                                ("Floor Number", f"Floor {snap['floor']}"),
                                ("Building Age", f"{snap['building_age']} Years"),
                                ("Parking / Lift / Gym", f"{'Yes' if snap['parking'] else 'No'} / {'Yes' if snap['lift'] else 'No'} / {'Yes' if snap['gym'] else 'No'}"),
                            ],
                            columns=["Attribute", "Value"],
                        )
                    )
                with c_bd:
                    st.dataframe(
                        bd_df[["label", "value_lakhs", "detail"]].rename(
                            columns={"label": "Component", "value_lakhs": "Contribution (₹ L)", "detail": "Note"}
                        ),
                        hide_index=True,
                        width="stretch",
                    )

            st.success(res["summary"])


# ---------------------------------------------------------------------------
# PAGE 3: DATASET EXPLORER
# ---------------------------------------------------------------------------
def page_dataset_explorer() -> None:
    st.title("🗂️ Dataset Explorer")
    st.caption(
        "Inspect, filter, sort, and compare the 210 synthetic Mumbai residential property records "
        "used to train and evaluate the Multiple Linear Regression model."
    )

    with st.container(border=True):
        f1, f2, f3, f4, f5 = st.columns([2, 1.3, 1.3, 1.1, 1.3])
        with f1:
            search = st.text_input("Search (ID, Locality, BHK)", placeholder="e.g. Bandra, MUM-105, 3 BHK")
        with f2:
            loc_filter = st.selectbox("Locality", ["All"] + LOCALITIES)
        with f3:
            price_filter = st.selectbox(
                "Price Bracket",
                ["All", "Under ₹150 L", "₹150 L – ₹300 L", "₹300 L – ₹500 L", "Above ₹500 L"],
            )
        with f4:
            bhk_filter = st.selectbox("Bedrooms", ["All", "1 BHK", "2 BHK", "3 BHK", "4 BHK"])
        with f5:
            area_filter = st.selectbox(
                "Carpet Area",
                ["All", "Under 750 sq.ft.", "750 – 1,200 sq.ft.", "Above 1,200 sq.ft."],
            )

    filtered = df_all.copy()
    if loc_filter != "All":
        filtered = filtered[filtered["locality"] == loc_filter]
    if bhk_filter != "All":
        bhk_num = int(bhk_filter.split()[0])
        filtered = filtered[filtered["bedrooms"] == bhk_num]
    if price_filter == "Under ₹150 L":
        filtered = filtered[filtered["price"] < 150]
    elif price_filter == "₹150 L – ₹300 L":
        filtered = filtered[(filtered["price"] >= 150) & (filtered["price"] <= 300)]
    elif price_filter == "₹300 L – ₹500 L":
        filtered = filtered[(filtered["price"] > 300) & (filtered["price"] <= 500)]
    elif price_filter == "Above ₹500 L":
        filtered = filtered[filtered["price"] > 500]

    if area_filter == "Under 750 sq.ft.":
        filtered = filtered[filtered["carpet_area"] < 750]
    elif area_filter == "750 – 1,200 sq.ft.":
        filtered = filtered[(filtered["carpet_area"] >= 750) & (filtered["carpet_area"] <= 1200)]
    elif area_filter == "Above 1,200 sq.ft.":
        filtered = filtered[filtered["carpet_area"] > 1200]

    if search.strip():
        q = search.strip().lower()
        mask = (
            filtered["id"].str.lower().str.contains(q)
            | filtered["locality"].str.lower().str.contains(q)
            | filtered["title"].str.lower().str.contains(q)
            | (filtered["bedrooms"].astype(str) + "bhk").str.contains(q)
        )
        filtered = filtered[mask]

    c_info, c_sort, c_dl = st.columns([2, 2, 1])
    with c_info:
        st.markdown(f"**Showing `{len(filtered)}` of `{len(df_all)}` synthetic records**")
    with c_sort:
        sort_choice = st.selectbox(
            "Sort Order",
            ["Price (High → Low)", "Price (Low → High)", "Carpet Area (High → Low)", "ID (Ascending)"],
            label_visibility="collapsed",
        )
    with c_dl:
        st.download_button(
            "⬇️ Export CSV",
            data=filtered.to_csv(index=False).encode("utf-8"),
            file_name="mumbai_housing_filtered.csv",
            mime="text/csv",
            width="stretch",
        )

    if sort_choice == "Price (High → Low)":
        filtered = filtered.sort_values("price", ascending=False)
    elif sort_choice == "Price (Low → High)":
        filtered = filtered.sort_values("price", ascending=True)
    elif sort_choice == "Carpet Area (High → Low)":
        filtered = filtered.sort_values("carpet_area", ascending=False)
    else:
        filtered = filtered.sort_values("id", ascending=True)

    display_df = filtered[
        [
            "id",
            "locality",
            "carpet_area",
            "bedrooms",
            "bathrooms",
            "floor",
            "building_age",
            "parking",
            "lift",
            "gym",
            "price",
            "predicted_price",
            "price_per_sqft",
            "split",
        ]
    ].rename(
        columns={
            "id": "ID",
            "locality": "Locality",
            "carpet_area": "Carpet Area (sq.ft.)",
            "bedrooms": "BHK",
            "bathrooms": "Bath",
            "floor": "Floor",
            "building_age": "Age (yrs)",
            "parking": "Parking",
            "lift": "Lift",
            "gym": "Gym",
            "price": "Actual Price (₹ L)",
            "predicted_price": "Predicted (₹ L)",
            "price_per_sqft": "Rate (₹/sq.ft.)",
            "split": "Split",
        }
    )

    st.dataframe(display_df, hide_index=True, width="stretch", height=440)

    if not filtered.empty:
        st.markdown("#### Quick Add to Property Comparison")
        c_pick, c_btn = st.columns([4, 1.5])
        options = filtered["id"].tolist()
        with c_pick:
            chosen_id = st.selectbox(
                "Pick record",
                options=options,
                format_func=lambda pid: (
                    lambda r: f"{r['id']} — {r['locality']} | {r['bedrooms']} BHK | {r['carpet_area']} sq.ft. | {format_lakhs_to_display(r['price'])}"
                )(filtered[filtered["id"] == pid].iloc[0]),
                label_visibility="collapsed",
            )
        with c_btn:
            if st.button("⚖️ Add to Compare", type="primary", width="stretch"):
                row_dict = filtered[filtered["id"] == chosen_id].iloc[0].to_dict()
                _, msg = add_to_comparison(row_dict)
                st.toast(msg)


# ---------------------------------------------------------------------------
# PAGE 4: DATA ANALYSIS (8 ML GRAPHS)
# ---------------------------------------------------------------------------
def page_data_analysis() -> None:
    st.title("📊 Exploratory Data Analysis & 8 ML Graphs")
    st.caption(
        "Interactive Plotly visualizations exploring Mumbai housing distributions, feature relationships, "
        "Pearson correlation structure, and linear regression diagnostics."
    )

    f1, f2, f3 = st.columns([2, 2, 2])
    with f1:
        sel_loc = st.selectbox("Slice by Locality", ["All"] + LOCALITIES)
    with f2:
        sel_bhk = st.selectbox("Slice by BHK", ["All", "1 BHK", "2 BHK", "3 BHK", "4 BHK"])
    with f3:
        sliced = df_all.copy()
        if sel_loc != "All":
            sliced = sliced[sliced["locality"] == sel_loc]
        if sel_bhk != "All":
            sliced = sliced[sliced["bedrooms"] == int(sel_bhk.split()[0])]
        st.metric("Active Sample Size", f"{len(sliced)} properties")

    if sliced.empty:
        st.warning("No records match this Locality + BHK slice. Reset one of the filters.")
        return

    # Row 1: Graph 1 & Graph 2
    c1, c2 = st.columns(2)
    with c1:
        fig1 = px.histogram(
            sliced,
            x="price",
            nbins=12,
            color_discrete_sequence=["#3B82F6"],
            labels={"price": "House Price (₹ Lakhs)", "count": "Properties"},
            title="1. House Price Distribution (Histogram)",
        )
        fig1.update_layout(yaxis_title="Number of Properties", bargap=0.08)
        st.plotly_chart(style_plotly(fig1, 350), width="stretch")

    with c2:
        fig2 = px.scatter(
            sliced,
            x="carpet_area",
            y="price",
            color="locality",
            color_discrete_map={k: v["badge_color"] for k, v in LOCALITY_PROFILES.items()},
            hover_data=["id", "bedrooms", "floor", "building_age"],
            labels={"carpet_area": "Carpet Area (sq. ft.)", "price": "House Price (₹ Lakhs)"},
            title="2. Carpet Area vs House Price",
        )
        st.plotly_chart(style_plotly(fig2, 350), width="stretch")

    # Row 2: Graph 3 & Graph 4
    c3, c4 = st.columns(2)
    with c3:
        bhk_only = df_all if sel_bhk == "All" else df_all[df_all["bedrooms"] == int(sel_bhk.split()[0])]
        loc_avg = get_locality_analytics(bhk_only)
        fig3 = px.bar(
            loc_avg,
            x="locality",
            y="avg_price",
            color="locality",
            color_discrete_map={k: v["badge_color"] for k, v in LOCALITY_PROFILES.items()},
            text="avg_price",
            labels={"locality": "Mumbai Locality", "avg_price": "Average Price (₹ Lakhs)"},
            title="3. Average Price by Locality",
        )
        fig3.update_traces(texttemplate="₹%{text:.1f}L", textposition="outside")
        fig3.update_layout(showlegend=False)
        st.plotly_chart(style_plotly(fig3, 350), width="stretch")

    with c4:
        fig4 = px.scatter(
            sliced,
            x="building_age",
            y="price",
            color="bedrooms",
            hover_data=["id", "locality", "carpet_area"],
            labels={"building_age": "Building Age (Years)", "price": "House Price (₹ Lakhs)", "bedrooms": "BHK"},
            title="4. Building Age vs House Price",
        )
        st.plotly_chart(style_plotly(fig4, 350), width="stretch")

    # Row 3: Graph 5 & Graph 6
    c5, c6 = st.columns([5, 7])
    with c5:
        loc_only = df_all if sel_loc == "All" else df_all[df_all["locality"] == sel_loc]
        bhk_agg = (
            loc_only.groupby("bedrooms", as_index=False)["price"]
            .mean()
            .assign(label=lambda d: d["bedrooms"].astype(str) + " BHK", avg_price=lambda d: d["price"].round(1))
        )
        fig5 = px.bar(
            bhk_agg,
            x="label",
            y="avg_price",
            text="avg_price",
            color_discrete_sequence=["#6366F1"],
            labels={"label": "Configuration", "avg_price": "Average Price (₹ Lakhs)"},
            title="5. Bedroom-wise Price Comparison",
        )
        fig5.update_traces(texttemplate="₹%{text:.1f}L", textposition="outside")
        st.plotly_chart(style_plotly(fig5, 380), width="stretch")

    with c6:
        corr_mat = compute_correlation_matrix(sliced)
        fig6 = px.imshow(
            corr_mat,
            text_auto=True,
            color_continuous_scale="RdBu_r",
            zmin=-1,
            zmax=1,
            aspect="auto",
            title="6. Feature Correlation Heatmap (Pearson r)",
        )
        st.plotly_chart(style_plotly(fig6, 380), width="stretch")

    # Row 4: Graph 7 & Graph 8
    c7, c8 = st.columns(2)
    with c7:
        lo = max(0.0, float(min(sliced["price"].min(), sliced["predicted_price"].min())) - 15)
        hi = float(max(sliced["price"].max(), sliced["predicted_price"].max())) + 15
        fig7 = px.scatter(
            sliced,
            x="price",
            y="predicted_price",
            color="split",
            color_discrete_map={"Train": "#3B82F6", "Test": "#10B981"},
            hover_data=["id", "locality", "carpet_area"],
            labels={"price": "Actual Price (₹ Lakhs)", "predicted_price": "Predicted Price (₹ Lakhs)"},
            title="7. Actual vs Predicted Price (y = x Fit)",
        )
        fig7.add_trace(
            go.Scatter(
                x=[lo, hi],
                y=[lo, hi],
                mode="lines",
                name="Ideal Fit (y = x)",
                line=dict(color="#10B981", dash="dash", width=2),
            )
        )
        st.plotly_chart(style_plotly(fig7, 360), width="stretch")

    with c8:
        fig8 = px.scatter(
            sliced,
            x="predicted_price",
            y="residual",
            color="split",
            color_discrete_map={"Train": "#8B5CF6", "Test": "#F59E0B"},
            hover_data=["id", "locality", "price"],
            labels={"predicted_price": "Predicted Price (₹ Lakhs)", "residual": "Residual (Actual − Predicted)"},
            title="8. Residual Analysis (Zero-Error Line Check)",
        )
        fig8.add_hline(y=0, line_dash="dash", line_color="#F43F5E", line_width=2)
        st.plotly_chart(style_plotly(fig8, 360), width="stretch")


# ---------------------------------------------------------------------------
# PAGE 5: MODEL PERFORMANCE
# ---------------------------------------------------------------------------
def page_model_performance() -> None:
    st.title("🎯 Model Performance Dashboard")
    st.caption(
        "Scikit-learn Multiple Linear Regression evaluation metrics, OLS coefficients, "
        "80:20 Train-Test split breakdown, and test residual diagnostics."
    )

    m1, m2, m3, m4 = st.columns(4)
    with m1:
        render_kpi_card("MAE (Mean Absolute Error)", f"₹{metrics['mae']} L", "Average absolute price deviation", "Test Split")
    with m2:
        render_kpi_card("MSE (Mean Squared Error)", f"{metrics['mse']} L²", "Penalizes large outlier residuals", "Test Split")
    with m3:
        render_kpi_card("RMSE (Root Mean Sq. Error)", f"₹{metrics['rmse']} L", "Standard error magnitude in Lakhs", "Test Split")
    with m4:
        render_kpi_card("R² Score", f"{metrics['r2']:.3f}", f"{metrics['r2']*100:.1f}% variance explained", "Test Split")

    st.markdown("<div style='height:12px'></div>", unsafe_allow_html=True)
    col_coef, col_split = st.columns([7, 5], gap="large")

    with col_coef:
        st.subheader("Fitted OLS Feature Coefficients (β)")
        st.markdown(
            f"Evaluated on the **20% hold-out test split ({metrics['test_count']} properties)**, "
            f"the Scikit-learn `LinearRegression` pipeline achieves **R² = {metrics['r2']:.3f}** "
            f"with an **MAE of ₹{metrics['mae']} Lakhs**."
        )
        st.dataframe(coefficients_df, hide_index=True, width="stretch")

    with col_split:
        st.subheader("80:20 Train-Test Split")
        split_df = pd.DataFrame(
            [
                {"Split": "Training Set (80%)", "Count": metrics["train_count"]},
                {"Split": "Testing Set (20%)", "Count": metrics["test_count"]},
            ]
        )
        fig_split = px.pie(
            split_df,
            names="Split",
            values="Count",
            hole=0.58,
            color="Split",
            color_discrete_map={"Training Set (80%)": "#3B82F6", "Testing Set (20%)": "#8B5CF6"},
            title=f"Stratified Split ({metrics['total_count']} Total Records)",
        )
        st.plotly_chart(style_plotly(fig_split, 320), width="stretch")

    test_df = df_all[df_all["split"] == "Test"]
    c_act, c_res = st.columns(2)
    with c_act:
        lo = float(min(test_df["price"].min(), test_df["predicted_price"].min())) - 15
        hi = float(max(test_df["price"].max(), test_df["predicted_price"].max())) + 15
        fig_avp = px.scatter(
            test_df,
            x="price",
            y="predicted_price",
            color="locality",
            hover_data=["id", "carpet_area", "bedrooms"],
            labels={"price": "Actual Test Price (₹ L)", "predicted_price": "Predicted Price (₹ L)"},
            title=f"Actual vs Predicted (Test Split: {len(test_df)} Properties)",
        )
        fig_avp.add_trace(
            go.Scatter(
                x=[lo, hi],
                y=[lo, hi],
                mode="lines",
                name="Ideal Fit (y = x)",
                line=dict(color="#10B981", dash="dash", width=2),
            )
        )
        st.plotly_chart(style_plotly(fig_avp, 350), width="stretch")

    with c_res:
        fig_r = px.scatter(
            test_df,
            x="predicted_price",
            y="residual",
            color="locality",
            hover_data=["id", "price"],
            labels={"predicted_price": "Predicted Test Price (₹ L)", "residual": "Residual Error (₹ L)"},
            title="Residual Plot (Test Split)",
        )
        fig_r.add_hline(y=0, line_dash="dash", line_color="#F43F5E", line_width=2)
        st.plotly_chart(style_plotly(fig_r, 350), width="stretch")

    c_hist, c_math = st.columns(2)
    with c_hist:
        fig_err = px.histogram(
            test_df,
            x="residual",
            nbins=10,
            color_discrete_sequence=["#0EA5E9"],
            labels={"residual": "Residual Error (₹ Lakhs)"},
            title="Test Error Distribution Histogram",
        )
        fig_err.add_vline(x=0, line_dash="dash", line_color="#F43F5E")
        st.plotly_chart(style_plotly(fig_err, 310), width="stretch")

    with c_math:
        st.subheader("Multiple Linear Regression Equation")
        st.latex(
            r"\hat{y} = \beta_0 + \beta_1(\text{Area}) + \beta_2(\text{BHK}) + \beta_3(\text{Bath}) "
            r"+ \beta_4(\text{Floor}) + \beta_5(\text{Amenities}) - \beta_6(\text{Age}) + \sum \gamma_i(\text{Locality}_i)"
        )
        st.markdown(
            "- **How it works:** Ordinary Least Squares (OLS) minimizes the Residual Sum of Squares across all 168 training apartments.\n"
            "- **Interpretability:** Each square foot, floor level, or building amenity contributes a transparent rupee weight.\n"
            "- **Persistence:** Serialized via `joblib.dump()` to `models/mumbai_mlr_pipeline.joblib`."
        )


# ---------------------------------------------------------------------------
# PAGE 6: LOCALITY INSIGHTS
# ---------------------------------------------------------------------------
def page_locality_insights() -> None:
    st.title("📍 Mumbai Locality Insights")
    st.caption(
        "Micro-market benchmarking across Bandra, Dadar, Powai, Andheri, Borivali, Thane, and Navi Mumbai."
    )

    highest = locality_analytics_df.iloc[0]
    lowest = locality_analytics_df.iloc[-1]
    largest_area = locality_analytics_df.sort_values("avg_area", ascending=False).iloc[0]

    k1, k2, k3, k4 = st.columns(4)
    with k1:
        render_kpi_card(
            "Highest-Price Locality",
            highest["locality"],
            f"Avg {format_lakhs_to_display(highest['avg_price'])} • ₹{highest['avg_price_per_sqft']:,}/sq.ft.",
            "Ultra-Prime",
        )
    with k2:
        render_kpi_card(
            "Lowest-Price Locality",
            lowest["locality"],
            f"Avg {format_lakhs_to_display(lowest['avg_price'])} • ₹{lowest['avg_price_per_sqft']:,}/sq.ft.",
            "Value Leader",
        )
    with k3:
        render_kpi_card(
            "Largest Avg Carpet Area",
            largest_area["locality"],
            f"Mean {format_area(largest_area['avg_area'])} across sample",
            "Space Benchmark",
        )
    with k4:
        render_kpi_card(
            "Localities Analysed",
            "7",
            "30 synthetic properties per locality (210 total)",
            "Balanced Sample",
        )

    st.markdown("<div style='height:12px'></div>", unsafe_allow_html=True)
    metric_choice = st.radio(
        "Select Chart Metric",
        options=["avg_price", "avg_area", "avg_price_per_sqft"],
        format_func=lambda m: {
            "avg_price": "Average Price (₹ Lakhs)",
            "avg_area": "Average Carpet Area (sq. ft.)",
            "avg_price_per_sqft": "Average Rate (₹ / sq. ft.)",
        }[m],
        horizontal=True,
    )

    y_label = {
        "avg_price": "Average Price (₹ Lakhs)",
        "avg_area": "Average Carpet Area (sq. ft.)",
        "avg_price_per_sqft": "Rate (₹ / sq. ft.)",
    }[metric_choice]

    fig_m = px.bar(
        locality_analytics_df,
        x="locality",
        y=metric_choice,
        color="locality",
        color_discrete_map={r["locality"]: r["badge_color"] for _, r in locality_analytics_df.iterrows()},
        text=metric_choice,
        labels={"locality": "Mumbai Locality", metric_choice: y_label},
        title=f"Locality Benchmarking — {y_label}",
    )
    fig_m.update_layout(showlegend=False)
    st.plotly_chart(style_plotly(fig_m, 360), width="stretch")

    st.subheader("Locality Comparison Cards")
    cols = st.columns(3)
    for idx, row in locality_analytics_df.iterrows():
        with cols[idx % 3]:
            st.markdown(
                f"""
                <div class="info-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <h4 style="margin:0;color:#F8FAFC;">#{idx + 1} {row['locality']}</h4>
                        <span class="tier-pill" style="background:{row['badge_color']};">{row['tier']}</span>
                    </div>
                    <p style="font-size:0.78rem;color:#94A3B8;margin:4px 0 8px 0;">{row['zone']}</p>
                    <p style="font-size:0.82rem;color:#CBD5E1;margin-bottom:10px;">{row['highlights']}</p>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.8rem;">
                        <div><span style="color:#94A3B8;">Avg Price:</span><br><strong class="mono">{format_lakhs_to_display(row['avg_price'])}</strong></div>
                        <div><span style="color:#94A3B8;">Avg Area:</span><br><strong class="mono">{format_area(row['avg_area'])}</strong></div>
                        <div><span style="color:#94A3B8;">Rate/sq.ft.:</span><br><strong class="mono" style="color:#60A5FA;">₹{row['avg_price_per_sqft']:,}</strong></div>
                        <div><span style="color:#94A3B8;">Spread:</span><br><strong class="mono">₹{row['min_price']}L – ₹{row['max_price']}L</strong></div>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            if st.button(f"🧮 Estimate in {row['locality']}", key=f"loc_est_{row['locality']}", width="stretch"):
                inp = {
                    "locality": row["locality"],
                    "carpet_area": 980,
                    "building_age": 5,
                    "floor": 9,
                    "bedrooms": 2,
                    "bathrooms": 2,
                    "parking": True,
                    "lift": True,
                    "gym": True,
                }
                st.session_state.preset_input = inp
                st.session_state.last_prediction = predict_house_price(artifacts, inp)
                navigate_to("Price Prediction")


# ---------------------------------------------------------------------------
# PAGE 7: PROPERTY COMPARISON
# ---------------------------------------------------------------------------
def page_property_comparison() -> None:
    st.title("⚖️ Property Comparison")
    st.caption(
        "Select and benchmark up to 3 Mumbai residences side-by-side across locality, carpet area, "
        "configuration, amenities, and estimated valuation."
    )

    comps: list[dict[str, Any]] = st.session_state.comparison_properties
    selected_ids = {p["id"] for p in comps}
    avail = df_all[~df_all["id"].isin(selected_ids)]

    c_sel, c_add, c_clr = st.columns([4, 1.5, 1.2])
    with c_sel:
        if avail.empty:
            st.info("All properties are currently selected.")
            picked_id = None
        else:
            picked_id = st.selectbox(
                "Add Property",
                options=avail["id"].tolist(),
                format_func=lambda pid: (
                    lambda r: f"{r['id']} — {r['locality']} | {r['bedrooms']} BHK | {r['carpet_area']} sq.ft. | {format_lakhs_to_display(r['price'])}"
                )(avail[avail["id"] == pid].iloc[0]),
                label_visibility="collapsed",
            )
    with c_add:
        if st.button(f"➕ Add ({len(comps)}/3)", type="primary", width="stretch", disabled=len(comps) >= 3 or picked_id is None):
            row_dict = avail[avail["id"] == picked_id].iloc[0].to_dict()
            _, msg = add_to_comparison(row_dict)
            st.toast(msg)
            st.rerun()
    with c_clr:
        if st.button("🗑️ Clear All", width="stretch", disabled=len(comps) == 0):
            st.session_state.comparison_properties = []
            st.rerun()

    if not comps:
        st.info(
            "No properties selected yet. Pick a property above, or click **Add to Compare** from the "
            "Dataset Explorer or Price Prediction pages."
        )
        return

    lowest_id = min(comps, key=lambda p: p["price"])["id"] if len(comps) > 1 else None
    largest_id = max(comps, key=lambda p: p["carpet_area"])["id"] if len(comps) > 1 else None

    card_cols = st.columns(len(comps))
    for i, prop in enumerate(comps):
        with card_cols[i]:
            badges = []
            if prop["id"] == lowest_id:
                badges.append("🏆 Lowest Price")
            if prop["id"] == largest_id:
                badges.append("📐 Largest Area")
            badge_html = " ".join(f'<span class="kpi-badge">{b}</span>' for b in badges)
            source_tag = "Custom Prediction" if prop.get("is_custom_prediction") else f"Synthetic • {prop['id']}"
            ppsf = prop.get("price_per_sqft") or int(round((prop["price"] * 100000) / prop["carpet_area"]))

            st.markdown(
                f"""
                <div class="info-card">
                    <span class="kpi-badge">{source_tag}</span> {badge_html}
                    <h3 style="margin:10px 0 2px 0;color:#FFFFFF;">{prop['locality']}</h3>
                    <p style="font-size:0.82rem;color:#94A3B8;margin-bottom:12px;">
                        {prop['bedrooms']} BHK • Floor {prop['floor']} • Age {prop['building_age']} yrs
                    </p>
                    <div style="background:rgba(7,13,27,0.7);border-radius:12px;padding:12px;margin-bottom:12px;">
                        <div style="font-size:0.72rem;color:#94A3B8;text-transform:uppercase;">Estimated Price</div>
                        <div class="mono" style="font-size:1.55rem;font-weight:800;color:#60A5FA;">{format_lakhs_to_display(prop['price'])}</div>
                        <div class="mono" style="font-size:0.75rem;color:#94A3B8;">₹{prop['price']} L • ₹{ppsf:,}/sq.ft.</div>
                    </div>
                    <div style="font-size:0.82rem;color:#CBD5E1;line-height:1.8;">
                        <div>Carpet Area: <strong class="mono">{format_area(prop['carpet_area'])}</strong></div>
                        <div>Bathrooms: <strong class="mono">{prop['bathrooms']}</strong></div>
                        <div>Parking: <strong>{'✅ Yes' if prop['parking'] else '❌ No'}</strong> • Lift: <strong>{'✅' if prop['lift'] else '❌'}</strong> • Gym: <strong>{'✅' if prop['gym'] else '❌'}</strong></div>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            if st.button(f"Remove {prop['id']}", key=f"rm_cmp_{prop['id']}", width="stretch"):
                st.session_state.comparison_properties = [p for p in comps if p["id"] != prop["id"]]
                st.rerun()

    comp_df = pd.DataFrame(
        [
            {
                "Property": f"{p['locality']} ({p['bedrooms']} BHK • {p['id']})",
                "Price (₹ Lakhs)": p["price"],
                "Carpet Area (sq.ft.)": p["carpet_area"],
            }
            for p in comps
        ]
    )

    ch1, ch2 = st.columns(2)
    with ch1:
        fig_p = px.bar(
            comp_df,
            x="Property",
            y="Price (₹ Lakhs)",
            text="Price (₹ Lakhs)",
            color_discrete_sequence=["#3B82F6"],
            title="Price Comparison (₹ Lakhs)",
        )
        fig_p.update_traces(texttemplate="₹%{text:.1f}L", textposition="outside")
        st.plotly_chart(style_plotly(fig_p, 330), width="stretch")

    with ch2:
        fig_a = px.bar(
            comp_df,
            x="Property",
            y="Carpet Area (sq.ft.)",
            text="Carpet Area (sq.ft.)",
            color_discrete_sequence=["#8B5CF6"],
            title="Carpet Area Comparison (sq. ft.)",
        )
        fig_a.update_traces(texttemplate="%{text:,}", textposition="outside")
        st.plotly_chart(style_plotly(fig_a, 330), width="stretch")


# ---------------------------------------------------------------------------
# PAGE 8: ABOUT PROJECT
# ---------------------------------------------------------------------------
def page_about_project() -> None:
    st.title("📘 About Mumbai House Price Estimator")
    st.caption(
        "System architecture, Multiple Linear Regression methodology, Python ML stack, and 9-stage pipeline."
    )

    st.markdown(
        """
        <div class="hero-banner">
            <span class="hero-pill">🧠 Supervised ML • Multiple Linear Regression</span>
            <h2 class="hero-title" style="font-size:1.5rem;">End-to-End Python + Streamlit Architecture</h2>
            <p class="hero-subtitle">
                Originally designed as a decoupled React frontend simulation, this application now runs natively
                in <strong>Streamlit</strong> directly backed by a live <strong>Scikit-learn</strong>
                <code>ColumnTransformer + OneHotEncoder + LinearRegression</code> pipeline persisted via <strong>Joblib</strong>.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    st.subheader("Python Machine Learning Tech Stack")
    stack_cols = st.columns(3)
    for idx, lib in enumerate(PYTHON_TECH_STACK):
        with stack_cols[idx % 3]:
            st.markdown(
                f"""
                <div class="info-card">
                    <span class="kpi-badge">{lib['role']}</span>
                    <h4 style="margin:8px 0 4px 0;color:#F8FAFC;">{lib['name']}</h4>
                    <p style="font-size:0.82rem;color:#94A3B8;margin:0;">{lib['detail']}</p>
                </div>
                """,
                unsafe_allow_html=True,
            )

    st.subheader("9-Stage Machine Learning Pipeline")
    wf_cols = st.columns(3)
    for idx, step in enumerate(ML_WORKFLOW_STEPS):
        with wf_cols[idx % 3]:
            st.markdown(
                f"""
                <div class="info-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span class="tier-pill" style="background:#3B82F6;">Step {step['step']}</span>
                        <span style="font-size:0.72rem;color:#94A3B8;">{step['tools']}</span>
                    </div>
                    <h4 style="margin:8px 0 4px 0;color:#F8FAFC;">{step['title']}</h4>
                    <p style="font-size:0.8rem;color:#CBD5E1;margin:0;">{step['description']}</p>
                </div>
                """,
                unsafe_allow_html=True,
            )

    st.subheader("How to Run Locally")
    st.code(
        "# Install dependencies (if needed)\npip install -r requirements.txt\n\n# Launch Streamlit app\npython3 -m streamlit run app.py",
        language="bash",
    )


# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------
PAGE_DISPATCH = {
    "Overview": page_overview,
    "Price Prediction": page_price_prediction,
    "Dataset Explorer": page_dataset_explorer,
    "Data Analysis": page_data_analysis,
    "Model Performance": page_model_performance,
    "Locality Insights": page_locality_insights,
    "Property Comparison": page_property_comparison,
    "About Project": page_about_project,
}

PAGE_DISPATCH[st.session_state.active_page]()

st.divider()
st.caption(
    "MUMBAI HOUSE PRICE ESTIMATOR — Streamlit + Scikit-learn Multiple Linear Regression Dashboard "
    "(210 Synthetic Mumbai Records • Serialized via Joblib)"
)
