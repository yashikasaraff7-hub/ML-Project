import {
  LOCALITIES,
  LOCALITY_PROFILES,
  evaluateLinearModel,
} from '../services/predictionService';

/**
 * Deterministic PRNG (Mulberry32) so synthetic records and ML evaluation charts
 * remain reproducible across renders and sessions.
 */
function createSeededRandom(seed) {
  let t = seed;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Approximate standard normal sample using Box-Muller transform.
 */
function sampleNormal(rand) {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

const BHK_AREA_RANGES = {
  1: [410, 660],
  2: [680, 1080],
  3: [1100, 1650],
  4: [1700, 2650],
};

function generateSyntheticDataset() {
  const rand = createSeededRandom(20261214);
  const records = [];
  let idCounter = 101;

  // 30 records per locality = 210 synthetic records total
  for (const locality of LOCALITIES) {
    for (let i = 0; i < 30; i++) {
      // Weighted realistic BHK distribution: 1 BHK (20%), 2 BHK (40%), 3 BHK (28%), 4 BHK (12%)
      const bhkRoll = rand();
      let bedrooms = 2;
      if (bhkRoll < 0.2) bedrooms = 1;
      else if (bhkRoll < 0.6) bedrooms = 2;
      else if (bhkRoll < 0.88) bedrooms = 3;
      else bedrooms = 4;

      const [minArea, maxArea] = BHK_AREA_RANGES[bedrooms];
      const localityAreaBoost =
        locality === 'Bandra' || locality === 'Powai'
          ? 80
          : locality === 'Thane' || locality === 'Navi Mumbai'
          ? 40
          : 0;
      const carpetArea = Math.round(
        minArea + rand() * (maxArea - minArea) + localityAreaBoost * rand()
      );

      const bathrooms =
        bedrooms === 1
          ? rand() < 0.8
            ? 1
            : 2
          : bedrooms === 2
          ? 2
          : bedrooms === 3
          ? rand() < 0.75
            ? 3
            : 2
          : rand() < 0.7
          ? 4
          : 3;

      const buildingAge = Math.floor(rand() * 26); // 0 to 25 years
      const maxFloorForLocality =
        locality === 'Powai' || locality === 'Thane' || locality === 'Bandra'
          ? 32
          : 22;
      const floor = Math.max(1, Math.floor(rand() * maxFloorForLocality) + 1);

      const parking = bedrooms >= 2 ? rand() < 0.85 : rand() < 0.45;
      const lift = floor >= 4 ? rand() < 0.94 : rand() < 0.68;
      const gym =
        locality === 'Powai' || locality === 'Thane' || locality === 'Bandra'
          ? rand() < 0.76
          : rand() < 0.52;

      const propertyInput = {
        locality,
        carpetArea,
        buildingAge,
        floor,
        bedrooms,
        bathrooms,
        parking,
        lift,
        gym,
      };

      const { estimatedPriceLakhs: predictedPrice } =
        evaluateLinearModel(propertyInput);

      // Realistic market variance (~6-8% spread) around the linear plane
      const noiseScale = Math.max(9, predictedPrice * 0.068);
      const rawActual = predictedPrice + sampleNormal(rand) * noiseScale;
      const price = Math.max(30, Number(rawActual.toFixed(1)));
      const residual = Number((price - predictedPrice).toFixed(2));

      // Deterministic 80:20 train-test split (every 5th record = test -> 42 test, 168 train)
      const split = (idCounter - 101) % 5 === 0 ? 'Test' : 'Train';

      records.push({
        id: `MUM-${idCounter}`,
        title: `${bedrooms} BHK in ${locality}`,
        ...propertyInput,
        price, // Actual synthetic price in Lakhs
        predictedPrice: Number(predictedPrice.toFixed(2)),
        residual,
        pricePerSqFt: Math.round((price * 100000) / carpetArea),
        split,
        isSynthetic: true,
      });

      idCounter++;
    }
  }

  return records;
}

export const SYNTHETIC_PROPERTIES = generateSyntheticDataset();

export const TRAIN_PROPERTIES = SYNTHETIC_PROPERTIES.filter(
  (p) => p.split === 'Train'
);
export const TEST_PROPERTIES = SYNTHETIC_PROPERTIES.filter(
  (p) => p.split === 'Test'
);

/**
 * Compute ML evaluation metrics (MAE, MSE, RMSE, R2) on a subset (defaults to 20% Test Split).
 */
export function computeEvaluationMetrics(records = TEST_PROPERTIES) {
  if (!records.length) {
    return { mae: 0, mse: 0, rmse: 0, r2: 0, count: 0 };
  }

  const n = records.length;
  const meanActual =
    records.reduce((acc, r) => acc + r.price, 0) / n;

  let sumAbsErr = 0;
  let sumSqErr = 0;
  let ssTot = 0;

  for (const r of records) {
    const err = r.price - r.predictedPrice;
    sumAbsErr += Math.abs(err);
    sumSqErr += err * err;
    const diffMean = r.price - meanActual;
    ssTot += diffMean * diffMean;
  }

  const mae = Number((sumAbsErr / n).toFixed(2));
  const mse = Number((sumSqErr / n).toFixed(2));
  const rmse = Number(Math.sqrt(mse).toFixed(2));
  const r2 = ssTot > 0 ? Number((1 - sumSqErr / ssTot).toFixed(3)) : 0;

  return { mae, mse, rmse, r2, count: n };
}

export const DEMO_MODEL_METRICS = computeEvaluationMetrics(TEST_PROPERTIES);

export const DATASET_SUMMARY = {
  totalRecords: SYNTHETIC_PROPERTIES.length,
  trainCount: TRAIN_PROPERTIES.length,
  testCount: TEST_PROPERTIES.length,
  avgPriceLakhs: Number(
    (
      SYNTHETIC_PROPERTIES.reduce((s, p) => s + p.price, 0) /
      SYNTHETIC_PROPERTIES.length
    ).toFixed(1)
  ),
  avgCarpetArea: Math.round(
    SYNTHETIC_PROPERTIES.reduce((s, p) => s + p.carpetArea, 0) /
      SYNTHETIC_PROPERTIES.length
  ),
};

/**
 * Compute locality-level aggregates from a given array of properties.
 */
export function getLocalityAnalytics(records = SYNTHETIC_PROPERTIES) {
  return LOCALITIES.map((locality) => {
    const items = records.filter((r) => r.locality === locality);
    const count = items.length;
    const avgPrice = count
      ? Number((items.reduce((s, r) => s + r.price, 0) / count).toFixed(1))
      : 0;
    const avgArea = count
      ? Math.round(items.reduce((s, r) => s + r.carpetArea, 0) / count)
      : 0;
    const avgAge = count
      ? Number((items.reduce((s, r) => s + r.buildingAge, 0) / count).toFixed(1))
      : 0;
    const avgPricePerSqFt = count
      ? Math.round(items.reduce((s, r) => s + r.pricePerSqFt, 0) / count)
      : 0;
    const minPrice = count ? Math.min(...items.map((r) => r.price)) : 0;
    const maxPrice = count ? Math.max(...items.map((r) => r.price)) : 0;

    return {
      locality,
      ...LOCALITY_PROFILES[locality],
      count,
      avgPrice,
      avgArea,
      avgAge,
      avgPricePerSqFt,
      minPrice,
      maxPrice,
    };
  });
}

/**
 * Compute Pearson correlation matrix across numeric ML features.
 */
export const CORRELATION_FEATURES = [
  { key: 'carpetArea', label: 'Carpet Area' },
  { key: 'bedrooms', label: 'Bedrooms' },
  { key: 'bathrooms', label: 'Bathrooms' },
  { key: 'floor', label: 'Floor' },
  { key: 'buildingAge', label: 'Building Age' },
  { key: 'parkingNum', label: 'Parking' },
  { key: 'gymNum', label: 'Gym' },
  { key: 'price', label: 'Price' },
];

export function computeCorrelationMatrix(records = SYNTHETIC_PROPERTIES) {
  const enriched = records.map((r) => ({
    ...r,
    parkingNum: r.parking ? 1 : 0,
    gymNum: r.gym ? 1 : 0,
  }));

  const keys = CORRELATION_FEATURES.map((f) => f.key);
  const n = enriched.length || 1;
  const means = {};
  for (const k of keys) {
    means[k] = enriched.reduce((s, r) => s + r[k], 0) / n;
  }

  const matrix = [];
  for (const rowFeat of CORRELATION_FEATURES) {
    const row = { feature: rowFeat.label, key: rowFeat.key, values: [] };
    for (const colFeat of CORRELATION_FEATURES) {
      let num = 0;
      let denA = 0;
      let denB = 0;
      for (const item of enriched) {
        const da = item[rowFeat.key] - means[rowFeat.key];
        const db = item[colFeat.key] - means[colFeat.key];
        num += da * db;
        denA += da * da;
        denB += db * db;
      }
      const denom = Math.sqrt(denA * denB);
      const corr = denom > 0 ? Number((num / denom).toFixed(2)) : 0;
      row.values.push({
        colKey: colFeat.key,
        colLabel: colFeat.label,
        value: corr,
      });
    }
    matrix.push(row);
  }
  return matrix;
}

/**
 * Price distribution histogram bins (in Lakhs)
 */
export function buildPriceDistribution(records = SYNTHETIC_PROPERTIES) {
  const bins = [
    { range: '₹30–100 L', min: 0, max: 100, count: 0 },
    { range: '₹100–175 L', min: 100, max: 175, count: 0 },
    { range: '₹175–250 L', min: 175, max: 250, count: 0 },
    { range: '₹250–350 L', min: 250, max: 350, count: 0 },
    { range: '₹350–500 L', min: 350, max: 500, count: 0 },
    { range: '₹500–700 L', min: 500, max: 700, count: 0 },
    { range: '₹700 L+', min: 700, max: Infinity, count: 0 },
  ];

  for (const item of records) {
    const bin = bins.find((b) => item.price >= b.min && item.price < b.max);
    if (bin) bin.count += 1;
  }
  return bins;
}

/**
 * Error (Residual) distribution histogram bins for Model Performance
 */
export function buildErrorDistribution(records = TEST_PROPERTIES) {
  const bins = [
    { range: '< -35 L', min: -Infinity, max: -35, count: 0 },
    { range: '-35 to -20 L', min: -35, max: -20, count: 0 },
    { range: '-20 to -10 L', min: -20, max: -10, count: 0 },
    { range: '-10 to 0 L', min: -10, max: 0, count: 0 },
    { range: '0 to +10 L', min: 0, max: 10, count: 0 },
    { range: '+10 to +20 L', min: 10, max: 20, count: 0 },
    { range: '+20 to +35 L', min: 20, max: 35, count: 0 },
    { range: '> +35 L', min: 35, max: Infinity, count: 0 },
  ];

  for (const item of records) {
    const bin = bins.find(
      (b) => item.residual >= b.min && item.residual < b.max
    );
    if (bin) bin.count += 1;
  }
  return bins;
}

export const ML_WORKFLOW_STEPS = [
  {
    step: 1,
    title: 'Dataset Collection',
    description:
      'Gather Mumbai residential property listings spanning key micro-markets (Andheri, Bandra, Borivali, Thane, Navi Mumbai, Dadar, Powai).',
    tools: 'CSV / Real Estate Feeds',
  },
  {
    step: 2,
    title: 'Data Cleaning',
    description:
      'Handle missing carpet area or floor values, standardize currency units into Lakhs, and remove extreme outlier anomalies.',
    tools: 'Pandas, NumPy',
  },
  {
    step: 3,
    title: 'Exploratory Data Analysis',
    description:
      'Analyze price skewness, carpet area linearity, locality price tiers, building age depreciation, and feature correlation heatmaps.',
    tools: 'Pandas, Matplotlib',
  },
  {
    step: 4,
    title: 'Feature Selection',
    description:
      'Select high-signal predictors: Locality, Carpet Area, Bedrooms, Bathrooms, Floor, Building Age, Parking, Lift, and Gym.',
    tools: 'Correlation Matrix, Domain Logic',
  },
  {
    step: 5,
    title: 'Data Preprocessing',
    description:
      'Apply One-Hot Encoding for categorical Locality features and binary encoding (0/1) for boolean amenities.',
    tools: 'Scikit-learn ColumnTransformer',
  },
  {
    step: 6,
    title: 'Train-Test Split',
    description:
      'Partition the cleaned dataset into an 80% Training set (168 records) and a 20% unseen Testing set (42 records) using fixed random_state.',
    tools: 'train_test_split (80:20)',
  },
  {
    step: 7,
    title: 'Model Training',
    description:
      'Fit a Multiple Linear Regression estimator (OLS) to learn optimal slope coefficients (β) and intercept across all features.',
    tools: 'Scikit-learn LinearRegression',
  },
  {
    step: 8,
    title: 'Prediction',
    description:
      'Serialize the trained pipeline using Joblib and expose inference for new user-entered Mumbai apartment configurations.',
    tools: 'Joblib, Python API',
  },
  {
    step: 9,
    title: 'Model Evaluation',
    description:
      'Benchmark generalization performance on the 20% test split using MAE, MSE, RMSE, R² Score, and Residual diagnostics.',
    tools: 'Scikit-learn metrics',
  },
];

export const PYTHON_TECH_STACK = [
  {
    name: 'Python',
    role: 'Core ML Runtime',
    detail: 'Powers data pipelines, regression training scripts, and future API backend.',
  },
  {
    name: 'Pandas',
    role: 'Data Wrangling',
    detail: 'DataFrame ingestion, missing value imputation, filtering, and EDA aggregations.',
  },
  {
    name: 'NumPy',
    role: 'Numerical Computing',
    detail: 'Vectorized array algebra, residual computation, and statistical metrics.',
  },
  {
    name: 'Matplotlib',
    role: 'Offline Visualization',
    detail: 'Exploratory histograms, scatter diagnostics, and residual plots in notebooks.',
  },
  {
    name: 'Scikit-learn',
    role: 'ML Modeling & Metrics',
    detail: 'OneHotEncoder, train_test_split, LinearRegression, and MAE/MSE/R² evaluation.',
  },
  {
    name: 'Joblib',
    role: 'Model Serialization',
    detail: 'Persists trained MLR pipeline (model.pkl) for fast production inference.',
  },
];
