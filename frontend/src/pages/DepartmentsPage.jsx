import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  Users,
  MapPin,
  IndianRupee,
  UserCheck,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency } from '../utils/formatters';
import { validateDepartmentForm } from '../utils/validators';

const ACCENT_PALETTE = [
  '#2563EB',
  '#0EA5E9',
  '#6366F1',
  '#0284C7',
  '#1D4ED8',
  '#0D9488',
  '#3B82F6',
];

const INITIAL_DEPT_FORM = {
  name: '',
  code: '',
  description: '',
  manager_name: '',
  location: 'Headquarters',
  annual_budget: '',
  accent_color: '#2563EB',
};

export default function DepartmentsPage() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formValues, setFormValues] = useState(INITIAL_DEPT_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load departments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openCreateModal = () => {
    setEditingDept(null);
    setFormValues(INITIAL_DEPT_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormValues({
      name: dept.name || '',
      code: dept.code || '',
      description: dept.description || '',
      manager_name: dept.manager_name || '',
      location: dept.location || 'Headquarters',
      annual_budget: dept.annual_budget !== undefined ? String(dept.annual_budget) : '',
      accent_color: dept.accent_color || '#2563EB',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validateDepartmentForm(formValues);
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setSaving(true);
    setFormErrors({});
    const payload = {
      ...formValues,
      code: formValues.code.trim().toUpperCase(),
      annual_budget: formValues.annual_budget === '' ? 0 : Number(formValues.annual_budget),
    };

    try {
      if (editingDept) {
        await api.put(`/departments/${editingDept.id}`, payload);
        toast.success(`Department "${payload.name}" updated.`);
      } else {
        await api.post('/departments', payload);
        toast.success(`Department "${payload.name}" created.`);
      }
      setModalOpen(false);
      fetchDepartments();
    } catch (err) {
      const apiErrors = err.response?.data?.errors || {};
      setFormErrors(apiErrors);
      toast.error(err.response?.data?.message || 'Unable to save department.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/departments/${deleteTarget.id}`);
      toast.success(`Department "${deleteTarget.name}" removed.`);
      setDeleteTarget(null);
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete department.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading departments..." />;
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Department Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {departments.length} organizational unit{departments.length === 1 ? '' : 's'} with live
            headcount & budget telemetry
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="enterprise-btn-primary py-2">
          <Plus className="h-4 w-4" />
          <span>Create Department</span>
        </button>
      </div>

      {departments.length === 0 ? (
        <div className="enterprise-card">
          <EmptyState
            icon={Building2}
            title="No departments configured"
            description="Create your first department to begin organizing employees."
            action={
              <button type="button" onClick={openCreateModal} className="enterprise-btn-primary">
                <Plus className="h-4 w-4" /> Create Department
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {departments.map((dept) => {
            const budgetUtil =
              dept.annual_budget > 0
                ? Math.min(100, Math.round((dept.total_payroll / dept.annual_budget) * 100))
                : 0;

            return (
              <div
                key={dept.id}
                className="enterprise-card p-6 hover:shadow-card-hover flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-11 w-11 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-md shrink-0"
                        style={{ backgroundColor: dept.accent_color || '#2563EB' }}
                      >
                        {dept.code}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {dept.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" />
                          {dept.location || 'Headquarters'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(dept)}
                        title="Edit Department"
                        className="p-2 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-sky-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(dept)}
                        title="Delete Department"
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-4 leading-relaxed line-clamp-2 min-h-[34px]">
                    {dept.description || 'No department description provided.'}
                  </p>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2.5 mt-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                        <Users className="h-3 w-3" /> Staff
                      </p>
                      <p className="text-sm font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
                        {dept.employee_count}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                        <UserCheck className="h-3 w-3" /> Active
                      </p>
                      <p className="text-sm font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {dept.active_count}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                        <IndianRupee className="h-3 w-3" /> Avg Pay
                      </p>
                      <p className="text-sm font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
                        {formatCurrency(dept.average_salary)}
                      </p>
                    </div>
                  </div>

                  {/* Budget Utilization */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Payroll vs Budget ({formatCurrency(dept.annual_budget)})
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                        {budgetUtil}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${budgetUtil}%`,
                          backgroundColor: dept.accent_color || '#2563EB',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    Lead:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {dept.manager_name || 'Unassigned'}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/employees?department_id=${dept.id}`)}
                    className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-sky-400 hover:underline shrink-0"
                  >
                    View Team <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editingDept ? `Edit ${editingDept.name}` : 'Create New Department'}
        subtitle="Configure department identity, leadership, and annual payroll budget."
        onClose={() => !saving && setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Department Name *
              </label>
              <input
                type="text"
                value={formValues.name}
                onChange={(e) => setFormValues((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Cloud Engineering"
                className="enterprise-input"
              />
              {formErrors.name && <p className="text-xs text-rose-500 mt-1">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Code *
              </label>
              <input
                type="text"
                value={formValues.code}
                onChange={(e) =>
                  setFormValues((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                }
                placeholder="ENG"
                className="enterprise-input font-mono uppercase"
              />
              {formErrors.code && <p className="text-xs text-rose-500 mt-1">{formErrors.code}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Department Lead
              </label>
              <input
                type="text"
                value={formValues.manager_name}
                onChange={(e) => setFormValues((p) => ({ ...p, manager_name: e.target.value }))}
                placeholder="e.g. Aarav Sharma"
                className="enterprise-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Office / Hub Location
              </label>
              <input
                type="text"
                value={formValues.location}
                onChange={(e) => setFormValues((p) => ({ ...p, location: e.target.value }))}
                placeholder="Bengaluru - Tower B, Floor 4"
                className="enterprise-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Annual Budget (INR)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={formValues.annual_budget}
                onChange={(e) => setFormValues((p) => ({ ...p, annual_budget: e.target.value }))}
                placeholder="1000000"
                className="enterprise-input font-mono"
              />
              {formErrors.annual_budget && (
                <p className="text-xs text-rose-500 mt-1">{formErrors.annual_budget}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Brand Accent Color
              </label>
              <div className="flex items-center gap-2 pt-1.5">
                {ACCENT_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setFormValues((p) => ({ ...p, accent_color: hex }))}
                    className={`h-7 w-7 rounded-lg transition-transform ${
                      formValues.accent_color === hex
                        ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-slate-900 scale-110'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={formValues.description}
              onChange={(e) => setFormValues((p) => ({ ...p, description: e.target.value }))}
              placeholder="Core responsibilities and mandate..."
              className="enterprise-input resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="enterprise-btn-secondary py-2"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="enterprise-btn-primary py-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingDept ? 'Save Changes' : 'Create Department'}</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Department"
        message={
          deleteTarget
            ? `Delete department "${deleteTarget.name}" (${deleteTarget.code})? Departments with assigned employees cannot be deleted until staff are reassigned.`
            : ''
        }
        confirmLabel="Delete Department"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
