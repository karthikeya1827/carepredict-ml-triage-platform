import React from 'react';
import { useAuth } from '../auth/AuthContext';
import { UserCog, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';

export const Users: React.FC = () => {
  const { user } = useAuth();

  const demoUsers = [
    {
      id: 1,
      full_name: 'System Administrator',
      email: 'admin@carepredict.org',
      role: 'ADMIN',
      is_active: true,
      created_at: '2026-08-22',
    },
    {
      id: 2,
      full_name: 'Dr. Gregory House',
      email: 'dr.house@carepredict.org',
      role: 'DOCTOR',
      is_active: true,
      created_at: '2026-08-22',
    },
    {
      id: 3,
      full_name: 'Nurse Joy',
      email: 'nurse.joy@carepredict.org',
      role: 'STAFF',
      is_active: true,
      created_at: '2026-08-22',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span>System User Administration</span>
          <span className="px-2.5 py-0.5 rounded-md bg-purple-100 text-purple-700 text-xs font-bold uppercase tracking-wider">
            ADMIN Access Only
          </span>
        </h2>
        <p className="text-xs text-slate-500">Manage hospital staff credentials and role authorizations</p>
      </div>

      {/* User Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800">System Accounts</h3>
          <span className="text-xs text-slate-500 font-medium">3 Seed Accounts</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">User ID</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {demoUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">#{u.id}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{u.full_name}</td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                        u.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : u.role === 'DOCTOR'
                          ? 'bg-sky-100 text-sky-800 border border-sky-200'
                          : 'bg-slate-100 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-mono">{u.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-900 text-slate-300 text-xs flex items-start gap-3">
        <Lock className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold text-white">Role-Based Access Notice:</span> Only users with the <span className="text-purple-300 font-bold">ADMIN</span> role can access this user administration panel. Frontend hiding enforces UX clarity while the backend JWT security layer enforces true access control.
        </p>
      </div>
    </div>
  );
};
