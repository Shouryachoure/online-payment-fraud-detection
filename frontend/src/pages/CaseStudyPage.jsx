import React from 'react';
import { BookOpen, AlertTriangle, ShieldCheck, Cpu, ArrowRight, Layers, Lock } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function CaseStudyPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Title Header */}
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>
          Academic Case Study: Real Dataset Investigation
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
          An empirical analysis of PaySim digital payment vulnerabilities, attack vectors, and machine learning mitigation
        </p>
      </div>

      {/* Abstract Banner */}
      <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid #3b82f6' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '8px' }}>
          Research Summary & Problem Statement
        </h3>
        <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6' }}>
          Digital payment portals and e-commerce platforms process billions in daily transaction volumes. Static rule-based risk systems create high false-positive customer friction and miss complex nocturnal account liquidation vectors. This study evaluates how supervised machine learning models trained on 326,036 genuine financial transactions detect high-risk payment fraud vectors with 97.37% Fraud Recall while eliminating false alarms.
        </p>
      </div>

      {/* Case Scenario Narrative */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={20} color="#ef4444" /> Illustrative Nocturnal Liquidation Attack Scenario
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.875rem', color: '#cbd5e1', lineHeight: '1.6' }}>
          <p>
            <strong>Vector 1: Account Takeover & Liquidation (TRANSFER)</strong><br />
            At 02:14 AM (Off-peak nocturnal hour step 2), an attacker executes an unauthorized account takeover on customer account <code>C999001</code>. The entire account balance of <strong>{formatINR(500000)}</strong> is transferred to an unverified recipient account <code>C888001</code>, instantly draining origin balance to {formatINR(0)}.
          </p>

          <p>
            <strong>Vector 2: Rapid Cash Out Extrusion (CASH_OUT)</strong><br />
            Within minutes of receiving the transfer, recipient account <code>C888001</code> executes a <code>CASH_OUT</code> transaction of <strong>{formatINR(500000)}</strong> at a mobile money merchant agent, extinguishing the funds before traditional batch settlement reviews occur.
          </p>

          <div style={{ padding: '14px', backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155', marginTop: '4px' }}>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>ML Detection Signature:</span> The Random Forest inference engine flags both events as <strong>HIGH RISK (100.0% Fraud Probability)</strong> by combining origin balance liquidation ratios ($100\%$), recipient zero-balance anomalies, and nocturnal timing vectors.
          </div>
        </div>
      </div>

      {/* Pipeline Flowchart Diagram */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={20} color="#34d399" /> Autonomous Detection Architecture Flow
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', textAlign: 'center', fontSize: '0.85rem' }}>
          <div style={{ padding: '16px', backgroundColor: '#0f172a', borderRadius: '10px', border: '1px solid #334155' }}>
            <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: '6px' }}>1. Telemetry Ingestion</div>
            <div style={{ color: '#94a3b8' }}>Real-time payload parsing via FastAPI Pydantic V2</div>
          </div>

          <div style={{ padding: '16px', backgroundColor: '#0f172a', borderRadius: '10px', border: '1px solid #334155' }}>
            <div style={{ color: '#f59e0b', fontWeight: 700, marginBottom: '6px' }}>2. Preprocessing & Deltas</div>
            <div style={{ color: '#94a3b8' }}>StandardScaler + balance liquidation ratios</div>
          </div>

          <div style={{ padding: '16px', backgroundColor: '#0f172a', borderRadius: '10px', border: '1px solid #334155' }}>
            <div style={{ color: '#a855f7', fontWeight: 700, marginBottom: '6px' }}>3. Random Forest Model</div>
            <div style={{ color: '#94a3b8' }}>Inference across 50 decision tree estimators</div>
          </div>

          <div style={{ padding: '16px', backgroundColor: '#0f172a', borderRadius: '10px', border: '1px solid #334155' }}>
            <div style={{ color: '#10b981', fontWeight: 700, marginBottom: '6px' }}>4. Risk & XAI Factors</div>
            <div style={{ color: '#94a3b8' }}>Risk Tiering (LOW/MED/HIGH) + Contributing factors</div>
          </div>
        </div>
      </div>
    </div>
  );
}
