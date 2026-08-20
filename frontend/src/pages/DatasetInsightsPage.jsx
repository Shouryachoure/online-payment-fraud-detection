import React, { useState, useEffect } from 'react';
import { Database, BarChart2, PieChart as PieIcon, RefreshCw, AlertCircle, Award, Layers } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { fetchDatasetSummary } from '../services/api';
import { formatINR, formatINRSuffix } from '../utils/formatters';

export default function DatasetInsightsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSummary() {
      setLoading(true);
      try {
        const summary = await fetchDatasetSummary();
        setData(summary);
      } catch (err) {
        console.error("Error loading dataset summary:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSummary();
  }, []);

  if (loading || !data) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
        <RefreshCw size={32} className="spin-animation" style={{ marginBottom: '12px', color: '#3b82f6' }} />
        <p>Loading PaySim dataset insights & statistics...</p>
      </div>
    );
  }

  const pieData = [
    { name: 'Legitimate', value: data.legitimate_transactions, color: '#10b981' },
    { name: 'Fraudulent', value: data.fraudulent_transactions, color: '#ef4444' }
  ];

  const typeBreakdown = Object.keys(data.by_type_breakdown || {}).map(typeKey => ({
    type: typeKey,
    total: data.by_type_breakdown[typeKey].count,
    fraud: data.by_type_breakdown[typeKey].fraud_count,
    fraud_rate: data.by_type_breakdown[typeKey].fraud_rate,
    avg_amount: data.by_type_breakdown[typeKey].avg_amount
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc' }}>
          Dataset Analytics & Insights
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
          Exploratory analysis computed directly from the official {data.dataset_name}
        </p>
      </div>

      {/* Citation Banner */}
      <div className="glass-panel" style={{ padding: '16px 20px', borderLeft: '4px solid #3b82f6' }}>
        <div style={{ fontSize: '0.85rem', color: '#60a5fa', fontWeight: 700 }}>OFFICIAL DATASET SOURCE</div>
        <div style={{ fontSize: '0.95rem', color: '#f8fafc', fontWeight: 600, marginTop: '2px' }}>{data.dataset_name}</div>
        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>Citation: {data.source_citation}</div>
      </div>

      {/* 4 Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>TOTAL RECORDS</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: '4px 0' }}>
            {data.total_transactions.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Imbalance Ratio: {data.class_imbalance_ratio}</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>FRAUDULENT RECORDS</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f43f5e', margin: '4px 0' }}>
            {data.fraudulent_transactions.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#f87171' }}>Overall Fraud Rate: {data.fraud_rate_percentage}%</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>AVERAGE TRANSACTION</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#60a5fa', margin: '4px 0' }}>
            {formatINR(data.average_transaction_amount)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Max: {formatINR(data.max_transaction_amount)}</div>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>TOTAL VOLUME</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#34d399', margin: '4px 0' }}>
            {formatINRSuffix(data.total_volume_amount)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Missing Values: {data.missing_values_count}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        {/* Class Imbalance Pie */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px' }}>
            Severe Class Imbalance Distribution
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => val.toLocaleString()} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fraud Rate by Type */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px' }}>
            Observed Fraud Rate (%) by Payment Method
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={typeBreakdown}>
                <XAxis dataKey="type" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" unit="%" />
                <Tooltip formatter={(val) => [`${val}%`, 'Fraud Rate']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                <Bar dataKey="fraud_rate" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Type Breakdown Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px' }}>
          Transaction Breakdown by Payment Channel
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#0f172a', color: '#94a3b8', textAlign: 'left', borderBottom: '1px solid #1e293b' }}>
                <th style={{ padding: '12px 16px' }}>Transaction Type</th>
                <th style={{ padding: '12px 16px' }}>Total Records</th>
                <th style={{ padding: '12px 16px' }}>Fraud Count</th>
                <th style={{ padding: '12px 16px' }}>Fraud Rate (%)</th>
                <th style={{ padding: '12px 16px' }}>Average Amount (Presentation ₹)</th>
                <th style={{ padding: '12px 16px' }}>Total Volume (Presentation ₹)</th>
              </tr>
            </thead>
            <tbody>
              {typeBreakdown.map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#38bdf8' }}>{row.type}</td>
                  <td style={{ padding: '12px 16px', color: '#f8fafc' }}>{row.total.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: row.fraud > 0 ? '#ef4444' : '#10b981' }}>{row.fraud.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: row.fraud_rate > 0 ? '#f43f5e' : '#34d399' }}>{row.fraud_rate}%</td>
                  <td style={{ padding: '12px 16px', color: '#e2e8f0' }}>{formatINR(row.avg_amount)}</td>
                  <td style={{ padding: '12px 16px', color: '#e2e8f0' }}>{formatINRSuffix(data.by_type_breakdown[row.type].total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
