const API_BASE_URL = "http://127.0.0.1:8000";

export async function fetchHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (!res.ok) throw new Error("Health check failed");
    return await res.json();
  } catch (err) {
    return { status: "offline", error: err.message };
  }
}

export async function fetchModelInfo() {
  const res = await fetch(`${API_BASE_URL}/api/model/info`);
  if (!res.ok) throw new Error("Failed to fetch model info");
  return await res.json();
}

export async function fetchModelMetrics() {
  const res = await fetch(`${API_BASE_URL}/api/model/metrics`);
  if (!res.ok) throw new Error("Failed to fetch model metrics");
  return await res.json();
}

export async function fetchDatasetSummary() {
  const res = await fetch(`${API_BASE_URL}/api/dataset/summary`);
  if (!res.ok) throw new Error("Failed to fetch dataset summary");
  return await res.json();
}

export async function fetchStatistics() {
  const res = await fetch(`${API_BASE_URL}/api/statistics`);
  if (!res.ok) throw new Error("Failed to fetch statistics");
  return await res.json();
}

export async function fetchTransactions(limit = 50, offset = 0, filterParams = {}) {
  let url = `${API_BASE_URL}/api/transactions?limit=${limit}&offset=${offset}`;
  if (filterParams.prediction) url += `&prediction=${filterParams.prediction}`;
  if (filterParams.riskLevel) url += `&risk_level=${filterParams.riskLevel}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch transactions");
  return await res.json();
}

export async function predictTransaction(payload) {
  const res = await fetch(`${API_BASE_URL}/api/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.detail || "Prediction request failed");
  }
  return await res.json();
}

export async function predictBatchCSV(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE_URL}/api/predict/batch`, {
    method: "POST",
    body: formData
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.detail || "Batch prediction failed");
  }
  return await res.json();
}
