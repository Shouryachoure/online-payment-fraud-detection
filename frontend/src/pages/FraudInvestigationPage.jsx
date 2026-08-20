import React, { useState, useEffect } from 'react';
import { Search, Filter, AlertTriangle, ShieldCheck, RefreshCw, ChevronRight, Eye } from 'lucide-react';
import { fetchTransactions } from '../services/api';
import { formatINR } from '../utils/formatters';

export default function FraudInvestigationPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [filterPred, setFilterPred] = useState('ALL');
  const [selectedTx, setSelectedTx] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterRisk !== 'ALL') params.riskLevel = filterRisk;
      if (filterPred !== 'ALL') params.prediction = filterPred;

      const data = await fetchTransactions(100, 0, params);
      setTransactions(data);
      if (data.length > 0) setSelectedTx(data[0]);
    } catch (err) {
      console.error("Failed to load transactions for investigation:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterRisk, filterPred]);

  const filteredTxs = transactions.filter(tx => {
    const query = searchQuery.toLowerCase();
    return (
      tx.transaction_id.toLowerCase().includes(query) ||
      tx.nameOrig.toLowerCase().includes(query) ||
      tx.nameDest.toLowerCase().includes(query) ||
      tx.type.toLowerCase().includes(query)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>
            Fraud Investigation Analyst Workspace
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            Filter, inspect, and evaluate suspicious transaction telemetry and Explainable AI (XAI) risk scores
          </p>
        </div>
        <button
          onClick={loadData}
          className="btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.875rem' }}
        >
          <RefreshCw size={16} /> Refresh Stream
        </button>
      </div>

      {/* Filter Controls */}
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search by Transaction ID or Account..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 40px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '0.875rem'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Risk Filter:</span>
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            style={{
              padding: '8px 12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '0.875rem'
            }}
          >
            <option value="ALL">All Risk Levels</option>
            <option value="HIGH">HIGH RISK</option>
            <option value="MEDIUM">MEDIUM RISK</option>
            <option value="LOW">LOW RISK</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Prediction:</span>
          <select
            value={filterPred}
            onChange={(e) => setFilterPred(e.target.value)}
            style={{
              padding: '8px 12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '0.875rem'
            }}
          >
            <option value="ALL">All Predictions</option>
            <option value="FRAUD">FRAUD ONLY</option>
            <option value="LEGITIMATE">LEGITIMATE ONLY</option>
          </select>
        </div>
      </div>

      {/* Main Investigation Split View */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Transaction Table */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '14px' }}>
            Flagged Telemetry Feed ({filteredTxs.length})
          </h3>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
              <RefreshCw size={24} className="spin-animation" style={{ marginBottom: '8px' }} />
              <p>Fetching database telemetry...</p>
            </div>
          ) : filteredTxs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              No transactions match the selected filters.
            </div>
          ) : (
            <div style={{ overflowY: 'auto', maxHeight: '520px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredTxs.map((tx) => {
                const isSelected = selectedTx && selectedTx.id === tx.id;
                const isHighRisk = tx.risk_level === 'HIGH';
                return (
                  <div
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    style={{
                      padding: '14px 16px',
                      backgroundColor: isSelected ? '#1e293b' : '#0f172a',
                      borderLeft: `4px solid ${tx.risk_level === 'HIGH' ? '#ef4444' : tx.risk_level === 'MEDIUM' ? '#f59e0b' : '#10b981'}`,
                      border: isSelected ? '1px solid #3b82f6' : '1px solid #1e293b',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8' }}>{tx.transaction_id}</span>
                      <span className={`risk-badge ${tx.risk_level === 'HIGH' ? 'risk-high' : tx.risk_level === 'MEDIUM' ? 'risk-medium' : 'risk-low'}`}>
                        {tx.risk_level}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc' }}>
                        {formatINR(tx.amount)}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {tx.type} • {(tx.fraud_probability * 100).toFixed(1)}% Prob
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Inspection Details Panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Eye size={20} color="#3b82f6" /> Detailed Risk Factor Inspection
          </h3>

          {selectedTx ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Header Status */}
              <div style={{ padding: '16px', backgroundColor: '#0f172a', borderRadius: '10px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>TRANSACTION ID</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>{selectedTx.transaction_id}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>MODEL CLASSIFICATION</div>
                  <span className={`risk-badge ${selectedTx.prediction === 'FRAUD' ? 'risk-high' : 'risk-low'}`}>
                    {selectedTx.prediction} ({(selectedTx.fraud_probability * 100).toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Attributes Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
                <div style={{ backgroundColor: '#0f172a', padding: '10px 14px', borderRadius: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Amount (Presentation ₹)</div>
                  <div style={{ fontWeight: 800, color: '#38bdf8', fontSize: '1.1rem' }}>{formatINR(selectedTx.amount)}</div>
                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '10px 14px', borderRadius: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Transaction Method</div>
                  <div style={{ fontWeight: 700, color: '#f8fafc' }}>{selectedTx.type}</div>
                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '10px 14px', borderRadius: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Origin Account</div>
                  <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{selectedTx.nameOrig}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{formatINR(selectedTx.oldbalanceOrg)} ➔ {formatINR(selectedTx.newbalanceOrig)}</div>
                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '10px 14px', borderRadius: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Destination Account</div>
                  <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{selectedTx.nameDest}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{formatINR(selectedTx.oldbalanceDest)} ➔ {formatINR(selectedTx.newbalanceDest)}</div>
                </div>
              </div>

              {/* Explainable AI Factors */}
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '10px' }}>
                  Explainable AI (XAI) Contributing Risk Factors
                </h4>
                {selectedTx.risk_factors && selectedTx.risk_factors.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedTx.risk_factors.map((factor, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '10px 14px',
                          backgroundColor: '#1e1b4b',
                          borderLeft: '3px solid #6366f1',
                          borderRadius: '6px',
                          fontSize: '0.85rem',
                          color: '#c7d2fe',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <AlertTriangle size={14} color="#a5b4fc" /> {factor}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '12px', backgroundColor: '#064e3b', borderRadius: '6px', fontSize: '0.85rem', color: '#a7f3d0' }}>
                    No critical risk anomalies identified for this transaction.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              Select a transaction from the list on the left to inspect its risk vector breakdown.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
