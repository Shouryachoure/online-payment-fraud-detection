import React from 'react';
import { X, Cpu, ShieldCheck, Database, Award, Activity } from 'lucide-react';

export default function ModelInfoModal({ isOpen, onClose, modelInfo }) {
  if (!isOpen || !modelInfo) return null;

  const metrics = modelInfo.metrics || {};

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
    }}>
      <div className="glass-panel" style={{
        width: '100%', maxWidth: '640px', backgroundColor: '#0f172a',
        borderRadius: '16px', border: '1px solid #334155', overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid #1e293b',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'linear-gradient(90deg, #1e293b 0%, #0f172a 100%)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Cpu size={24} style={{ color: '#3b82f6' }} />
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>
                Model Architecture & Metrics
              </h2>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Active Production Machine Learning Pipeline Details
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '6px'
          }}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px', maxHeight: '75vh', overflowY: 'auto' }}>
          {/* Main Badge Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '24px' }}>
            <div style={{ padding: '16px', backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Active Algorithm</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#60a5fa', marginTop: '4px' }}>
                {modelInfo.model_name}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Version {modelInfo.model_version}</div>
            </div>

            <div style={{ padding: '16px', backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Fraud Recall (Sensitivity)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981', marginTop: '4px' }}>
                {((metrics.Recall || 0) * 100).toFixed(2)}%
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Minimizes False Negatives</div>
            </div>
          </div>

          {/* Performance Table */}
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} style={{ color: '#f59e0b' }} /> Evaluation Performance Metrics
          </h3>

          <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', overflow: 'hidden', border: '1px solid #334155', marginBottom: '24px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#0f172a', textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid #334155' }}>
                  <th style={{ padding: '10px 16px' }}>Metric</th>
                  <th style={{ padding: '10px 16px', textAlign: 'right' }}>Score</th>
                  <th style={{ padding: '10px 16px' }}>Benchmark Interpretation</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '10px 16px', fontWeight: 600, color: '#f1f5f9' }}>Recall (Fraud)</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 700, color: '#10b981' }}>{((metrics.Recall || 0) * 100).toFixed(2)}%</td>
                  <td style={{ padding: '10px 16px', color: '#94a3b8' }}>Catches {((metrics.Recall || 0) * 100).toFixed(1)}% of all fraud attacks</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '10px 16px', fontWeight: 600, color: '#f1f5f9' }}>Precision</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 700, color: '#60a5fa' }}>{((metrics.Precision || 0) * 100).toFixed(2)}%</td>
                  <td style={{ padding: '10px 16px', color: '#94a3b8' }}>Accuracy of positive fraud alerts</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '10px 16px', fontWeight: 600, color: '#f1f5f9' }}>F1-Score</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 700, color: '#a855f7' }}>{((metrics['F1-Score'] || 0) * 100).toFixed(2)}%</td>
                  <td style={{ padding: '10px 16px', color: '#94a3b8' }}>Harmonic mean of precision & recall</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '10px 16px', fontWeight: 600, color: '#f1f5f9' }}>ROC-AUC Score</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 700, color: '#f59e0b' }}>{((metrics['ROC-AUC'] || 0) * 100).toFixed(2)}%</td>
                  <td style={{ padding: '10px 16px', color: '#94a3b8' }}>Discriminative probability power</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Sample Details */}
          <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: '#94a3b8' }}>
            <div><Database size={14} style={{ display: 'inline', marginRight: '4px' }} /> Train Samples: <strong style={{ color: '#f1f5f9' }}>{modelInfo.training_samples?.toLocaleString()}</strong></div>
            <div><Activity size={14} style={{ display: 'inline', marginRight: '4px' }} /> Test Samples: <strong style={{ color: '#f1f5f9' }}>{modelInfo.test_samples?.toLocaleString()}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
