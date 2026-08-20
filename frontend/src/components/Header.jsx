import React, { useState, useEffect } from 'react';
import { ShieldAlert, Info, Server, Cpu, Database, Activity, Search, Upload, BookOpen } from 'lucide-react';
import { fetchHealth } from '../services/api';
import ModelInfoModal from './ModelInfoModal';

export default function Header({ activeTab, setActiveTab }) {
  const [health, setHealth] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function checkHealthStatus() {
      const data = await fetchHealth();
      setHealth(data);
    }
    checkHealthStatus();
    const interval = setInterval(checkHealthStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'insights', label: 'Dataset Insights', icon: Database },
    { id: 'investigation', label: 'Fraud Workspace', icon: Search },
    { id: 'analyzer', label: 'Analyze Transaction', icon: Cpu },
    { id: 'batch', label: 'Batch Analysis', icon: Upload },
    { id: 'performance', label: 'Model Performance', icon: Server },
    { id: 'casestudy', label: 'Case Study', icon: BookOpen },
    { id: 'about', label: 'About', icon: Info }
  ];

  return (
    <>
      <header className="glass-panel" style={{ borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none', padding: '12px 24px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          {/* Logo & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ backgroundColor: '#1e293b', padding: '8px', borderRadius: '10px', display: 'flex', border: '1px solid #334155' }}>
              <ShieldAlert color="#38bdf8" size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc', margin: 0, letterSpacing: '-0.02em' }}>
                Online Payment Fraud Detection
              </h1>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Real-Time ML Engine • PaySim Dataset Benchmark
              </span>
            </div>
          </div>

          {/* Navigation Bar (8 Tabs) */}
          <nav style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: isActive ? '#3b82f6' : 'transparent',
                    color: isActive ? '#ffffff' : '#94a3b8',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s'
                  }}
                >
                  <IconComp size={14} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Backend Status & Model Info Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#94a3b8' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: health?.status === 'healthy' ? '#10b981' : '#ef4444' }} />
              API: {health?.status === 'healthy' ? 'Online' : 'Offline'}
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#f8fafc',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <Info size={14} color="#38bdf8" /> Model Info
            </button>
          </div>
        </div>
      </header>

      {/* Model Info Modal */}
      <ModelInfoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
