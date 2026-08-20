import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler

class FraudPreprocessor:
    def __init__(self):
        self.scaler = StandardScaler()
        self.feature_columns = None
        self.categorical_cols = ['type']

    def engineer_features(self, df: pd.DataFrame) -> pd.DataFrame:
        df = df.copy()
        
        # Time features
        df['hour_of_day'] = df['step'] % 24
        
        # Balance delta features
        df['balance_diff_orig'] = df['oldbalanceOrg'] - df['newbalanceOrig'] - df['amount']
        df['balance_diff_dest'] = df['newbalanceDest'] - df['oldbalanceDest'] - df['amount']
        df['amount_to_oldbalance_orig'] = df['amount'] / (df['oldbalanceOrg'] + 1.0)
        
        # Recipient indicator (Merchant 'M' vs Customer 'C')
        if 'nameDest' in df.columns:
            df['is_merchant_dest'] = df['nameDest'].astype(str).str.startswith('M').astype(int)
        else:
            df['is_merchant_dest'] = 0
            
        # One-Hot Encoding for transaction type
        types = ['CASH_IN', 'CASH_OUT', 'DEBIT', 'PAYMENT', 'TRANSFER']
        for t in types:
            df[f'type_{t}'] = (df['type'] == t).astype(int)
            
        return df

    def get_feature_matrix(self, df: pd.DataFrame, is_train: bool = False) -> np.ndarray:
        df_feat = self.engineer_features(df)
        
        feature_names = [
            'step', 'amount', 'oldbalanceOrg', 'newbalanceOrig',
            'oldbalanceDest', 'newbalanceDest', 'hour_of_day',
            'balance_diff_orig', 'balance_diff_dest', 'amount_to_oldbalance_orig',
            'is_merchant_dest', 'type_CASH_IN', 'type_CASH_OUT',
            'type_DEBIT', 'type_PAYMENT', 'type_TRANSFER'
        ]
        
        X = df_feat[feature_names].values
        
        if is_train:
            self.feature_columns = feature_names
            X_scaled = self.scaler.fit_transform(X)
        else:
            X_scaled = self.scaler.transform(X)
            
        return X_scaled
