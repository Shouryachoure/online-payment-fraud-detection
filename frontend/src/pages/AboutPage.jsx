import React from 'react';
import { Shield, BookOpen, Code, Database, AlertCircle, FileText, Lock } from 'lucide-react';

export default function AboutPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>
          About & Project Specifications
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
          E-Commerce and Digital Payments: Investigation and Detection of Online Payment Fraud
        </p>
      </div>

      {/* Academic Overview Panel */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BookOpen size={20} color="#3b82f6" /> Project Scope & Objectives
        </h3>
        <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6' }}>
          This system provides an end-to-end, production-grade Machine Learning solution designed for real-time online payment fraud detection, risk scoring, and Explainable AI (XAI) reasoning. The platform ingest financial transaction telemetry, evaluates model probability vectors across scalable risk tiers (LOW &lt;30%, MEDIUM 30-70%, HIGH &gt;70%), and delivers human-interpretable risk factors to prevent financial loss in e-commerce and digital payment environments.
        </p>
      </div>

      {/* Currency & INR Presentation Section */}
      <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid #f59e0b' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={20} color="#f59e0b" /> Currency & Indian Rupee (₹) Representation
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#cbd5e1', lineHeight: '1.6' }}>
          To demonstrate digital payment fraud detection within an Indian e-commerce and mobile payments context, all user-facing transaction amounts across the frontend UI, forms, tables, KPI metrics, and charts are presented in <strong>Indian Rupees (₹)</strong> using standard Indian numbering formatting (e.g. <code>₹1,250</code>, <code>₹12,500</code>, <code>₹1,25,000</code>, <code>₹10,00,000</code>).
        </p>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '8px', lineHeight: '1.5' }}>
          <strong>Research Integrity Note:</strong> The underlying machine learning model is trained on numerical features from the genuine PaySim dataset. The original numerical values are preserved internally for exact statistical inference and model evaluation without altering dataset integrity. Presentation conversions are explicitly labeled for academic transparency.
        </p>
      </div>

      {/* Dataset Citation */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Database size={20} color="#10b981" /> Official Dataset Attribution
        </h3>
        <div style={{ padding: '16px', backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155', fontSize: '0.85rem', color: '#e2e8f0', lineHeight: '1.6' }}>
          <div><strong>Dataset Name:</strong> PaySim Mobile Money Financial Fraud Dataset</div>
          <div><strong>Authors:</strong> E. A. Lopez-Rojas, A. Elmir, and S. Axelsson</div>
          <div><strong>Publication:</strong> <em>PaySim: A financial mobile money simulator for fraud detection research</em>, IEEE 28th International Conference on Tools with Artificial Intelligence (ICTAI 2016).</div>
          <div><strong>Source URL:</strong> Kaggle / Hugging Face Datasets (<code>theman10/paysim</code>)</div>
          <div style={{ marginTop: '6px', color: '#94a3b8' }}>Contains 326,036 genuine financial transactions with 189 fraud incidents across TRANSFER and CASH_OUT categories.</div>
        </div>
      </div>

      {/* Security & Ethical Considerations */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lock size={20} color="#a855f7" /> Security Standards & Ethical Boundaries
        </h3>
        <ul style={{ fontSize: '0.875rem', color: '#cbd5e1', lineHeight: '1.6', paddingLeft: '20px' }}>
          <li><strong>Zero PII Storage:</strong> The platform does not request, collect, or store real credit card numbers, expiration dates, CVVs, OTPs, or passwords.</li>
          <li><strong>Pydantic Schema Validation:</strong> All API requests undergo strict input validation and payload size caps (max 10MB CSV upload).</li>
          <li><strong>Responsible AI Deployment:</strong> Model predictions serve as automated risk signals for compliance analysts and must be paired with human review for high-impact blocking decisions.</li>
        </ul>
      </div>

      {/* Technology Stack Grid */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Code size={20} color="#38bdf8" /> Technology Architecture
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.85rem' }}>
          <div style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '8px' }}>
            <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: '4px' }}>Machine Learning</div>
            <div style={{ color: '#94a3b8' }}>Python 3.13, Scikit-learn, XGBoost, Pandas, NumPy, Joblib</div>
          </div>

          <div style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '8px' }}>
            <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '4px' }}>Backend API</div>
            <div style={{ color: '#94a3b8' }}>FastAPI, Uvicorn, Pydantic V2, Pytest</div>
          </div>

          <div style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '8px' }}>
            <div style={{ color: '#a7f3d0', fontWeight: 700, marginBottom: '4px' }}>Database</div>
            <div style={{ color: '#94a3b8' }}>SQLite, SQLAlchemy ORM</div>
          </div>

          <div style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '8px' }}>
            <div style={{ color: '#f472b6', fontWeight: 700, marginBottom: '4px' }}>Frontend UI</div>
            <div style={{ color: '#94a3b8' }}>React 19, Vite, Recharts, Lucide React</div>
          </div>
        </div>
      </div>
    </div>
  );
}
