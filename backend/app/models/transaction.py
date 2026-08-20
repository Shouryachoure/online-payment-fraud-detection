from sqlalchemy import Column, Integer, Float, String, DateTime, Text
from datetime import datetime
from backend.app.database import Base

class TransactionRecord(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    transaction_id = Column(String(64), unique=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    step = Column(Integer, default=1)
    type = Column(String(32), nullable=False)
    amount = Column(Float, nullable=False)
    name_orig = Column(String(64), nullable=True)
    oldbalance_org = Column(Float, nullable=False)
    newbalance_orig = Column(Float, nullable=False)
    name_dest = Column(String(64), nullable=True)
    oldbalance_dest = Column(Float, nullable=False)
    newbalance_dest = Column(Float, nullable=False)
    
    # ML Prediction outputs
    prediction = Column(String(16), nullable=False)  # FRAUD or LEGITIMATE
    fraud_probability = Column(Float, nullable=False)
    risk_level = Column(String(16), nullable=False)   # LOW, MEDIUM, HIGH
    risk_factors = Column(Text, nullable=True)         # JSON list string of contributing factors
    created_at = Column(DateTime, default=datetime.utcnow)
