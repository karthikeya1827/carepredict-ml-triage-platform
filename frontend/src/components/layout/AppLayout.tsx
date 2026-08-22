import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = (path: string) => {
    if (path.startsWith('/dashboard')) return 'Hospital Operations Dashboard';
    if (path.startsWith('/patients/')) return 'Patient Clinical Profile';
    if (path.startsWith('/patients')) return 'Patient Management Directory';
    if (path.startsWith('/assessments/new')) return 'New ML Triage Assessment';
    if (path.startsWith('/assessments')) return 'Clinical Assessment History';
    if (path.startsWith('/risk-monitoring')) return 'High-Risk Triage Monitoring';
    if (path.startsWith('/analytics')) return 'Population Risk Analytics';
    if (path.startsWith('/users')) return 'System User Administration';
    if (path.startsWith('/settings')) return 'Platform Settings & API Specs';
    return 'CarePredict Triage Platform';
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title={getPageTitle(location.pathname)} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
