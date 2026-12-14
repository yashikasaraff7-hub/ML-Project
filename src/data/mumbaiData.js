// Synthetic Mumbai Real Estate Dataset & Simulated Multiple Linear Regression Engine
// NOTE: All data and predictions here are strictly illustrative synthetic demo data for frontend demonstration.
// Designed with clean integration hooks for a future Python Scikit-learn / Joblib Multiple Linear Regression API.

export const LOCALITIES = [
  'Andheri',
  'Bandra',
  'Borivali',
  'Thane',
  'Navi Mumbai',
  'Dadar',
  'Powai',
];

export const LOCALITY_META = {
  Bandra: {
    zone: 'Western Suburbs (Prime)',
    tagline: 'Coastal luxury corridor & celebrity enclave',
    baseAdditiveLakhs: 375,
    ratePerSqFtHint: 49500,
    color: '#7c3aed',
    badge: 'Ultra-Prime',
  },
  Dadar: {
    zone: 'South-Central Mumbai',
    tagline: 'Heritage residential & central transit hub',
    baseAdditiveLakhs: 235,
    ratePerSqFtHint: 39800,
    color: '#4f46e5',
    badge: 'Prime Heritage',
  },
  Powai: {
    zone: 'Central-East Corridor',
    tagline: 'Lakefront townships & tech business park',
    baseAdditiveLakhs: 145,
    ratePerSqFtHint: 29400,
    color: '#2563eb',
    badge: 'Executive Hub',
  },
  Andheri: {
    zone: 'Western Commercial Hub',
    tagline: 'Metro-connected studios, media & corporate zone',
    baseAdditiveLakhs: 118,
    ratePerSqFtHint: 26800,
    color: '#0ea5e9',
    badge: 'High Demand',
  },
  Borivali: {
    zone: 'North-West Suburbs',
    tagline: 'National Park adjacency & family residential belt',
    baseAdditiveLakhs: 68,
    ratePerSqFtHint: 21500,
    color: '#06b6d4',
    badge: 'Suburban Core',
  },
  Thane: {
    zone: 'MMR Northern Growth Node',
    tagline: 'High-rise gated communities & lake vistas',
    baseAdditiveLakhs: 24,
    ratePerSqFtHint: 16400,
    color: '#10b981',
    badge: 'Growth Corridor',
  },
  'Navi Mumbai': {
    zone: 'Planned Harbour City',
    tagline: 'Wide boulevards, SEZs & upcoming airport access',
    baseAdditiveLakhs: 0,
    ratePerSqFtHint: 14600,
    color: '#14b8a6',
    badge: 'Value Smart Node',
  },
};

// Deterministic Mulberry32 PRNG so synthetic dataset & metrics remain reproducible across renders
function createSeededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateSyntheticDataset() {
  const rand = createSeededRandom(20261214);
  const records = [];
  const countPerLocality = 20; // 7 * 20 = 140 realistic synthetic records

  // Box-Muller normal noise generator
  const randNormal = (mean = 0, std = 1) => {
    const u1 = Math.max(rand(), 1e-7);
    const u2 = rand();
    const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return mean + z * std;
  };

  let idx = 1;
  for (const locality of LOCALITIES) {
    const meta = LOCALITY_META[locality];

    for (let i = 0; i < countPerLocality; i++) {
      // Distribute BHK realistically: more 2 & 3 BHKs in Mumbai
      const rBhk = rand();
      let bedrooms = 2;
      if (rBhk < 0.22) bedrooms = 1;
      else if (rBhk < 0.62) bedrooms = 2;
      else if (rBhk < 0.89) bedrooms = 3;
      else bedrooms = 4;

      const bhkRanges = {
        1: [420, 640],
        2: [680, 1080],
        3: [1120, 1660],
        4: [1720, 2550],
      };
      const [minA, maxA] = bhkRanges[bedrooms];
      const carpetArea = Math.round(minA + rand() * (maxA - minA));

      const buildingAge = Math.round(rand() * 28);
      // Newer buildings can have higher floors
      const maxFloorPossible = buildingAge > 16 ? 14 : 42;
      const floor = Math.max(1, Math.round(1 + rand() * (maxFloorPossible - 1)));

      const bathrooms =
        bedrooms === 1
          ? rand() < 0.85
            ? 1
            : 2
          : bedrooms === 2
          ? rand() < 0.78
            ? 2
            : 3
          : bedrooms === 3
          ? rand() < 0.68
            ? 3
            : 4
          : rand() < 0.55
          ? 4
          : 5;

      const parking = rand() < (bedrooms >= 2 ? 0.82 : 0.45) ? 1 : 0;
      const lift = floor >= 4 || rand() < 0.88 ? 1 : 0;
      const gym =
        buildingAge <= 14 && (locality === 'Powai' || locality === 'Bandra' || locality === 'Thane' || rand() < 0.55)
          ? 1
          : rand() < 0.3
          ? 1
          : 0;

      // Ground-truth synthetic pricing equation (in ₹ Lakhs) + market variance
      // Structured so Multiple Linear Regression captures ~91-94% variance cleanly
      const truePrice =
        12 +
        meta.baseAdditiveLakhs * 0.78 +
        0.165 * carpetArea +
        bedrooms * 15.0 +
        bathrooms * 6.5 +
        floor * 0.95 -
        buildingAge * 1.85 +
        parking * 12.0 +
        lift * 6.5 +
        gym * 10.5;

      // Market noise proportional slightly to price + baseline jitter
      const noise = randNormal(0, 26 + meta.baseAdditiveLakhs * 0.065);
      const priceLakhs = Math.max(38, Math.round((truePrice + noise) * 10) / 10);

      records.push({
        id: `MUM-${String(1000 + idx).padStart(4, '0')}`,
        locality,
        carpetArea,
        buildingAge,
        floor,
        bedrooms,
        bathrooms,
        parking: Boolean(parking),
        lift: Boolean(lift),
        gym: Boolean(gym),
        priceLakhs,
        pricePerSqFt: Math.round((priceLakhs * 100000) / carpetArea),
        isSynthetic: true,
      });
      idx += 1;
    }
  }

  // Deterministic shuffle & 80:20 train-test split
  const shuffled = [...records];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const splitIndex = Math.round(shuffled.length * 0.8); // 112 train, 28 test
  shuffled.forEach((rec, idxPos) => {
    rec.split = idxPos < splitIndex ? 'train' : 'test';
  });

  // Return sorted by ID for clean table browsing
  return records.sort((a, b) => a.id.localeCompare(b.id));
}

export const SYNTHETIC_DATASET = generateSyntheticDataset();

// Features encoded for Multiple Linear Regression (Navi Mumbai is reference baseline category)
const REF_LOCALITY = 'Navi Mumbai';
const DUMMY_LOCALITIES = LOCALITIES.filter((loc) => loc !== REF_LOCALITY);

function encodeRow(row) {
  return [
    1, // Intercept
    row.carpetArea,
    row.buildingAge,
    row.floor,
    row.bedrooms,
    row.bathrooms,
    row.parking ? 1 : 0,
    row.lift ? 1 : 0,
    row.gym ? 1 : 0,
    ...DUMMY_LOCALITIES.map((loc) => (row.locality === loc ? 1 : 0)),
  ];
}

// Solve linear system A * x = b via Gaussian elimination with partial pivoting
function solveLinearSystem(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[maxRow][col])) {
        maxRow = row;
      }
    }
    [M[col], M[maxRow]] = [M[maxRow], M[col]];

    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-10) continue;

    for (let j = col; j <= n; j++) {
      M[col][j] /= pivot;
    }

    for (let row = 0; row < n; row++) {
      if (row !== col) {
        const factor = M[row][col];
        for (let j = col; j <= n; j++) {
          M[row][j] -= factor * M[col][j];
        }
      }
    }
  }

  return M.map((row) => row[n]);
}

function trainSimulatedMLR(dataset) {
  const trainRows = dataset.filter((d) => d.split === 'train');
  const testRows = dataset.filter((d) => d.split === 'test');

  const X = trainRows.map(encodeRow);
  const y = trainRows.map((d) => d.priceLakhs);
  const p = X[0].length;

  // Compute X^T X + ridge * I (excluding intercept)
  const XtX = Array.from({ length: p }, () => Array(p).fill(0));
  const Xty = Array(p).fill(0);

  for (let i = 0; i < X.length; i++) {
    const xi = X[i];
    const yi = y[i];
    for (let j = 0; j < p; j++) {
      Xty[j] += xi[j] * yi;
      for (let k = 0; k < p; k++) {
        XtX[j][k] += xi[j] * xi[k];
      }
    }
  }
  for (let j = 1; j < p; j++) {
    XtX[j][j] += 1e-4;
  }

  const weights = solveLinearSystem(XtX, Xty);

  const predictRaw = (row) => {
    const feats = encodeRow(row);
    const val = feats.reduce((sum, f, idx) => sum + f * weights[idx], 0);
    return Math.max(30, Math.round(val * 10) / 10);
  };

  const evaluateSet = (rows) => {
    const preds = rows.map((r) => {
      const predicted = predictRaw(r);
      const residual = Math.round((r.priceLakhs - predicted) * 10) / 10;
      return {
        ...r,
        actualPrice: r.priceLakhs,
        predictedPrice: predicted,
        residual,
        absError: Math.abs(residual),
      };
    });

    const n = preds.length;
    const mae = preds.reduce((s, d) => s + d.absError, 0) / n;
    const mse = preds.reduce((s, d) => s + d.residual * d.residual, 0) / n;
    const rmse = Math.sqrt(mse);
    const meanActual = preds.reduce((s, d) => s + d.actualPrice, 0) / n;
    const ssTot = preds.reduce((s, d) => s + Math.pow(d.actualPrice - meanActual, 2), 0);
    const ssRes = preds.reduce((s, d) => s + Math.pow(d.residual, 2), 0);
    const r2 = 1 - ssRes / ssTot;

    return {
      rows: preds,
      metrics: {
        mae: Math.round(mae * 100) / 100,
        mse: Math.round(mse * 100) / 100,
        rmse: Math.round(rmse * 100) / 100,
        r2: Math.round(r2 * 10000) / 10000,
        count: n,
      },
    };
  };

  const trainEval = evaluateSet(trainRows);
  const testEval = evaluateSet(testRows);
  const allEval = evaluateSet(dataset);

  const featureNames = [
    'Intercept',
    'Carpet Area (sq.ft.)',
    'Building Age (yrs)',
    'Floor Number',
    'Bedrooms (BHK)',
    'Bathrooms',
    'Parking',
    'Lift',
    'Gym',
    ...DUMMY_LOCALITIES.map((l) => `Locality: ${l}`),
  ];

  const coefficients = featureNames.map((name, idx) => ({
    name,
    weight: Math.round(weights[idx] * 1000) / 1000,
  }));

  return {
    weights,
    coefficients,
    predictRaw,
    trainEval,
    testEval,
    allEval,
  };
}

export const MLR_MODEL = trainSimulatedMLR(SYNTHETIC_DATASET);

/**
 * Predict house price using simulated Multiple Linear Regression coefficients.
 * Future integration note: Replace this function body with an async fetch() call
 * to a Python FastAPI/Flask endpoint serving the trained Scikit-learn Joblib pipeline.
 */
export function simulateHousePricePrediction(input) {
  const w = MLR_MODEL.weights;
  const localityIdx = DUMMY_LOCALITIES.indexOf(input.locality);
  const localityEffect = localityIdx >= 0 ? w[9 + localityIdx] : 0;

  const baseValuation = w[0] + localityEffect;
  const areaContribution = w[1] * input.carpetArea;
  const ageAdjustment = w[2] * input.buildingAge;
  const floorContribution = w[3] * input.floor;
  const configContribution = w[4] * input.bedrooms + w[5] * input.bathrooms;
  const amenityContribution =
    (input.parking ? w[6] : 0) + (input.lift ? w[7] : 0) + (input.gym ? w[8] : 0);

  const rawPredicted =
    baseValuation +
    areaContribution +
    ageAdjustment +
    floorContribution +
    configContribution +
    amenityContribution;

  const estimatedLakhs = Math.max(35, Math.round(rawPredicted * 10) / 10);
  const rmseMargin = MLR_MODEL.testEval.metrics.rmse;
  const lowLakhs = Math.max(30, Math.round((estimatedLakhs - rmseMargin) * 10) / 10);
  const highLakhs = Math.round((estimatedLakhs + rmseMargin) * 10) / 10;

  return {
    estimatedLakhs,
    estimatedCrores: Math.round((estimatedLakhs / 100) * 100) / 100,
    pricePerSqFt: Math.round((estimatedLakhs * 100000) / input.carpetArea),
    range: {
      lowLakhs,
      highLakhs,
      marginLakhs: Math.round(rmseMargin * 10) / 10,
    },
    breakdown: [
      {
        label: `Base + ${input.locality} Location`,
        valueLakhs: Math.round(baseValuation * 10) / 10,
        category: 'location',
      },
      {
        label: `Carpet Area (${input.carpetArea} sq.ft.)`,
        valueLakhs: Math.round(areaContribution * 10) / 10,
        category: 'area',
      },
      {
        label: `Configuration (${input.bedrooms} BHK, ${input.bathrooms} Bath)`,
        valueLakhs: Math.round(configContribution * 10) / 10,
        category: 'config',
      },
      {
        label: `Floor Level (Floor ${input.floor})`,
        valueLakhs: Math.round(floorContribution * 10) / 10,
        category: 'floor',
      },
      {
        label: 'Amenities (Parking / Lift / Gym)',
        valueLakhs: Math.round(amenityContribution * 10) / 10,
        category: 'amenities',
      },
      {
        label: `Building Age Impact (${input.buildingAge} yrs)`,
        valueLakhs: Math.round(ageAdjustment * 10) / 10,
        category: 'age',
      },
    ],
    isSimulatedDemo: true,
    timestamp: new Date().toISOString(),
  };
}

// Compute Pearson correlation matrix across numeric features
export function computeCorrelationMatrix(rows) {
  const numericFields = [
    { key: 'carpetArea', label: 'Carpet Area' },
    { key: 'buildingAge', label: 'Building Age' },
    { key: 'floor', label: 'Floor' },
    { key: 'bedrooms', label: 'Bedrooms' },
    { key: 'bathrooms', label: 'Bathrooms' },
    { key: 'parking', label: 'Parking' },
    { key: 'lift', label: 'Lift' },
    { key: 'gym', label: 'Gym' },
    { key: 'priceLakhs', label: 'Price' },
  ];

  const getVal = (row, key) => {
    const v = row[key];
    return typeof v === 'boolean' ? (v ? 1 : 0) : Number(v);
  };

  const means = {};
  for (const f of numericFields) {
    means[f.key] = rows.reduce((s, r) => s + getVal(r, f.key), 0) / Math.max(1, rows.length);
  }

  const matrix = numericFields.map((rowField) => {
    const cells = numericFields.map((colField) => {
      if (rowField.key === colField.key) return 1;
      let num = 0;
      let denA = 0;
      let denB = 0;
      for (const r of rows) {
        const da = getVal(r, rowField.key) - means[rowField.key];
        const db = getVal(r, colField.key) - means[colField.key];
        num += da * db;
        denA += da * da;
        denB += db * db;
      }
      const denom = Math.sqrt(denA * denB);
      const corr = denom === 0 ? 0 : num / denom;
      return Math.round(corr * 100) / 100;
    });
    return {
      field: rowField.label,
      key: rowField.key,
      values: cells,
    };
  });

  return { fields: numericFields, matrix };
}

export function formatINR(lakhs) {
  if (lakhs >= 100) {
    return `₹ ${(lakhs / 100).toFixed(2)} Cr`;
  }
  return `₹ ${lakhs.toFixed(1)} L`;
}

export function formatLakhs(lakhs) {
  return `₹ ${lakhs.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Lakhs`;
}

export const DATASET_SUMMARY = (() => {
  const n = SYNTHETIC_DATASET.length;
  const avgPriceLakhs = SYNTHETIC_DATASET.reduce((s, r) => s + r.priceLakhs, 0) / n;
  const avgArea = SYNTHETIC_DATASET.reduce((s, r) => s + r.carpetArea, 0) / n;

  const byLocality = LOCALITIES.map((loc) => {
    const list = SYNTHETIC_DATASET.filter((r) => r.locality === loc);
    const avgP = list.reduce((s, r) => s + r.priceLakhs, 0) / list.length;
    const avgA = list.reduce((s, r) => s + r.carpetArea, 0) / list.length;
    const avgSqft = list.reduce((s, r) => s + r.pricePerSqFt, 0) / list.length;
    const minP = Math.min(...list.map((r) => r.priceLakhs));
    const maxP = Math.max(...list.map((r) => r.priceLakhs));
    const parkingPct = Math.round((list.filter((r) => r.parking).length / list.length) * 100);
    return {
      locality: loc,
      count: list.length,
      avgPriceLakhs: Math.round(avgP * 10) / 10,
      avgCarpetArea: Math.round(avgA),
      avgPricePerSqFt: Math.round(avgSqft),
      minPriceLakhs: minP,
      maxPriceLakhs: maxP,
      parkingPct,
      ...LOCALITY_META[loc],
    };
  }).sort((a, b) => b.avgPriceLakhs - a.avgPriceLakhs);

  return {
    totalRecords: n,
    avgPriceLakhs: Math.round(avgPriceLakhs * 10) / 10,
    avgCarpetArea: Math.round(avgArea),
    byLocality,
    highestLocality: byLocality[0],
    lowestLocality: byLocality[byLocality.length - 1],
  };
})();
