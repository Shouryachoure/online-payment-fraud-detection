import uuid
import json
import io
import pandas as pd
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.config import settings
from backend.app.schemas.transaction import (
    TransactionInput, PredictionResponse,
    BatchPredictionResponse, BatchPredictionItem
)
from backend.app.models.transaction import TransactionRecord
from backend.app.services.ml_service import ml_service

router = APIRouter(prefix="/api", tags=["Fraud Prediction"])

@router.post("/predict", response_model=PredictionResponse)
def predict_single_transaction(input_data: TransactionInput, db: Session = Depends(get_db)):
    """
    Real-time fraud prediction for a single digital payment transaction.
    Runs ML inference, risk classification, and persists record in database.
    """
    try:
        data_dict = input_data.model_dump()
        result = ml_service.predict(data_dict)
        
        tx_id = f"TXN-{uuid.uuid4().hex[:10].upper()}"
        
        # Save to database
        db_record = TransactionRecord(
            transaction_id=tx_id,
            timestamp=datetime.utcnow(),
            step=input_data.step,
            type=input_data.type,
            amount=input_data.amount,
            name_orig=input_data.nameOrig,
            oldbalance_org=input_data.oldbalanceOrg,
            newbalance_orig=input_data.newbalanceOrig,
            name_dest=input_data.nameDest,
            oldbalance_dest=input_data.oldbalanceDest,
            newbalance_dest=input_data.newbalanceDest,
            prediction=result["prediction"],
            fraud_probability=result["fraud_probability"],
            risk_level=result["risk_level"],
            risk_factors=json.dumps(result["risk_factors"])
        )
        db.add(db_record)
        db.commit()
        db.refresh(db_record)
        
        return PredictionResponse(
            transaction_id=tx_id,
            prediction=result["prediction"],
            fraud_probability=result["fraud_probability"],
            fraud_probability_pct=result["fraud_probability_pct"],
            risk_level=result["risk_level"],
            risk_factors=result["risk_factors"],
            timestamp=db_record.timestamp,
            input_details=data_dict
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@router.post("/predict/batch", response_model=BatchPredictionResponse)
async def predict_batch_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Batch fraud classification via CSV file upload.
    Validates file format, runs pipeline preprocessing, and returns batch predictions.
    """
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Invalid file format. Only CSV files are supported.")
        
    contents = await file.read()
    if len(contents) > settings.MAX_CSV_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File size exceeds maximum upload limit of 10MB.")

    try:
        df = pd.read_csv(io.BytesIO(contents))
        
        required_cols = ['type', 'amount', 'oldbalanceOrg', 'newbalanceOrig', 'oldbalanceDest', 'newbalanceDest']
        missing_cols = [c for c in required_cols if c not in df.columns]
        if missing_cols:
            raise HTTPException(
                status_code=422,
                detail=f"Missing required columns in CSV: {', '.join(missing_cols)}"
            )

        results_list = []
        fraud_count = 0
        legit_count = 0

        for index, row in df.iterrows():
            row_dict = {
                'step': int(row.get('step', 1)),
                'type': str(row['type']),
                'amount': float(row['amount']),
                'nameOrig': str(row.get('nameOrig', f'C_ORIG_{index}')),
                'oldbalanceOrg': float(row['oldbalanceOrg']),
                'newbalanceOrig': float(row['newbalanceOrig']),
                'nameDest': str(row.get('nameDest', f'M_DEST_{index}')),
                'oldbalanceDest': float(row['oldbalanceDest']),
                'newbalanceDest': float(row['newbalanceDest'])
            }
            
            res = ml_service.predict(row_dict)
            tx_id = f"CSV-{uuid.uuid4().hex[:8].upper()}"

            if res["prediction"] == "FRAUD":
                fraud_count += 1
            else:
                legit_count += 1

            # Persist batch record
            db_record = TransactionRecord(
                transaction_id=tx_id,
                timestamp=datetime.utcnow(),
                step=row_dict['step'],
                type=row_dict['type'],
                amount=row_dict['amount'],
                name_orig=row_dict['nameOrig'],
                oldbalance_org=row_dict['oldbalanceOrg'],
                newbalance_orig=row_dict['newbalanceOrig'],
                name_dest=row_dict['nameDest'],
                oldbalance_dest=row_dict['oldbalanceDest'],
                newbalance_dest=row_dict['newbalanceDest'],
                prediction=res["prediction"],
                fraud_probability=res["fraud_probability"],
                risk_level=res["risk_level"],
                risk_factors=json.dumps(res["risk_factors"])
            )
            db.add(db_record)

            results_list.append(BatchPredictionItem(
                transaction_id=tx_id,
                amount=row_dict['amount'],
                type=row_dict['type'],
                prediction=res["prediction"],
                fraud_probability=res["fraud_probability"],
                risk_level=res["risk_level"],
                risk_factors=res["risk_factors"]
            ))

        db.commit()

        total = len(results_list)
        fraud_pct = round((fraud_count / total * 100), 2) if total > 0 else 0.0

        return BatchPredictionResponse(
            total_processed=total,
            fraud_detected=fraud_count,
            legitimate=legit_count,
            fraud_percentage=fraud_pct,
            results=results_list
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Batch processing error: {str(e)}")
