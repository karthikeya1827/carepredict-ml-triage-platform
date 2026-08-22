import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Settings as SettingsIcon, Server, ShieldCheck, User, Stethoscope, RefreshCw } from 'lucide-react';
import axios from 'axios';

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [apiInfo, setApiInfo] = useState<any>(null);

  const checkConnection = async () => {
    setApiStatus('checking');
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
      const res = await axios.get(`${baseUrl}/`);
      setApiInfo(res.data);
      setApiStatus('online');
    } catch (err) {
      console.error('API health check failed:', err);
      setApiStatus('offline');
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Platform Settings & API Status</h2>
        <p className="text-xs text-slate-500">System environment parameters and live REST API connection diagnostics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* API Connection Health Status */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
                <Server className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-800">FastAPI Backend Connection</h3>
            </div>
            <button
              onClick={checkConnection}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
              title="Re-check connection"
            >
              <RefreshCw className={`w-4 h-4 ${apiStatus === 'checking' ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Target Base URL:</span>
              <span className="font-mono font-bold text-slate-900">
                {import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Connection Status:</span>
              {apiStatus === 'online' ? (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  ONLINE & RESPONSIVE
                </span>
              ) : apiStatus === 'offline' ? (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[11px] inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  OFFLINE / UNREACHABLE
                </span>
              ) : (
                <span className="text-slate-500 animate-pulse">Checking connection...</span>
              )}
            </div>

            {apiInfo && (
              <div className="pt-2 border-t border-slate-200 text-xs space-y-1 text-slate-600">
                <div><span className="font-bold">Project:</span> {apiInfo.name}</div>
                <div><span className="font-bold">Backend Version:</span> v{apiInfo.version}</div>
                <div><span className="font-bold">OpenAPI Specs:</span> <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/docs`} target="_blank" rel="noreferrer" className="text-sky-600 underline">Swagger Docs</a></div>
              </div>
            )}
          </div>
        </div>

        {/* Current User Session Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <User className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Authenticated Session</h3>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Full Name:</span>
              <span className="font-bold text-slate-900">{user?.full_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email:</span>
              <span className="font-bold text-slate-900">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Assigned Role:</span>
              <span className="font-extrabold uppercase px-2 py-0.5 rounded bg-slate-900 text-white text-[10px]">
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
