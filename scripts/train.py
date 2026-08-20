import os
import sys

# Ensure root directory is on python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import json
import joblib
import datetime
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, ExtraTreesClassifier
from sklearn.tree import DecisionTreeClassifier

try:
    from xgboost import XGBClassifier
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False

from sklearn.metrics import (
    precision_score, recall_score, f1_score,
    roc_auc_score, precision_recall_curve, auc,
    confusion_matrix
)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "processed")
RAW_DATA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "raw", "paysim.csv")
MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")
REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports", "figures")

def generate_eda_figures():
    """Generate and save publication-quality EDA charts in reports/figures/"""
    os.makedirs(REPORTS_DIR, exist_ok=True)
    if not os.path.exists(RAW_DATA_PATH):
        print("Raw dataset not found for EDA figures.", flush=True)
        return

    print("Generating EDA figures...", flush=True)
    df = pd.read_csv(RAW_DATA_PATH)
    sns.set_theme(style="darkgrid")
    plt.rcParams.update({'font.sans-serif': 'Inter, Roboto, Arial', 'font.size': 11})

    # 1. Class Distribution
    plt.figure(figsize=(7, 5))
    ax = sns.countplot(x='isFraud', data=df, hue='isFraud', palette=['#1e293b', '#ef4444'], legend=False)
    plt.title('Transaction Class Distribution (Fraud vs Legitimate)', fontsize=13, fontweight='bold', pad=12)
    plt.xlabel('Transaction Status (0 = Legit, 1 = Fraud)', labelpad=10)
    plt.ylabel('Count', labelpad=10)
    plt.xticks([0, 1], ['Legitimate', 'Fraud'])
    for p in ax.patches:
        ax.annotate(f'{int(p.get_height()):,}', (p.get_x() + p.get_width() / 2., p.get_height()),
                    ha='center', va='center', xytext=(0, 8), textcoords='offset points', fontweight='bold')
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, 'fraud_vs_legit_distribution.png'), dpi=300)
    plt.close()

    # 2. Transaction Amount Distribution by Class
    plt.figure(figsize=(8, 5))
    sns.boxplot(x='isFraud', y='amount', data=df, hue='isFraud', palette=['#3b82f6', '#f43f5e'], legend=False)
    plt.yscale('log')
    plt.title('Log Transaction Amount Distribution by Class', fontsize=13, fontweight='bold', pad=12)
    plt.xlabel('Transaction Class', labelpad=10)
    plt.ylabel('Amount (Log Scale)', labelpad=10)
    plt.xticks([0, 1], ['Legitimate', 'Fraud'])
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, 'transaction_amount_distribution.png'), dpi=300)
    plt.close()

    # 3. Fraud Rate by Transaction Type
    plt.figure(figsize=(8, 5))
    type_fraud = df.groupby('type')['isFraud'].agg(['count', 'sum']).reset_index()
    type_fraud['fraud_rate'] = (type_fraud['sum'] / type_fraud['count']) * 100
    ax = sns.barplot(x='type', y='fraud_rate', data=type_fraud, hue='type', palette='magma', legend=False)
    plt.title('Fraud Percentage by Transaction Type', fontsize=13, fontweight='bold', pad=12)
    plt.xlabel('Payment Method / Transaction Type', labelpad=10)
    plt.ylabel('Fraud Rate (%)', labelpad=10)
    for p in ax.patches:
        ax.annotate(f'{p.get_height():.2f}%', (p.get_x() + p.get_width() / 2., p.get_height()),
                    ha='center', va='center', xytext=(0, 6), textcoords='offset points', fontweight='bold')
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, 'fraud_by_transaction_type.png'), dpi=300)
    plt.close()

    # 4. Fraud Activity by Hour of Day
    df['hour'] = df['step'] % 24
    hour_fraud = df.groupby('hour')['isFraud'].mean() * 100
    plt.figure(figsize=(9, 5))
    plt.plot(hour_fraud.index, hour_fraud.values, marker='o', color='#dc2626', linewidth=2.5)
    plt.title('Fraud Probability by Hour of Day (0 - 23)', fontsize=13, fontweight='bold', pad=12)
    plt.xlabel('Hour of Day', labelpad=10)
    plt.ylabel('Fraud Rate (%)', labelpad=10)
    plt.xticks(range(0, 24, 2))
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, 'fraud_by_hour.png'), dpi=300)
    plt.close()

    # 5. Correlation Heatmap
    plt.figure(figsize=(10, 8))
    numeric_cols = ['step', 'amount', 'oldbalanceOrg', 'newbalanceOrig', 'oldbalanceDest', 'newbalanceDest', 'isFraud']
    corr = df[numeric_cols].corr()
    sns.heatmap(corr, annot=True, fmt='.2f', cmap='coolwarm', vmin=-1, vmax=1, linewidths=0.5)
    plt.title('Transaction Feature Correlation Heatmap', fontsize=13, fontweight='bold', pad=12)
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, 'correlation_heatmap.png'), dpi=300)
    plt.close()
    print(f"Generated 5 EDA plots in: {REPORTS_DIR}", flush=True)

def perform_threshold_analysis(model, X_test, y_test):
    """Evaluate model metrics across candidate classification thresholds"""
    if hasattr(model, "predict_proba"):
        y_proba = model.predict_proba(X_test)[:, 1]
    else:
        y_proba = model.predict(X_test).astype(float)

    thresholds = [0.20, 0.30, 0.40, 0.50, 0.60, 0.70, 0.80]
    analysis = []

    for t in thresholds:
        y_pred = (y_proba >= t).astype(int)
        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        cm = confusion_matrix(y_test, y_pred)
        fn = int(cm[1][0])
        fp = int(cm[0][1])

        analysis.append({
            "threshold": t,
            "precision": float(round(prec, 4)),
            "recall": float(round(rec, 4)),
            "f1_score": float(round(f1, 4)),
            "false_negatives": fn,
            "false_positives": fp
        })
    return analysis

def train_and_evaluate_models():
    os.makedirs(MODELS_DIR, exist_ok=True)
    generate_eda_figures()

    # Load processed data
    data_path = os.path.join(DATA_DIR, "processed_data.npz")
    if not os.path.exists(data_path):
        from preprocess import run_preprocessing_pipeline
        run_preprocessing_pipeline()

    data = np.load(data_path, allow_pickle=True)
    X_train, y_train = data['X_train'], data['y_train']
    X_test, y_test = data['X_test'], data['y_test']
    feature_columns = list(data['feature_columns'])

    # Class imbalance scale factor
    neg_count = np.sum(y_train == 0)
    pos_count = np.sum(y_train == 1)
    scale_pos_weight = neg_count / max(pos_count, 1)

    print(f"\nTraining dataset: {X_train.shape[0]:,} samples. Imbalance ratio: 1:{scale_pos_weight:.1f}", flush=True)

    models = {
        'Logistic Regression': LogisticRegression(class_weight='balanced', max_iter=500, random_state=42),
        'Decision Tree': DecisionTreeClassifier(class_weight='balanced', max_depth=8, random_state=42),
        'Extra Trees': ExtraTreesClassifier(n_estimators=50, class_weight='balanced', max_depth=10, random_state=42, n_jobs=2),
        'Random Forest': RandomForestClassifier(n_estimators=50, class_weight='balanced', max_depth=10, random_state=42, n_jobs=2)
    }

    if HAS_XGBOOST:
        models['XGBoost'] = XGBClassifier(scale_pos_weight=scale_pos_weight, max_depth=5, n_estimators=50, learning_rate=0.1, random_state=42, eval_metric='logloss', n_jobs=2)

    results = {}
    fitted_models = {}

    for name, model in models.items():
        print(f"Training {name}...", flush=True)
        model.fit(X_train, y_train)
        
        y_pred = model.predict(X_test)
        if hasattr(model, "predict_proba"):
            y_proba = model.predict_proba(X_test)[:, 1]
        else:
            y_proba = y_pred.astype(float)

        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        roc = roc_auc_score(y_test, y_proba)
        
        precision_curve, recall_curve, _ = precision_recall_curve(y_test, y_proba)
        pr_auc = auc(recall_curve, precision_curve)
        cm = confusion_matrix(y_test, y_pred)

        results[name] = {
            'Precision': float(prec),
            'Recall': float(rec),
            'F1-Score': float(f1),
            'ROC-AUC': float(roc),
            'PR-AUC': float(pr_auc),
            'ConfusionMatrix': cm.tolist()
        }
        fitted_models[name] = model

        print(f"  [{name}] Precision: {prec:.4f} | Recall: {rec:.4f} | F1: {f1:.4f} | ROC-AUC: {roc:.4f} | PR-AUC: {pr_auc:.4f}", flush=True)

    # Select best model prioritizing balanced F1-Score & Fraud Recall
    best_model_name = max(results.keys(), key=lambda k: (results[k]['F1-Score'], results[k]['Recall']))
    best_model = fitted_models[best_model_name]
    best_metrics = results[best_model_name]

    print(f"\n==========================================", flush=True)
    print(f"SELECTED BEST MODEL: {best_model_name}", flush=True)
    print(f"Precision: {best_metrics['Precision']:.4f}", flush=True)
    print(f"Recall (Fraud Class): {best_metrics['Recall']:.4f}", flush=True)
    print(f"F1-Score: {best_metrics['F1-Score']:.4f}", flush=True)
    print(f"ROC-AUC: {best_metrics['ROC-AUC']:.4f}", flush=True)
    print(f"==========================================", flush=True)

    # Save best model artifact
    model_path = os.path.join(MODELS_DIR, "fraud_model.pkl")
    joblib.dump(best_model, model_path)
    print(f"Saved trained best model artifact to: {model_path}", flush=True)

    # Extract feature importances if available
    feature_importances = {}
    if hasattr(best_model, "feature_importances_"):
        importances = best_model.feature_importances_
        feature_importances = dict(zip(feature_columns, [float(x) for x in importances]))
    elif hasattr(best_model, "coef_"):
        importances = np.abs(best_model.coef_[0])
        feature_importances = dict(zip(feature_columns, [float(x) for x in importances]))

    # Perform Threshold Analysis on best model
    threshold_analysis = perform_threshold_analysis(best_model, X_test, y_test)

    # Save model metadata
    metadata = {
        "model_name": best_model_name,
        "model_version": "1.0.0",
        "training_date": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "training_samples": int(X_train.shape[0]),
        "test_samples": int(X_test.shape[0]),
        "metrics": best_metrics,
        "all_model_comparison": results,
        "feature_columns": feature_columns,
        "feature_importances": feature_importances,
        "threshold_analysis": threshold_analysis,
        "risk_thresholds": {
            "low": 0.30,
            "high": 0.70
        }
    }

    metadata_path = os.path.join(MODELS_DIR, "model_metadata.json")
    with open(metadata_path, "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"Saved model metadata to: {metadata_path}", flush=True)

    # Generate Feature Importance plot
    if feature_importances:
        plt.figure(figsize=(10, 6))
        sorted_feats = sorted(feature_importances.items(), key=lambda x: x[1], reverse=True)
        feat_df = pd.DataFrame(sorted_feats, columns=['Feature', 'Importance'])
        sns.barplot(x='Importance', y='Feature', data=feat_df, hue='Feature', palette='viridis', legend=False)
        plt.title(f'Top Fraud Predictive Features ({best_model_name})', fontsize=13, fontweight='bold', pad=12)
        plt.tight_layout()
        plt.savefig(os.path.join(REPORTS_DIR, 'feature_importance.png'), dpi=300)
        plt.close()

    # Generate Model Comparison Chart
    comp_df = pd.DataFrame(results).T.reset_index().rename(columns={'index': 'Model'})
    plt.figure(figsize=(10, 5))
    comp_melted = pd.melt(comp_df, id_vars=['Model'], value_vars=['Precision', 'Recall', 'F1-Score', 'ROC-AUC', 'PR-AUC'])
    sns.barplot(x='Model', y='value', hue='variable', data=comp_melted, palette='tab10')
    plt.title('ML Model Performance Metrics Comparison', fontsize=13, fontweight='bold', pad=12)
    plt.ylabel('Score (0.0 to 1.0)', labelpad=10)
    plt.legend(title='Metric', bbox_to_anchor=(1.02, 1), loc='upper left')
    plt.tight_layout()
    plt.savefig(os.path.join(REPORTS_DIR, 'model_comparison.png'), dpi=300)
    plt.close()

    print("All training & evaluation artifacts successfully generated!", flush=True)
    return metadata

if __name__ == "__main__":
    train_and_evaluate_models()
