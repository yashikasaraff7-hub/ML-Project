/**
 * Simulated Multiple Linear Regression (MLR) Prediction Service
 * ---------------------------------------------------------------------------
 * IMPORTANT: This is a purely client-side illustrative simulation designed
 * to mirror the output structure of a trained Scikit-learn Multiple Linear
 * Regression pipeline (saved via Joblib).
 *
 * Future Python Backend Integration Guide:
 * Replace the body of `predictHousePrice(payload)` with:
 *   const res = await fetch(`${API_BASE_URL}/api/predict`, {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(payload),
 *   });
 *   return await res.json();
 */

export const LOCALITIES = [
  'Andheri',
  'Bandra',
  'Borivali',
  'Thane',
  'Navi Mumbai',
  'Dadar',
  'Powai',
];

export const LOCALITY_PROFILES = {
  Bandra: {
    name: 'Bandra',
    tier: 'Ultra-Prime',
    zone: 'Western Suburbs (Prime)',
    baseInterceptLakhs: 48.0,
    ratePerSqFtLakhs: 0.385,
    highlights: 'Sea-facing promenades, Pali Hill & BKC adjacency, luxury lifestyle demand.',
    badgeColor: '#8B5CF6',
  },
  Dadar: {
    name: 'Dadar',
    tier: 'Prime Central',
    zone: 'South-Central Mumbai',
    baseInterceptLakhs: 36.0,
    ratePerSqFtLakhs: 0.335,
    highlights: 'Central transit hub, Shivaji Park heritage precinct, high redevelopment value.',
    badgeColor: '#6366F1',
  },
  Powai: {
    name: 'Powai',
    tier: 'Upper-Prime',
    zone: 'Central-East Tech Corridor',
    baseInterceptLakhs: 22.0,
    ratePerSqFtLakhs: 0.245,
    highlights: 'Hiranandani townships, Powai Lake views, IIT Bombay & corporate park proximity.',
    badgeColor: '#3B82F6',
  },
  Andheri: {
    name: 'Andheri',
    tier: 'High-Demand Hub',
    zone: 'Western Suburbs (Central)',
    baseInterceptLakhs: 18.0,
    ratePerSqFtLakhs: 0.228,
    highlights: 'Metro & airport connectivity, commercial hubs in Andheri East & Lokhandwala.',
    badgeColor: '#0EA5E9',
  },
  Borivali: {
    name: 'Borivali',
    tier: 'Established Residential',
    zone: 'North-Western Suburbs',
    baseInterceptLakhs: 12.0,
    ratePerSqFtLakhs: 0.178,
    highlights: 'Sanjay Gandhi National Park greenery, strong family townships, metro access.',
    badgeColor: '#14B8A6',
  },
  Thane: {
    name: 'Thane',
    tier: 'Growth Corridor',
    zone: 'Thane Metropolitan Region',
    baseInterceptLakhs: 8.5,
    ratePerSqFtLakhs: 0.138,
    highlights: 'Ghodbunder Road high-rises, lakes, expansive gated communities & metro links.',
    badgeColor: '#10B981',
  },
  'Navi Mumbai': {
    name: 'Navi Mumbai',
    tier: 'Planned Value Node',
    zone: 'Harbour / Palm Beach Belt',
    baseInterceptLakhs: 7.0,
    ratePerSqFtLakhs: 0.126,
    highlights: 'Planned CIDCO sectors, Atal Setu & upcoming international airport appreciation.',
    badgeColor: '#06B6D4',
  },
};

/**
 * Shared Multiple Linear Regression Feature Coefficients (Illustrative Demo Weights)
 * Price (Lakhs) = LocalityIntercept
 *               + (CarpetArea * LocalityRatePerSqFt)
 *               + (Bedrooms * 9.5)
 *               + (Bathrooms * 4.2)
 *               + (Floor * 0.65)
 *               + (Parking ? 7.5 : 0)
 *               + (Lift ? 4.0 : 0)
 *               + (Gym ? 5.5 : 0)
 *               - (BuildingAge * 1.15)
 */
export const MLR_WEIGHTS = {
  bedrooms: 9.5,
  bathrooms: 4.2,
  floor: 0.65,
  parking: 7.5,
  lift: 4.0,
  gym: 5.5,
  buildingAgePenalty: 1.15,
};

/**
 * Pure deterministic linear evaluation used both by the Price Predictor
 * and to compute simulated predictions across the synthetic dataset.
 */
export function evaluateLinearModel(input) {
  const profile = LOCALITY_PROFILES[input.locality] || LOCALITY_PROFILES.Andheri;

  const carpetArea = Number(input.carpetArea) || 0;
  const buildingAge = Number(input.buildingAge) || 0;
  const floor = Number(input.floor) || 0;
  const bedrooms = Number(input.bedrooms) || 1;
  const bathrooms = Number(input.bathrooms) || 1;
  const parking = Boolean(input.parking);
  const lift = Boolean(input.lift);
  const gym = Boolean(input.gym);

  const localityBaseContribution = profile.baseInterceptLakhs;
  const areaContribution = carpetArea * profile.ratePerSqFtLakhs;
  const configContribution =
    bedrooms * MLR_WEIGHTS.bedrooms + bathrooms * MLR_WEIGHTS.bathrooms;
  const floorContribution = floor * MLR_WEIGHTS.floor;
  const amenitiesContribution =
    (parking ? MLR_WEIGHTS.parking : 0) +
    (lift ? MLR_WEIGHTS.lift : 0) +
    (gym ? MLR_WEIGHTS.gym : 0);
  const ageDepreciation = -(buildingAge * MLR_WEIGHTS.buildingAgePenalty);

  const rawPrice =
    localityBaseContribution +
    areaContribution +
    configContribution +
    floorContribution +
    amenitiesContribution +
    ageDepreciation;

  // Floor to a realistic minimum market value (₹28 Lakhs)
  const estimatedPriceLakhs = Math.max(28, Number(rawPrice.toFixed(2)));

  return {
    estimatedPriceLakhs,
    breakdown: [
      {
        label: 'Locality Market Base',
        valueLakhs: Number(localityBaseContribution.toFixed(2)),
        category: 'positive',
        detail: `${profile.name} (${profile.tier}) baseline intercept`,
      },
      {
        label: 'Carpet Area Value',
        valueLakhs: Number(areaContribution.toFixed(2)),
        category: 'positive',
        detail: `${carpetArea} sq. ft. × ₹${(profile.ratePerSqFtLakhs * 100000).toLocaleString('en-IN')}/sq.ft.`,
      },
      {
        label: 'BHK & Bath Configuration',
        valueLakhs: Number(configContribution.toFixed(2)),
        category: 'positive',
        detail: `${bedrooms} BHK + ${bathrooms} Bath layout premium`,
      },
      {
        label: 'Floor Elevation Premium',
        valueLakhs: Number(floorContribution.toFixed(2)),
        category: 'positive',
        detail: `Floor ${floor} ventilation & view factor`,
      },
      {
        label: 'Building Amenities',
        valueLakhs: Number(amenitiesContribution.toFixed(2)),
        category: 'positive',
        detail: [
          parking ? 'Parking' : null,
          lift ? 'Lift' : null,
          gym ? 'Gym' : null,
        ]
          .filter(Boolean)
          .join(', ') || 'No added amenities selected',
      },
      {
        label: 'Building Age Depreciation',
        valueLakhs: Number(ageDepreciation.toFixed(2)),
        category: 'negative',
        detail: `${buildingAge} yrs × -₹${MLR_WEIGHTS.buildingAgePenalty} L/yr`,
      },
    ],
  };
}

/**
 * Async simulated inference function with realistic delay and full structured response.
 */
export async function predictHousePrice(input) {
  // Simulate lightweight network / inference latency
  await new Promise((resolve) => setTimeout(resolve, 420));

  const { estimatedPriceLakhs, breakdown } = evaluateLinearModel(input);
  const profile = LOCALITY_PROFILES[input.locality] || LOCALITY_PROFILES.Andheri;

  // Illustrative ±7.5% confidence interval reflecting demo model RMSE spread
  const marginPct = 0.075;
  const minRangeLakhs = Math.max(25, Number((estimatedPriceLakhs * (1 - marginPct)).toFixed(2)));
  const maxRangeLakhs = Number((estimatedPriceLakhs * (1 + marginPct)).toFixed(2));
  const pricePerSqFt = Math.round((estimatedPriceLakhs * 100000) / Math.max(1, Number(input.carpetArea)));

  const amenityList = [
    input.parking ? 'Covered Parking' : null,
    input.lift ? 'High-Speed Lift' : null,
    input.gym ? 'Fitness / Gym' : null,
  ].filter(Boolean);

  const ageDescription =
    Number(input.buildingAge) <= 3
      ? 'newly constructed'
      : Number(input.buildingAge) <= 12
      ? 'well-established'
      : 'mature residential';

  const summary = `This ${ageDescription} ${input.bedrooms} BHK residence spanning ${Number(
    input.carpetArea
  ).toLocaleString('en-IN')} sq. ft. on Floor ${input.floor} in ${input.locality} (${
    profile.tier
  }) has an illustrative demo valuation of ₹${estimatedPriceLakhs.toFixed(
    2
  )} Lakhs (₹${pricePerSqFt.toLocaleString('en-IN')}/sq.ft.). ${
    amenityList.length > 0
      ? `Included amenities (${amenityList.join(', ')}) add positive linear weight.`
      : 'Adding parking, lift, or gym amenities increases estimated value.'
  } Note: Generated by a simulated frontend Multiple Linear Regression formula for demonstration only.`;

  return {
    isDemoSimulation: true,
    modelType: 'Multiple Linear Regression (Simulated Demo)',
    estimatedPriceLakhs,
    estimatedPriceCrores: Number((estimatedPriceLakhs / 100).toFixed(2)),
    minRangeLakhs,
    maxRangeLakhs,
    pricePerSqFt,
    breakdown,
    summary,
    inputSnapshot: { ...input },
  };
}
