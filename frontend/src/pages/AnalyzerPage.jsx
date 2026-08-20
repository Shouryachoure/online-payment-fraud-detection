import React, { useState } from 'react';
import { Send, Zap, AlertTriangle, ShieldCheck, Info, CheckCircle2, RefreshCw } from 'lucide-react';
import { predictTransaction } from '../services/api';
import { formatINR } from '../utils/formatters';

export default function AnalyzerPage() {
  const [formData, setFormData] = useState({
    step: 1,
    type: 'TRANSFER',
    amount: 250000.0,
    nameOrig: 'C123456789',
    oldbalanceOrg: 250000.0,
    newbalanceOrig: 0.0,
    nameDest: 'C987654321',
    oldbalanceDest: 0.0,
    newbalanceDest: 0.0
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handlePresetSelect = (presetType) => {
    if (presetType === 'fraud_drain') {
      setFormData({
        step: 3,
        type: 'TRANSFER',
        amount: 500000.0,
        nameOrig: 'C887766554',
        oldbalanceOrg: 500000.0,
        newbalanceOrig: 0.0,
        nameDest: 'C112233445',
        oldbalanceDest: 0.0,
        newbalanceDest: 0.0
      });
    } else if (presetType === 'legit_payment') {
      setFormData({
        step: 14,
        type: 'PAYMENT',
        amount: 2499.0,
        nameOrig: 'C998877665',
        oldbalanceOrg: 45000.0,
        newbalanceOrig: 42501.0,
        nameDest: 'M554433221',
        oldbalanceDest: 0.0,
        newbalanceDest: 0.0
      });
    } else if (presetType === 'suspicious_cashout') {
      setFormData({
        step: 2,
        type: 'CASH_OUT',
        amount: 180000.0,
        nameOrig: 'C334455667',
        oldbalanceOrg: 180000.0,
        newbalanceOrig: 0.0,
        nameDest: 'C778899001',
        oldbalanceDest: 12000.0,
        newbalanceDest: 192000.0
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await predictTransaction(formData);
      setResult(res);
    } catch (err) {
      setError(err.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>
          Real-Time Transaction Risk Analyzer
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
          Submit digital payment parameters for instant Machine Learning risk classification & Explainable AI analysis
        </p>
      </div>

      {/* Preset Scenario Quick-Load Buttons */}
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Zap size={16} color="#f59e0b" /> Quick Test Presets:
        </span>
        <button
          type="button"
          onClick={() => handlePresetSelect('fraud_drain')}
          style={{ padding: '6px 12px', fontSize: '0.8rem', backgroundColor: '#7f1d1d', border: '1px solid #ef4444', borderRadius: '6px', color: '#fca5a5', cursor: 'pointer', fontWeight: 600 }}
        >
          🚨 Fraud Account Drain (₹5,00,000 Transfer)
        </button>
        <button
          type="button"
          onClick={() => handlePresetSelect('suspicious_cashout')}
          style={{ padding: '6px 12px', fontSize: '0.8rem', backgroundColor: '#78350f', border: '1px solid #f59e0b', borderRadius: '6px', color: '#fde68a', cursor: 'pointer', fontWeight: 600 }}
        >
          ⚠️ Nocturnal Cash Out (₹1,80,000)
        </button>
        <button
          type="button"
          onClick={() => handlePresetSelect('legit_payment')}
          style={{ padding: '6px 12px', fontSize: '0.8rem', backgroundColor: '#064e3b', border: '1px solid #10b981', borderRadius: '6px', color: '#a7f3d0', cursor: 'pointer', fontWeight: 600 }}
        >
          ✅ Normal Merchant Payment (₹2,499)
        </button>
      </div>

      {/* Grid Split Form & Results */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* Form Container */}
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '4px' }}>
            Transaction Input Parameters
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                PAYMENT TYPE
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', fontSize: '0.875rem' }}
              >
                <option value="TRANSFER">TRANSFER (High Risk)</option>
                <option value="CASH_OUT">CASH_OUT (High Risk)</option>
                <option value="PAYMENT">PAYMENT (Low Risk)</option>
                <option value="CASH_IN">CASH_IN (Low Risk)</option>
                <option value="DEBIT">DEBIT (Low Risk)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                STEP / HOUR (0 - 23)
              </label>
              <input
                type="number"
                name="step"
                value={formData.step}
                onChange={handleInputChange}
                min="0"
                max="744"
                style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', fontSize: '0.875rem' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
              TRANSACTION AMOUNT (PRESENTATION ₹)
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              step="0.01"
              min="0.01"
              style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#38bdf8', fontSize: '1rem', fontWeight: 700 }}
            />
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
              Formatted: {formatINR(formData.amount)}
            </div>
          </div>

          {/* Origin Account */}
          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#38bdf8' }}>Origin Customer Account</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Old Balance (₹)</label>
                <input
                  type="number"
                  name="oldbalanceOrg"
                  value={formData.oldbalanceOrg}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#f8fafc', fontSize: '0.85rem' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>New Balance (₹)</label>
                <input
                  type="number"
                  name="newbalanceOrig"
                  value={formData.newbalanceOrig}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#f8fafc', fontSize: '0.85rem' }}
                />
              </div>
            </div>
          </div>

          {/* Destination Account */}
          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#a855f7' }}>Destination Recipient Account</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Old Balance (₹)</label>
                <input
                  type="number"
                  name="oldbalanceDest"
                  value={formData.oldbalanceDest}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#f8fafc', fontSize: '0.85rem' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>New Balance (₹)</label>
                <input
                  type="number"
                  name="newbalanceDest"
                  value={formData.newbalanceDest}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#f8fafc', fontSize: '0.85rem' }}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ marginTop: '8px', padding: '12px', fontSize: '0.95rem', justifyContent: 'center' }}
          >
            {loading ? <RefreshCw className="spin-animation" size={18} /> : <Send size={18} />} Run Risk Prediction
          </button>
        </form>

        {/* Prediction Results Panel */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9' }}>
            Risk Classification Result
          </h3>

          {error && (
            <div style={{ padding: '14px', backgroundColor: '#7f1d1d', borderRadius: '8px', color: '#fca5a5', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} /> {error}
            </div>
          )}

          {result ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Verdict Header */}
              <div
                style={{
                  padding: '20px',
                  borderRadius: '12px',
                  backgroundColor: result.prediction === 'FRAUD' ? '#450a0a' : '#064e3b',
                  border: `2px solid ${result.prediction === 'FRAUD' ? '#ef4444' : '#10b981'}`,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: result.prediction === 'FRAUD' ? '#fca5a5' : '#a7f3d0', letterSpacing: '0.05em' }}>
                  PREDICTED CLASS
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: result.prediction === 'FRAUD' ? '#ef4444' : '#34d399', margin: '4px 0' }}>
                  {result.prediction}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#f8fafc', fontWeight: 600 }}>
                  Fraud Probability: {result.fraud_probability_pct}
                </div>

                <div style={{ marginTop: '12px', display: 'inline-block' }}>
                  <span className={`risk-badge ${result.risk_level === 'HIGH' ? 'risk-high' : result.risk_level === 'MEDIUM' ? 'risk-medium' : 'risk-low'}`}>
                    {result.risk_level} RISK SCORE
                  </span>
                </div>
              </div>

              {/* Amount Summary */}
              <div style={{ backgroundColor: '#0f172a', padding: '12px 16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Evaluated Amount:</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#38bdf8' }}>{formatINR(result.input_details?.amount || formData.amount)}</span>
              </div>

              {/* XAI Factors List */}
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px' }}>
                  Explainable AI (XAI) Risk Factors
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {result.risk_factors.map((factor, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '10px 12px',
                        backgroundColor: '#1e293b',
                        borderLeft: '3px solid #3b82f6',
                        borderRadius: '6px',
                        fontSize: '0.825rem',
                        color: '#e2e8f0',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <AlertTriangle size={14} color="#f59e0b" /> {factor}
                    </div>
                  ))}
                </div>
              </div>

              {/* Academic Disclaimer */}
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', borderTop: '1px solid #1e293b', paddingTop: '10px' }}>
                Disclaimer: This prediction is an automated machine-learning risk signal designed for compliance analysis and should be evaluated alongside human review.
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              Select a preset or fill the form parameters on the left and click "Run Risk Prediction" to see results.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
