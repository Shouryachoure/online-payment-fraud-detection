import React, { useState } from 'react';
import { Upload, Download, FileText, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { predictBatchCSV } from '../services/api';
import { formatINR } from '../utils/formatters';

export default function BatchPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [batchResult, setBatchResult] = useState(null);
  const [error, setError] = useState(null);
  const [filterRisk, setFilterRisk] = useState('ALL');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const res = await predictBatchCSV(file);
      setBatchResult(res);
    } catch (err) {
      setError(err.message || "Batch prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = `step,type,amount,nameOrig,oldbalanceOrg,newbalanceOrig,nameDest,oldbalanceDest,newbalanceDest
1,TRANSFER,350000.0,C999001,350000.0,0.0,C888001,0.0,0.0
2,PAYMENT,1250.0,C999002,15000.0,13750.0,M888002,0.0,0.0
3,CASH_OUT,180000.0,C999003,180000.0,0.0,C888003,10000.0,190000.0
4,TRANSFER,4500.0,C999004,50000.0,45500.0,C888004,1000.0,5500.0`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'paysim_batch_sample.csv';
    a.click();
  };

  const downloadResultsCSV = () => {
    if (!batchResult || !batchResult.results) return;

    let csvContent = "transaction_id,type,amount_inr,prediction,fraud_probability,risk_level,risk_factors\n";
    batchResult.results.forEach(r => {
      const factors = (r.risk_factors || []).join(" | ");
      csvContent += `"${r.transaction_id}","${r.type}",${r.amount},"${r.prediction}",${r.fraud_probability},"${r.risk_level}","${factors}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'batch_fraud_predictions.csv';
    a.click();
  };

  const displayedResults = (batchResult?.results || []).filter(r => {
    if (filterRisk === 'ALL') return true;
    return r.risk_level === filterRisk;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>
            Batch Transaction CSV Risk Analysis
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            Upload bulk transaction CSV files for high-throughput batch ML classification & CSV export
          </p>
        </div>

        <button
          onClick={downloadSampleCSV}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 14px', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#38bdf8', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}
        >
          <Download size={16} /> Download Sample CSV
        </button>
      </div>

      {/* Upload Zone */}
      <form onSubmit={handleUpload} className="glass-panel" style={{ padding: '32px', textAlign: 'center', border: '2px dashed #334155', borderRadius: '12px' }}>
        <Upload size={40} color="#3b82f6" style={{ marginBottom: '12px' }} />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc' }}>
          Select or Drag & Drop Transaction CSV File
        </h3>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '16px' }}>
          Supports PaySim schema CSV format (Max file size: 10MB)
        </p>

        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          style={{ display: 'block', margin: '0 auto 16px auto', color: '#94a3b8', fontSize: '0.875rem' }}
        />

        <button
          type="submit"
          disabled={!file || loading}
          className="btn-primary"
          style={{ padding: '10px 24px', fontSize: '0.9rem', margin: '0 auto' }}
        >
          {loading ? <RefreshCw className="spin-animation" size={18} /> : <FileText size={18} />} Process Batch File
        </button>
      </form>

      {error && (
        <div style={{ padding: '14px', backgroundColor: '#7f1d1d', borderRadius: '8px', color: '#fca5a5', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* Results Section */}
      {batchResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="glass-panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>TOTAL PROCESSED</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>{batchResult.total_processed}</div>
            </div>

            <div className="glass-panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>FRAUD DETECTED</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ef4444' }}>{batchResult.fraud_detected}</div>
            </div>

            <div className="glass-panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>LEGITIMATE</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981' }}>{batchResult.legitimate}</div>
            </div>

            <div className="glass-panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>FRAUD RATE</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f59e0b' }}>{batchResult.fraud_percentage}%</div>
            </div>
          </div>

          {/* Table Container */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9' }}>Batch Results Breakdown</h3>
                <select
                  value={filterRisk}
                  onChange={(e) => setFilterRisk(e.target.value)}
                  style={{ padding: '6px 10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#f8fafc', fontSize: '0.8rem' }}
                >
                  <option value="ALL">All Risk Tiers</option>
                  <option value="HIGH">HIGH RISK</option>
                  <option value="MEDIUM">MEDIUM RISK</option>
                  <option value="LOW">LOW RISK</option>
                </select>
              </div>

              <button
                onClick={downloadResultsCSV}
                className="btn-primary"
                style={{ padding: '8px 14px', fontSize: '0.85rem' }}
              >
                <Download size={16} /> Export Classified CSV
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#0f172a', color: '#94a3b8', textAlign: 'left', borderBottom: '1px solid #1e293b' }}>
                    <th style={{ padding: '12px 16px' }}>Transaction ID</th>
                    <th style={{ padding: '12px 16px' }}>Type</th>
                    <th style={{ padding: '12px 16px' }}>Amount (Presentation ₹)</th>
                    <th style={{ padding: '12px 16px' }}>Prediction</th>
                    <th style={{ padding: '12px 16px' }}>Fraud Prob</th>
                    <th style={{ padding: '12px 16px' }}>Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedResults.map((r, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: '#38bdf8' }}>{r.transaction_id}</td>
                      <td style={{ padding: '12px 16px', color: '#f8fafc' }}>{r.type}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: '#f8fafc' }}>{formatINR(r.amount)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`risk-badge ${r.prediction === 'FRAUD' ? 'risk-high' : 'risk-low'}`}>
                          {r.prediction}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{(r.fraud_probability * 100).toFixed(1)}%</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`risk-badge ${r.risk_level === 'HIGH' ? 'risk-high' : r.risk_level === 'MEDIUM' ? 'risk-medium' : 'risk-low'}`}>
                          {r.risk_level}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
