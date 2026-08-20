import os
import sys

# Ensure root directory is on python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from backend.app.ml.preprocessor import FraudPreprocessor

RAW_DATA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "raw", "paysim.csv")
PROCESSED_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "processed")
MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")

def run_preprocessing_pipeline(raw_path=RAW_DATA_PATH, output_dir=PROCESSED_DIR):
    os.makedirs(output_dir, exist_ok=True)
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    print(f"Loading raw transaction dataset from: {raw_path}")
    df = pd.read_csv(raw_path)
    
    print("Dataset dimensions:", df.shape)
    print(f"Class Distribution: {df['isFraud'].value_counts().to_dict()}")
    
    # Train / Test split without data leakage
    train_df, test_df = train_test_split(
        df, test_size=0.2, random_state=42, stratify=df['isFraud']
    )
    
    preprocessor = FraudPreprocessor()
    
    print("Fitting preprocessor on training data...")
    X_train = preprocessor.get_feature_matrix(train_df, is_train=True)
    y_train = train_df['isFraud'].values
    
    X_test = preprocessor.get_feature_matrix(test_df, is_train=False)
    y_test = test_df['isFraud'].values
    
    # Save preprocessor artifact
    preprocessor_path = os.path.join(MODELS_DIR, "preprocessor.pkl")
    joblib.dump(preprocessor, preprocessor_path)
    print(f"Saved preprocessor artifact to: {preprocessor_path}")
    
    # Save processed arrays for reproducible training
    np.savez_compressed(
        os.path.join(output_dir, "processed_data.npz"),
        X_train=X_train, y_train=y_train,
        X_test=X_test, y_test=y_test,
        feature_columns=preprocessor.feature_columns
    )
    
    print(f"Saved processed dataset arrays to: {os.path.join(output_dir, 'processed_data.npz')}")
    print(f"Train samples: {X_train.shape[0]:,}, Test samples: {X_test.shape[0]:,}")
    return preprocessor, X_train, y_train, X_test, y_test

if __name__ == "__main__":
    run_preprocessing_pipeline()
