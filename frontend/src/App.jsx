import React, { useState } from 'react';
import Header from './components/Header';
import DashboardPage from './pages/DashboardPage';
import DatasetInsightsPage from './pages/DatasetInsightsPage';
import FraudInvestigationPage from './pages/FraudInvestigationPage';
import AnalyzerPage from './pages/AnalyzerPage';
import BatchPage from './pages/BatchPage';
import ModelPerformancePage from './pages/ModelPerformancePage';
import CaseStudyPage from './pages/CaseStudyPage';
import AboutPage from './pages/AboutPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#020617' }}>
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main style={{ flex: 1, width: '100%', maxWidth: '1400px', margin: '0 auto', padding: '24px' }}>
        {activeTab === 'dashboard' && <DashboardPage setActiveTab={setActiveTab} />}
        {activeTab === 'insights' && <DatasetInsightsPage />}
        {activeTab === 'investigation' && <FraudInvestigationPage />}
        {activeTab === 'analyzer' && <AnalyzerPage />}
        {activeTab === 'batch' && <BatchPage />}
        {activeTab === 'performance' && <ModelPerformancePage />}
        {activeTab === 'casestudy' && <CaseStudyPage />}
        {activeTab === 'about' && <AboutPage />}
      </main>

      <footer style={{ borderTop: '1px solid #1e293b', padding: '16px 24px', textAlign: 'center', fontSize: '0.75rem', color: '#64748b' }}>
        E-Commerce & Digital Payments Fraud Detection Platform • B.Tech AIML Applied ML Capstone Project • PaySim Dataset
      </footer>
    </div>
  );
}
