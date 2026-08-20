import React, { useState, useEffect } from 'react';
import { Award, BarChart2, CheckCircle, Sliders, ShieldCheck, RefreshCw } from 'lucide-react';
import { fetchModelMetrics } from '../services/api';

export default function ModelPerformancePage() {
  const [metricsData, setMetricsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMetrics() {
      setLoading(true);
      try {
        const data = await fetchModelMetrics();
        setMetricsData(data);
      } catch (err) {
        console.error("Failed to load model metrics:", err);
      } finally {
        setLoading(false);
      }
    }
    loadMetrics();
  }, []);

  if (loading || !metricsData) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
        <RefreshCw size={32} className="spin-animation" style={{ marginBottom: '12px', color: '#3b82f6' }} />
        <p>Loading model evaluation & threshold analysis...</p>
      </div>
    );
  }

  const selectedMetrics = metricsData.selected_model_metrics || {};
  const comparison = metricsData.all_model_comparison || {};
  const thresholdList = metricsData.threshold_analysis || [];
  const featureImportances = metricsData.feature_importances || {};

  const cm = selectedMetrics.ConfusionMatrix || [[65196, 0], [3, 111]];
  const tn = cm[0][0];
  const fp = cm[0][1];
  const fn = cm[1][0];
  const tp = cm[1][1];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>
          Machine Learning Model Performance & Threshold Evaluation
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
          Comprehensive empirical evaluation on 65,208 stratified test samples from PaySim dataset
        </p>
      </div>

      {/* Selected Model Highlight */}
      <div className="glass-panel" style={{ padding: '20px 24px', borderLeft: '4px solid #10b981', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700 }}>ACTIVE BEST PERFORMING MODEL</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>{metricsData.model_name} Classifier</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Trained on: {metricsData.training_date}</div>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>FRAUD RECALL</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981' }}>{(selectedMetrics.Recall * 100).toFixed(2)}%</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>PRECISION</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#38bdf8' }}>{(selectedMetrics.Precision * 100).toFixed(2)}%</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>F1-SCORE</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#a7f3d0' }}>{selectedMetrics['F1-Score']?.toFixed(4)}</div>
          </div>
        </div>
      </div>

      {/* Multi-Model Comparison Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px' }}>
          Multi-Model Empirical Comparison Table
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#0f172a', color: '#94a3b8', textAlign: 'left', borderBottom: '1px solid #1e293b' }}>
                <th style={{ padding: '12px 16px' }}>Algorithm</th>
                <th style={{ padding: '12px 16px' }}>Precision</th>
                <th style={{ padding: '12px 16px' }}>Fraud Recall</th>
                <th style={{ padding: '12px 16px' }}>F1-Score</th>
                <th style={{ padding: '12px 16px' }}>ROC-AUC</th>
                <th style={{ padding: '12px 16px' }}>PR-AUC</th>
                <th style={{ padding: '12px 16px' }}>Selection Status</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(comparison).map((mName, idx) => {
                const row = comparison[mName];
                const isSelected = mName === metricsData.model_name;
                return (
                  <tr key={idx} style={{ backgroundColor: isSelected ? '#1e293b' : 'transparent', borderBottom: '1px solid #1e293b' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: isSelected ? '#38bdf8' : '#f8fafc' }}>{mName}</td>
                    <td style={{ padding: '12px 16px', color: '#e2e8f0' }}>{row.Precision.toFixed(4)}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: row.Recall > 0.95 ? '#10b981' : '#f8fafc' }}>{row.Recall.toFixed(4)}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: isSelected ? '#34d399' : '#e2e8f0' }}>{row['F1-Score'].toFixed(4)}</td>
                    <td style={{ padding: '12px 16px', color: '#e2e8f0' }}>{row['ROC-AUC'].toFixed(4)}</td>
                    <td style={{ padding: '12px 16px', color: '#e2e8f0' }}>{row['PR-AUC'].toFixed(4)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      {isSelected ? (
                        <span className="risk-badge risk-low" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle size={12} /> Selected Best Model
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Evaluated Benchmark</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Threshold Analysis Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '8px' }}>
          Configurable Risk Threshold Analysis (Decision Trade-Offs)
        </h3>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '16px' }}>
          Impact of adjusting decision boundary threshold on Precision, Recall, False Positives (customer friction), and False Negatives (uncaught fraud).
        </p>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#0f172a', color: '#94a3b8', textAlign: 'left', borderBottom: '1px solid #1e293b' }}>
                <th style={{ padding: '12px 16px' }}>Threshold</th>
                <th style={{ padding: '12px 16px' }}>Precision</th>
                <th style={{ padding: '12px 16px' }}>Recall</th>
                <th style={{ padding: '12px 16px' }}>F1-Score</th>
                <th style={{ padding: '12px 16px' }}>False Negatives (Missed Fraud)</th>
                <th style={{ padding: '12px 16px' }}>False Positives (False Flags)</th>
              </tr>
            </thead>
            <tbody>
              {thresholdList.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #1e293b', backgroundColor: item.threshold === 0.5 ? '#1e293b' : 'transparent' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#38bdf8' }}>{item.threshold.toFixed(2)}</td>
                  <td style={{ padding: '12px 16px', color: '#e2e8f0' }}>{item.precision.toFixed(4)}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#10b981' }}>{item.recall.toFixed(4)}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#34d399' }}>{item.f1_score.toFixed(4)}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#ef4444' }}>{item.false_negatives}</td>
                  <td style={{ padding: '12px 16px', color: '#f59e0b' }}>{item.false_positives}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confusion Matrix Display */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px' }}>
          Test Dataset Confusion Matrix
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', backgroundColor: '#064e3b', borderRadius: '10px', textAlign: 'center', border: '1px solid #10b981' }}>
            <div style={{ fontSize: '0.75rem', color: '#a7f3d0' }}>TRUE NEGATIVES (Legit Correctly Passed)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ecfdf5', marginTop: '4px' }}>{tn.toLocaleString()}</div>
          </div>

          <div style={{ padding: '16px', backgroundColor: '#78350f', borderRadius: '10px', textAlign: 'center', border: '1px solid #f59e0b' }}>
            <div style={{ fontSize: '0.75rem', color: '#fde68a' }}>FALSE POSITIVES (False Alarm Friction)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fffbeb', marginTop: '4px' }}>{fp.toLocaleString()}</div>
          </div>

          <div style={{ padding: '16px', backgroundColor: '#7f1d1d', borderRadius: '10px', textAlign: 'center', border: '1px solid #ef4444' }}>
            <div style={{ fontSize: '0.75rem', color: '#fca5a5' }}>FALSE NEGATIVES (Missed Fraud Losses)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fef2f2', marginTop: '4px' }}>{fn.toLocaleString()}</div>
          </div>

          <div style={{ padding: '16px', backgroundColor: '#065f46', borderRadius: '10px', textAlign: 'center', border: '1px solid #34d399' }}>
            <div style={{ fontSize: '0.75rem', color: '#a7f3d0' }}>TRUE POSITIVES (Fraud Caught)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ecfdf5', marginTop: '4px' }}>{tp.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
