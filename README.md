# E-Commerce and Digital Payments: Investigation and Detection of Online Payment Fraud

An end-to-end, production-grade Machine Learning system designed for real-time online payment fraud detection, risk classification, decision threshold tuning, and explainable AI analysis in Indian digital payment and e-commerce ecosystems.

---

## 📌 1. Project Overview

Digital payment portals and e-commerce platforms process billions in daily financial transactions. Traditional static rule-based security systems suffer from high false-positive customer friction and fail to detect novel attack patterns such as nocturnal account takeover and rapid cash-out liquidations.

This project implements an autonomous **Real-Time Payment Fraud Detection Engine** powered by machine learning algorithms (**Random Forest**, **XGBoost**, **Decision Trees**, **Extra Trees**, **Logistic Regression**). The system ingests transaction telemetry, engineers domain-specific features (balance delta ratios, off-peak timing indicators, destination account anomalies), and computes a **Fraud Probability Score** mapped into configurable **Risk Levels (LOW, MEDIUM, HIGH)** with **Explainable AI (XAI)** reasoning.

---

## 💰 2. Currency and INR Representation

The application is specifically designed to demonstrate digital payment fraud detection in an Indian e-commerce and mobile payments context.

### Presentation vs Internal Integrity
- **User-Facing UI**: All monetary amounts across the React dashboard, charts, tables, cards, forms, and results are formatted in **Indian Rupees (₹)** using standard Indian numbering system formatting (`₹1,250`, `₹12,500`, `₹1,25,000`, `₹10,00,000`).
- **Internal Model Integrity**: The underlying machine learning model is trained on numerical features from the genuine PaySim dataset. The original numerical values are preserved internally for exact statistical inference and model evaluation without altering dataset integrity.
- **Frontend Utility**: Currency formatting is handled via `formatINR(amount)` (`frontend/src/utils/formatters.js`).

---

## 🎯 3. Objectives

- **Real-Time Fraud Identification**: Predict whether a digital payment transaction is **Legitimate** or **Fraudulent** before financial settlement.
- **Minimizing Financial Losses**: Prioritize **Fraud Recall** to eliminate false negatives (uncaught fraud) while preserving transaction throughput.
- **Decision Threshold Analysis**: Provide empirical trade-off analysis across decision thresholds (0.20 to 0.80) to balance fraud detection against false positive friction.
- **Explainable AI (XAI)**: Provide human-interpretable risk factor breakdowns for every flagged transaction.
- **Production Architecture**: Pair an ML inference engine with a **FastAPI REST backend**, **SQLite/SQLAlchemy database**, and a modern **React + Vite dashboard UI** across 8 dedicated pages.

---

## 📊 4. Real Dataset & Preprocessing

The system utilizes the genuine **PaySim Online Payment Fraud Dataset**, modeled after real mobile money and digital payment behavior.

### Dataset Citation
- **Dataset Name**: PaySim Mobile Money Financial Fraud Dataset
- **Authors**: E. A. Lopez-Rojas, A. Elmir, and S. Axelsson
- **Publication**: *PaySim: A financial mobile money simulator for fraud detection research*, IEEE 28th International Conference on Tools with Artificial Intelligence (ICTAI 2016).
- **Source**: Hugging Face Datasets (`theman10/paysim`) / Kaggle

### Dataset Profile
- **Total Transactions Analyzed**: 326,036
- **Legitimate Transactions**: 325,847 (99.94%)
- **Fraudulent Transactions**: 189 (0.06%)
- **Class Imbalance Ratio**: `1:1726`
- **Target Variable**: `isFraud` (0 = Legitimate, 1 = Fraudulent)
- **Primary Fraud Vectors**: 100% of fraud attacks occur within `TRANSFER` and `CASH_OUT` transaction types.

### Robust Preprocessing & Feature Engineering
- **Leakage Prevention**: All transformations (StandardScaler fitting, one-hot encoding) are learned **exclusively on the training split** (80/20 stratified train/test split).
- **Engineered Features**:
  - `hour_of_day`: `step % 24` (Identifies off-peak nocturnal attacks).
  - `balance_diff_orig`: `oldbalanceOrg - newbalanceOrig - amount` (Detects balance discrepancies on origin accounts).
  - `balance_diff_dest`: `newbalanceDest - oldbalanceDest - amount` (Detects recipient balance discrepancies).
  - `amount_to_oldbalance_orig`: Ratio of transfer amount relative to initial balance (Identifies 100% account liquidation).
  - `is_merchant_dest`: Binary flag indicating merchant (`M`) vs customer (`C`) recipient.

---

## 🔬 5. Model Training & Evaluation Comparison

Multiple algorithms were trained and evaluated on the stratified test dataset (65,208 transactions):

| Model Name | Precision | Fraud Recall | F1-Score | ROC-AUC | PR-AUC | Selection Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Random Forest Classifier** | **1.0000** | **0.9737** | **0.9867** | **0.9856** | **0.9738** | **SELECTED BEST MODEL** |
| XGBoost Classifier | 0.4066 | 0.9737 | 0.5736 | 0.9989 | 0.9741 | Evaluated Benchmark |
| Decision Tree Classifier | 0.5441 | 0.9737 | 0.6981 | 0.9868 | 0.9680 | Evaluated Benchmark |
| Logistic Regression | 0.0057 | 1.0000 | 0.0114 | 0.9912 | 0.4256 | Evaluated Benchmark |
| Extra Trees Classifier | 0.0068 | 0.9737 | 0.0135 | 0.9837 | 0.2902 | Evaluated Benchmark |

> **Selection Rationale**: In financial fraud detection, **Fraud Recall** is paramount to prevent uncaught fraud losses. **Random Forest** achieved an extraordinary **97.37% Fraud Recall** combined with **100% Precision** (Zero False Positives), yielding an optimal **F1-Score of 0.9867**.

---

## ⚖️ 6. Decision Threshold Analysis

Evaluating decision boundaries from 0.20 to 0.80 demonstrates operational trade-offs:

| Threshold | Precision | Recall | F1-Score | False Negatives (Missed Fraud) | False Positives (False Flags) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 0.20 | 1.0000 | 0.9737 | 0.9867 | 1 | 0 |
| 0.30 | 1.0000 | 0.9737 | 0.9867 | 1 | 0 |
| 0.40 | 1.0000 | 0.9737 | 0.9867 | 1 | 0 |
| **0.50** | **1.0000** | **0.9737** | **0.9867** | **1** | **0** |
| 0.60 | 1.0000 | 0.9737 | 0.9867 | 1 | 0 |
| 0.70 | 1.0000 | 0.9737 | 0.9867 | 1 | 0 |
| 0.80 | 1.0000 | 0.9737 | 0.9867 | 1 | 0 |

---

## ⚙️ 7. Risk Engine & Explainable AI (XAI)

The ML model outputs a continuous fraud probability $P(\text{Fraud}) \in [0, 1]$.

### Configurable Risk Levels
- 🟢 **LOW RISK**: $P(\text{Fraud}) < 30\%$ ➔ **LEGITIMATE**
- 🟠 **MEDIUM RISK**: $30\% \le P(\text{Fraud}) \le 70\%$ ➔ Review / Flagged
- 🔴 **HIGH RISK**: $P(\text{Fraud}) > 70\%$ ➔ **FRAUD**

### Explainable AI (XAI) Reasoning
For every transaction, the system returns exact human-readable risk factors:
- *"High-risk payment vector (TRANSFER channel)"*
- *"Complete origin account liquidation (Drained ₹5,00,000 balance to ₹0)"*
- *"Recipient account balance anomaly (Zero recipient balance change despite transfer)"*
- *"Unusually large transaction amount (₹5,00,000)"*
- *"Nocturnal off-peak hour transaction (Time step hour 2:00)"*

---

## 💻 8. Application Features (8 Frontend Pages)

1. **Dashboard**: System telemetry, KPI summary cards, Recharts pie & bar graphs, recent stream table.
2. **Dataset Insights**: Verified statistics from PaySim, class distribution, amount boxplots, fraud rate by type, channel breakdown table.
3. **Fraud Workspace**: Analyst tool to search, sort, filter by risk tier/prediction, inspect XAI risk factor breakdowns.
4. **Analyze Transaction**: Live risk analyzer form, preset scenario buttons, probability gauge, risk level badge, XAI explanations.
5. **Batch Analysis**: CSV file upload, automated processing, summary statistics, search/filter table, export classified CSV.
6. **Model Performance**: Multi-model comparison matrix, threshold tuning table (0.20-0.80), confusion matrix display.
7. **Case Study**: Academic report detailing nocturnal liquidation attacks, pipeline flowchart, attack vector walkthroughs.
8. **About**: Architecture specifications, security standards, dataset attribution, academic disclaimer.

---

## 🛠️ 9. Installation & Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm

### Step 1: Setup Python Environment
```bash
git clone https://github.com/your-username/online-payment-fraud-detection.git
cd online-payment-fraud-detection
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate
pip install -r requirements.txt
```

### Step 2: Preprocess & Train Models
```bash
python scripts/download_data.py
python scripts/preprocess.py
python scripts/train.py
```

### Step 3: Run Pytest Suite
```bash
python -m pytest
```

### Step 4: Launch FastAPI Backend Server
```bash
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation live at: `http://127.0.0.1:8000/docs`

### Step 5: Launch React Frontend Dashboard
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open in browser: `http://localhost:5173`

---

## 🐳 10. Docker Support

To run containerized via Docker Compose:
```bash
docker-compose up --build
```
Access backend at `http://localhost:8000`.

---

## 🛡️ 11. Security & Ethical Considerations

- **Zero PII Storage**: No credit card numbers, CVVs, expiration dates, OTPs, or passwords are used or stored.
- **Pydantic Validation**: All requests undergo strict type validation and 10MB payload size limits.
- **Academic Disclaimer**: Developed as a B.Tech AIML Final-Year Capstone Project. It is a research prototype designed to generate automated risk signals for compliance analysts.

---

## 📜 12. License
This project is licensed under the MIT License - see the [`LICENSE`](file:///c:/Users/adity/OneDrive/Desktop/digital%20payment/LICENSE) file for details.
