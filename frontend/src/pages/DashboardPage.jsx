import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, CheckCircle, Activity, TrendingUp, DollarSign, CreditCard, RefreshCw } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchStatistics, fetchTransactions } from '../services/api';
import { formatINR, formatINRSuffix } from '../utils/formatters';

export default function DashboardPage({ setActiveTab }) {
  const [stats, setStats] = useState(null);
  const [recentTx, setRecentTx] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const [statsData, txData] = await Promise.all([
          fetchStatistics(),
          fetchTransactions(5, 0)
        ]);
        setStats(statsData);
        setRecentTx(txData);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading || !stats) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
        <RefreshCw size={32} className="spin-animation" style={{ marginBottom: '12px', color: '#3b82f6' }} />
        <p>Loading real-time telemetry dashboard...</p>
      </div>
    );
  }

  const pieData = [
    { name: 'Legitimate', value: stats.legitimate_transactions, color: '#10b981' },
    { name: 'Fraudulent', value: stats.fraud_detected, color: '#ef4444' }
  ];

  const typeData = Object.keys(stats.by_type_breakdown || {}).map(key => ({
    name: key,
    fraudRate: stats.by_type_breakdown[key].fraud_rate,
    total: stats.by_type_breakdown[key].count
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>
            System Telemetry Dashboard
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            Real-time digital payment risk monitoring powered by Random Forest ML engine
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setActiveTab('analyzer')} className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
            Analyze New Transaction
          </button>
          <button onClick={() => setActiveTab('investigation')} style={{ padding: '8px 14px', fontSize: '0.85rem', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', fontWeight: 600, cursor: 'pointer' }}>
            Fraud Workspace
          </button>
        </div>
      </div>

      {/* KPI Cards (4 Cards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>TOTAL ANALYZED</span>
            <Activity size={18} color="#3b82f6" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: '6px 0' }}>
            {stats.total_transactions.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Processed telemetry records</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>FRAUD DETECTED</span>
            <AlertTriangle size={18} color="#ef4444" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f43f5e', margin: '6px 0' }}>
            {stats.fraud_detected.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#f87171' }}>Overall Rate: {stats.fraud_rate_percentage}%</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>LEGITIMATE PASSED</span>
            <CheckCircle size={18} color="#10b981" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#34d399', margin: '6px 0' }}>
            {stats.legitimate_transactions.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#34d399' }}>Passed risk filters</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>VOLUME ANALYZED</span>
            <CreditCard size={18} color="#a855f7" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#c084fc', margin: '6px 0' }}>
            {formatINRSuffix(stats.total_volume_analyzed)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Avg: {formatINR(stats.average_transaction_amount)}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px' }}>
            Fraud vs Legitimate Proportion
          </h3>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => value.toLocaleString()} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px' }}>
            Fraud Rate (%) by Payment Channel
          </h3>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={typeData}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" unit="%" />
                <Tooltip formatter={(val) => [`${val}%`, 'Fraud Rate']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                <Bar dataKey="fraudRate" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Analyzed Transactions Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9' }}>
            Recent Stream Analyzed Transactions
          </h3>
          <button onClick={() => setActiveTab('investigation')} style={{ fontSize: '0.8rem', color: '#38bdf8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
            View Full Stream ➔
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#0f172a', color: '#94a3b8', textAlign: 'left', borderBottom: '1px solid #1e293b' }}>
                <th style={{ padding: '12px 16px' }}>Transaction ID</th>
                <th style={{ padding: '12px 16px' }}>Type</th>
                <th style={{ padding: '12px 16px' }}>Amount (Presentation ₹)</th>
                <th style={{ padding: '12px 16px' }}>Origin Account</th>
                <th style={{ padding: '12px 16px' }}>Prediction</th>
                <th style={{ padding: '12px 16px' }}>Fraud Prob</th>
                <th style={{ padding: '12px 16px' }}>Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {recentTx.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                    No analyzed transactions recorded yet. Use the Live Analyzer to run predictions.
                  </td>
                </tr>
              ) : (
                recentTx.map((tx) => (
                  <tr key={tx.id} style={{ borderBottom: '1px solid #1e293b' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#38bdf8' }}>{tx.transaction_id}</td>
                    <td style={{ padding: '12px 16px', color: '#f8fafc' }}>{tx.type}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#f8fafc' }}>{formatINR(tx.amount)}</td>
                    <td style={{ padding: '12px 16px', color: '#94a3b8' }}>{tx.nameOrig}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`risk-badge ${tx.prediction === 'FRAUD' ? 'risk-high' : 'risk-low'}`}>
                        {tx.prediction}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#cbd5e1' }}>
                      {(tx.fraud_probability * 100).toFixed(1)}%
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`risk-badge ${tx.risk_level === 'HIGH' ? 'risk-high' : tx.risk_level === 'MEDIUM' ? 'risk-medium' : 'risk-low'}`}>
                        {tx.risk_level}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
