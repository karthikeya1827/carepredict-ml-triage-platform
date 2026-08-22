import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientsApi } from '../api';
import { Patient, PatientCreate, PatientUpdate } from '../types';
import { useAuth } from '../auth/AuthContext';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Toast } from '../components/ui/Toast';
import { TableSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  AlertCircle,
} from 'lucide-react';

export const Patients: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Form states
  const [createForm, setCreateForm] = useState<PatientCreate>({
    patient_code: '',
    full_name: '',
    date_of_birth: '1985-01-01',
    gender: 'Male',
    phone: '',
  });

  const [editForm, setEditForm] = useState<PatientUpdate>({
    full_name: '',
    date_of_birth: '',
    gender: '',
    phone: '',
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const { hasRole } = useAuth();
  const navigate = useNavigate();

  const fetchPatients = async () => {
    setIsLoading(true);
    try {
      const data = await patientsApi.getPatients(page, limit, search);
      setPatients(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err: any) {
      console.error('Failed to fetch patients:', err);
      setToast({ message: 'Failed to load patient directory.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [page, search]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!createForm.patient_code.trim() || !createForm.full_name.trim()) {
      setFormError('Patient Code and Full Name are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await patientsApi.createPatient(createForm);
      setToast({ message: `Patient '${createForm.full_name}' created successfully!`, type: 'success' });
      setIsCreateOpen(false);
      setCreateForm({
        patient_code: '',
        full_name: '',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        phone: '',
      });
      fetchPatients();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'Failed to create patient record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (patient: Patient) => {
    setSelectedPatient(patient);
    setEditForm({
      full_name: patient.full_name,
      date_of_birth: patient.date_of_birth,
      gender: patient.gender,
      phone: patient.phone || '',
    });
    setFormError('');
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    setFormError('');
    setIsSubmitting(true);
    try {
      await patientsApi.updatePatient(selectedPatient.id, editForm);
      setToast({ message: `Patient information updated successfully!`, type: 'success' });
      setIsEditOpen(false);
      fetchPatients();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'Failed to update patient information.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPatient) return;

    setIsSubmitting(true);
    try {
      await patientsApi.deletePatient(selectedPatient.id);
      setToast({ message: `Patient '${selectedPatient.full_name}' deleted.`, type: 'success' });
      setIsDeleteOpen(false);
      fetchPatients();
    } catch (err: any) {
      setToast({ message: err.response?.data?.detail || 'Failed to delete patient.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate random patient code helper
  const generateCode = () => {
    const num = Math.floor(10000 + Math.random() * 90000);
    setCreateForm((prev) => ({ ...prev, patient_code: `PAT-${num}` }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Patient Directory</h2>
          <p className="text-xs text-slate-500">Manage registered patient records and clinical demographics</p>
        </div>
        <button
          onClick={() => {
            generateCode();
            setFormError('');
            setIsCreateOpen(true);
          }}
          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Patient</span>
        </button>
      </div>

      {/* Controls Bar: Search & Count */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by code or name..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white transition"
          />
        </div>
        <div className="text-xs font-medium text-slate-500">
          Showing <span className="font-bold text-slate-800">{patients.length}</span> of{' '}
          <span className="font-bold text-slate-800">{total}</span> patients
        </div>
      </div>

      {/* Patient Table */}
      {isLoading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : patients.length > 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Patient Code</th>
                  <th className="py-3.5 px-4">Full Name</th>
                  <th className="py-3.5 px-4">Date of Birth</th>
                  <th className="py-3.5 px-4">Gender</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-sky-700">{patient.patient_code}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{patient.full_name}</td>
                    <td className="py-3.5 px-4 text-slate-600">{patient.date_of_birth}</td>
                    <td className="py-3.5 px-4 text-slate-600">{patient.gender}</td>
                    <td className="py-3.5 px-4 text-slate-600">{patient.phone || '—'}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => navigate(`/patients/${patient.id}`)}
                        className="p-1.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition"
                        title="View Profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditClick(patient)}
                        className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                        title="Edit Patient"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {hasRole(['ADMIN', 'DOCTOR']) && (
                        <button
                          onClick={() => {
                            setSelectedPatient(patient);
                            setIsDeleteOpen(true);
                          }}
                          className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete Patient"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Page <span className="font-bold text-slate-800">{page}</span> of{' '}
                <span className="font-bold text-slate-800">{pages}</span>
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold disabled:opacity-40 transition flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  disabled={page >= pages}
                  onClick={() => setPage(page + 1)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold disabled:opacity-40 transition flex items-center gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          title="No Patients Found"
          description={search ? `No patients matching "${search}".` : 'No patient records registered yet.'}
          action={{
            label: 'Register First Patient',
            onClick: () => {
              generateCode();
              setIsCreateOpen(true);
            },
          }}
        />
      )}

      {/* Create Patient Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Register New Patient">
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Patient Code</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={createForm.patient_code}
                onChange={(e) => setCreateForm({ ...createForm, patient_code: e.target.value })}
                placeholder="PAT-10024"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-mono font-bold uppercase focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
                required
              />
              <button
                type="button"
                onClick={generateCode}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex-shrink-0"
              >
                Auto Generate
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              value={createForm.full_name}
              onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })}
              placeholder="e.g. Sarah Connor"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Date of Birth</label>
              <input
                type="date"
                value={createForm.date_of_birth}
                onChange={(e) => setCreateForm({ ...createForm, date_of_birth: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Gender</label>
              <select
                value={createForm.gender}
                onChange={(e) => setCreateForm({ ...createForm, gender: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-sky-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone Number (Optional)</label>
            <input
              type="text"
              value={createForm.phone || ''}
              onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
              placeholder="+1-555-0199"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              {isSubmitting ? 'Registering...' : 'Register Patient'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Patient Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Patient Profile">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              value={editForm.full_name || ''}
              onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Date of Birth</label>
              <input
                type="date"
                value={editForm.date_of_birth || ''}
                onChange={(e) => setEditForm({ ...editForm, date_of_birth: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Gender</label>
              <select
                value={editForm.gender || 'Male'}
                onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-sky-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone Number</label>
            <input
              type="text"
              value={editForm.phone || ''}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              {isSubmitting ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Patient Record"
        message={`Are you sure you want to permanently delete patient '${selectedPatient?.full_name}' (${selectedPatient?.patient_code})? All associated health assessments will also be deleted.`}
        confirmText="Delete Patient"
        isDanger={true}
        isLoading={isSubmitting}
      />

      {/* Feedback Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};
