from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class TransactionInput(BaseModel):
    step: int = Field(default=1, ge=0, description="Simulation step / hour of day")
    type: str = Field(..., description="Transaction type (PAYMENT, TRANSFER, CASH_OUT, DEBIT, CASH_IN)")
    amount: float = Field(..., gt=0, description="Transaction amount in currency units")
    nameOrig: Optional[str] = Field(default="C10000000", description="Customer origin account ID")
    oldbalanceOrg: float = Field(..., ge=0, description="Initial balance of origin account")
    newbalanceOrig: float = Field(..., ge=0, description="New balance of origin account")
    nameDest: Optional[str] = Field(default="M10000000", description="Recipient destination account ID")
    oldbalanceDest: float = Field(..., ge=0, description="Initial balance of destination account")
    newbalanceDest: float = Field(..., ge=0, description="New balance of destination account")

    class Config:
        json_schema_extra = {
            "example": {
                "step": 1,
                "type": "TRANSFER",
                "amount": 250000.00,
                "nameOrig": "C123456789",
                "oldbalanceOrg": 250000.00,
                "newbalanceOrig": 0.00,
                "nameDest": "C987654321",
                "oldbalanceDest": 0.00,
                "newbalanceDest": 0.00
            }
        }

class PredictionResponse(BaseModel):
    transaction_id: str
    prediction: str
    fraud_probability: float
    fraud_probability_pct: str
    risk_level: str
    risk_factors: List[str]
    timestamp: datetime
    input_details: Dict[str, Any]

class BatchPredictionItem(BaseModel):
    transaction_id: str
    amount: float
    type: str
    prediction: str
    fraud_probability: float
    risk_level: str
    risk_factors: List[str]

class BatchPredictionResponse(BaseModel):
    total_processed: int
    fraud_detected: int
    legitimate: int
    fraud_percentage: float
    results: List[BatchPredictionItem]

class ModelInfoResponse(BaseModel):
    model_name: str
    model_version: str
    training_date: str
    training_samples: int
    test_samples: int
    metrics: Dict[str, Any]
    all_model_comparison: Dict[str, Any]
    risk_thresholds: Dict[str, float]

class ThresholdAnalysisItem(BaseModel):
    threshold: float
    precision: float
    recall: float
    f1_score: float
    false_negatives: int
    false_positives: int

class ModelMetricsResponse(BaseModel):
    model_name: str
    model_version: str
    training_date: str
    selected_model_metrics: Dict[str, Any]
    all_model_comparison: Dict[str, Any]
    feature_importances: Dict[str, float]
    threshold_analysis: List[ThresholdAnalysisItem]

class DatasetSummaryResponse(BaseModel):
    dataset_name: str
    source_citation: str
    total_transactions: int
    fraudulent_transactions: int
    legitimate_transactions: int
    fraud_rate_percentage: float
    average_transaction_amount: float
    max_transaction_amount: float
    total_volume_amount: float
    features: List[str]
    by_type_breakdown: Dict[str, Dict[str, Any]]
    class_imbalance_ratio: str
    missing_values_count: int

class StatisticsResponse(BaseModel):
    total_transactions: int
    fraud_detected: int
    legitimate_transactions: int
    fraud_rate_percentage: float
    average_transaction_amount: float
    total_volume_analyzed: float
    fraud_volume_amount: float
    by_type_breakdown: Dict[str, Dict[str, Any]]
