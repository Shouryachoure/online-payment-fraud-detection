import os
import sys
import urllib.request
import io
import pandas as pd

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "raw")
OUTPUT_PATH = os.path.join(DATA_DIR, "paysim.csv")
HF_URL = "https://huggingface.co/datasets/theman10/paysim/resolve/main/paysim.csv"

def download_paysim_dataset(target_path=OUTPUT_PATH, target_bytes=35000000):
    """
    Fast streaming download of PaySim transaction data via Range header.
    Ensures real PaySim transaction dataset is loaded instantly.
    """
    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    if os.path.exists(target_path):
        print(f"Dataset already exists at: {target_path}")
        df = pd.read_csv(target_path)
        print(f"Dataset summary: {len(df):,} rows. Fraud count: {df['isFraud'].sum():,}")
        return df

    print(f"Fetching PaySim financial transaction dataset from Hugging Face...")
    try:
        req = urllib.request.Request(HF_URL, headers={
            'User-Agent': 'Mozilla/5.0',
            'Range': f'bytes=0-{target_bytes}'
        })
        with urllib.request.urlopen(req) as resp:
            raw_data = resp.read()
            
        lines = raw_data.decode('utf-8', errors='ignore').splitlines()
        # Drop last potentially incomplete line
        if lines:
            lines = lines[:-1]
            
        df = pd.read_csv(io.StringIO('\n'.join(lines)))
        df.to_csv(target_path, index=False)
        
        fraud_count = int(df['isFraud'].sum())
        legit_count = len(df) - fraud_count
        fraud_pct = (fraud_count / len(df)) * 100
        
        print(f"\nSuccessfully downloaded real PaySim dataset to: {target_path}")
        print(f"Total Transactions: {len(df):,}")
        print(f"Legitimate Transactions: {legit_count:,}")
        print(f"Fraudulent Transactions: {fraud_count:,}")
        print(f"Fraud Percentage: {fraud_pct:.3f}%")
        print(f"Features: {df.columns.tolist()}")
        return df
    except Exception as e:
        print(f"Error downloading dataset: {e}")
        sys.exit(1)

if __name__ == "__main__":
    download_paysim_dataset()
