import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Briefcase,
  IndianRupee,
  User,
  Pencil,
  Trash2,
  Clock,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/common/Avatar';
import { ActionBadge, EmploymentTypeBadge, StatusBadge } from '../components/common/Badge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  calculateTenure,
  formatCurrency,
  formatDate,
  formatRelativeTime,
} from '../utils/formatters';

export default function EmployeeProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [employee, setEmployee] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get(`/employees/${id}`);
        if (active) {
          setEmployee(res.data.data.employee);
          setActivities(res.data.data.activities || []);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Employee record not found.');
        navigate('/employees', { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/employees/${id}`);
      toast.success(`${employee.full_name} deleted successfully.`);
      navigate('/employees', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete employee.');
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading employee profile..." />;
  }

  if (!employee) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in-up">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-sky-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Employees
        </Link>

        <div className="flex items-center gap-2.5">
          <Link to={`/employees/${id}/edit`} className="enterprise-btn-primary py-2">
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Link>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Hero Profile Banner */}
      <div className="enterprise-card overflow-hidden">
        <div className="h-32 sm:h-40 bg-gradient-to-r from-[#060F26] via-[#0E2457] to-[#2563EB] relative">
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.85) 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
          />
          <div className="absolute right-6 top-5 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-mono text-white">
            <Shield className="h-3.5 w-3.5 text-sky-300" />
            {employee.employee_id}
          </div>
        </div>

        <div className="px-6 pt-4 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              <Avatar
                name={employee.full_name}
                src={employee.profile_photo}
                size="xl"
                className="-mt-14 sm:-mt-16 ring-4 ring-white dark:ring-[#0D1831] rounded-2xl shadow-xl"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    {employee.full_name}
                  </h2>
                  <StatusBadge status={employee.status} />
                  <EmploymentTypeBadge type={employee.employment_type} />
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mt-1">
                  {employee.designation} •{' '}
                  <span className="text-blue-600 dark:text-sky-400 font-semibold">
                    {employee.department_name}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
              <div>
                <p className="uppercase tracking-wider text-[10px] font-bold text-slate-400">
                  Tenure
                </p>
                <p className="font-bold text-sm text-slate-800 dark:text-slate-100 mt-0.5">
                  {calculateTenure(employee.joining_date)}
                </p>
              </div>
              <div className="h-9 w-px bg-slate-200 dark:bg-slate-800" />
              <div>
                <p className="uppercase tracking-wider text-[10px] font-bold text-slate-400">
                  Annual Salary
                </p>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                  {formatCurrency(employee.salary)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Contact & Personal + Employment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="enterprise-card p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
              Contact & Personal Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-400">Email Address</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 break-all">
                    {employee.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Phone Number</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {employee.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Gender</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {employee.gender}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Date of Birth</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {formatDate(employee.date_of_birth)}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Address</p>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                    {employee.address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="enterprise-card p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
              Organization & Compensation
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Department</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {employee.department_name} ({employee.department_code})
                  </p>
                  {employee.department_manager && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Lead: {employee.department_manager}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Designation</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {employee.designation}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {employee.department_location || 'Headquarters'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <IndianRupee className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Annual Compensation</p>
                  <p className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(employee.salary)} / yr
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(employee.salary / 12)} / month
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">Joining Date</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {formatDate(employee.joining_date)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tenure: {calculateTenure(employee.joining_date)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Audit Trail for this Employee */}
        <div className="lg:col-span-5">
          <div className="enterprise-card p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                Record Activity History
              </h3>
            </div>

            {activities.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No logged modifications for this employee yet.
              </p>
            ) : (
              <div className="space-y-3">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <ActionBadge action={act.action} />
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(act.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {act.description}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">By {act.admin_name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Employee Record"
        message={`Are you sure you want to permanently remove ${employee.full_name} (${employee.employee_id})?`}
        confirmLabel="Delete Employee"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmOpen(false)}
      />
    </div>
  );
}
