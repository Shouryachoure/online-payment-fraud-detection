import os
import sys
import pytest
from fastapi.testclient import TestClient

# Add project root to python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from backend.app.main import app
from backend.app.database import Base, engine

# Setup database tables for test session
Base.metadata.create_all(bind=engine)

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["healthy", "degraded"]
    assert "service" in data
    assert data["model_status"] == "loaded"

def test_model_info_endpoint():
    response = client.get("/api/model/info")
    assert response.status_code == 200
    data = response.json()
    assert "model_name" in data
    assert "metrics" in data
    assert "Recall" in data["metrics"]

def test_dataset_summary_endpoint():
    response = client.get("/api/dataset/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["total_transactions"] == 326036
    assert data["fraudulent_transactions"] == 189
    assert "by_type_breakdown" in data

def test_model_metrics_endpoint():
    response = client.get("/api/model/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "selected_model_metrics" in data
    assert "threshold_analysis" in data
    assert len(data["threshold_analysis"]) > 0

def test_single_prediction_legit():
    payload = {
        "step": 14,
        "type": "PAYMENT",
        "amount": 2500.0,
        "nameOrig": "C10001",
        "oldbalanceOrg": 50000.0,
        "newbalanceOrig": 47500.0,
        "nameDest": "M20001",
        "oldbalanceDest": 0.0,
        "newbalanceDest": 0.0
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] == "LEGITIMATE"
    assert data["risk_level"] == "LOW"
    assert 0.0 <= data["fraud_probability"] <= 1.0

def test_single_prediction_fraud():
    payload = {
        "step": 1,
        "type": "TRANSFER",
        "amount": 500000.0,
        "nameOrig": "C99901",
        "oldbalanceOrg": 500000.0,
        "newbalanceOrig": 0.0,
        "nameDest": "C88801",
        "oldbalanceDest": 0.0,
        "newbalanceDest": 0.0
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] == "FRAUD"
    assert data["risk_level"] == "HIGH"
    assert len(data["risk_factors"]) > 0

def test_invalid_payload_validation():
    payload = {
        "step": -5,
        "type": "INVALID_TYPE",
        "amount": -100.0,
        "oldbalanceOrg": 0.0,
        "newbalanceOrig": 0.0,
        "oldbalanceDest": 0.0,
        "newbalanceDest": 0.0
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422

def test_batch_prediction_csv():
    csv_content = (
        "step,type,amount,nameOrig,oldbalanceOrg,newbalanceOrig,nameDest,oldbalanceDest,newbalanceDest\n"
        "1,TRANSFER,350000.0,C999001,350000.0,0.0,C888001,0.0,0.0\n"
        "2,PAYMENT,1250.0,C999002,15000.0,13750.0,M888002,0.0,0.0\n"
    )
    files = {"file": ("test.csv", csv_content, "text/csv")}
    response = client.post("/api/predict/batch", files=files)
    assert response.status_code == 200
    data = response.json()
    assert data["total_processed"] == 2
    assert len(data["results"]) == 2

def test_transactions_endpoint():
    response = client.get("/api/transactions?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

def test_statistics_endpoint():
    response = client.get("/api/statistics")
    assert response.status_code == 200
    data = response.json()
    assert "total_transactions" in data
    assert "fraud_detected" in data
