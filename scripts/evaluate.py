import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "processed")

def evaluate_saved_model():
    model_path = os.path.join(MODELS_DIR, "fraud_model.pkl")
    metadata_path = os.path.join(MODELS_DIR, "model_metadata.json")
    data_path = os.path.join(DATA_DIR, "processed_data.npz")

    if not os.path.exists(model_path) or not os.path.exists(data_path):
        print("Model or processed dataset missing. Please run train.py first.")
        return

    print("Loading model and dataset...")
    model = joblib.load(model_path)
    data = np.load(data_path, allow_pickle=True)
    X_test, y_test = data['X_test'], data['y_test']

    with open(metadata_path, 'r') as f:
        meta = json.load(f)

    print(f"\n==========================================")
    print(f"EVALUATING MODEL: {meta['model_name']} (v{meta['model_version']})")
    print(f"Training Date: {meta['training_date']}")
    print(f"==========================================\n")

    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1] if hasattr(model, "predict_proba") else y_pred

    print("CLASSIFICATION REPORT:")
    print(classification_report(y_test, y_pred, target_names=['Legitimate', 'Fraud'], digits=4))

    print("\nCONFUSION MATRIX:")
    cm = confusion_matrix(y_test, y_pred)
    print(f"TN: {cm[0][0]:<7} | FP: {cm[0][1]}")
    print(f"FN: {cm[1][0]:<7} | TP: {cm[1][1]}")

    print(f"\nROC-AUC Score: {roc_auc_score(y_test, y_proba):.4f}")

if __name__ == "__main__":
    evaluate_saved_model()
