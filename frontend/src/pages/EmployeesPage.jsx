import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  UserPlus,
  Download,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Users,
  ArrowUpDown,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/common/Avatar';
import { EmploymentTypeBadge, StatusBadge } from '../components/common/Badge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function EmployeesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [filters, setFilters] = useState(() => ({
    search: searchParams.get('search') || '',
    department_id: searchParams.get('department_id') || 'all',
    status: searchParams.get('status') || 'all',
    employment_type: searchParams.get('employment_type') || 'all',
    gender: searchParams.get('gender') || 'all',
    min_salary: searchParams.get('min_salary') || '',
    max_salary: searchParams.get('max_salary') || '',
    joined_from: searchParams.get('joined_from') || '',
    joined_to: searchParams.get('joined_to') || '',
    sort_by: searchParams.get('sort_by') || 'created_at',
    sort_order: searchParams.get('sort_order') || 'DESC',
  }));

  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get('page')) || 1));
  const [limit, setLimit] = useState(10);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sync URL query params into filter state when navigated from Header search or Dashboard cards
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlDept = searchParams.get('department_id') || 'all';
    const urlStatus = searchParams.get('status') || 'all';
    setFilters((prev) => {
      if (
        prev.search === urlSearch &&
        prev.department_id === urlDept &&
        prev.status === urlStatus
      ) {
        return prev;
      }
      return {
        ...prev,
        search: urlSearch,
        department_id: urlDept,
        status: urlStatus,
      };
    });
  }, [searchParams]);

  useEffect(() => {
    api
      .get('/departments')
      .then((res) => setDepartments(res.data.data || []))
      .catch(() => {});
  }, []);

  const buildQueryObj = useCallback(() => {
    const q = { page, limit, sort_by: filters.sort_by, sort_order: filters.sort_order };
    if (filters.search.trim()) q.search = filters.search.trim();
    if (filters.department_id !== 'all') q.department_id = filters.department_id;
    if (filters.status !== 'all') q.status = filters.status;
    if (filters.employment_type !== 'all') q.employment_type = filters.employment_type;
    if (filters.gender !== 'all') q.gender = filters.gender;
    if (filters.min_salary) q.min_salary = filters.min_salary;
    if (filters.max_salary) q.max_salary = filters.max_salary;
    if (filters.joined_from) q.joined_from = filters.joined_from;
    if (filters.joined_to) q.joined_to = filters.joined_to;
    return q;
  }, [filters, page, limit]);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/employees', { params: buildQueryObj() });
      setEmployees(res.data.data.employees || []);
      setPagination(res.data.data.pagination || { page: 1, limit, total: 0, totalPages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, [buildQueryObj, limit]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  const updateFilter = (field, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters({
      search: '',
      department_id: 'all',
      status: 'all',
      employment_type: 'all',
      gender: 'all',
      min_salary: '',
      max_salary: '',
      joined_from: '',
      joined_to: '',
      sort_by: 'created_at',
      sort_order: 'DESC',
    });
    setSearchParams({});
  };

  const toggleSort = (col) => {
    if (filters.sort_by === col) {
      updateFilter('sort_order', filters.sort_order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setPage(1);
      setFilters((prev) => ({ ...prev, sort_by: col, sort_order: 'ASC' }));
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const params = buildQueryObj();
      delete params.page;
      delete params.limit;
      const res = await api.get('/employees/export/csv', {
        params,
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `stratahr_employees_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Filtered employee records exported to CSV.');
    } catch {
      toast.error('Unable to export CSV file.');
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/employees/${deleteTarget.id}`);
      toast.success(
        `${deleteTarget.full_name} (${deleteTarget.employee_id}) removed from directory.`
      );
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete employee.');
    } finally {
      setDeleting(false);
    }
  };

  const activeAdvancedCount = [
    filters.employment_type !== 'all',
    filters.gender !== 'all',
    Boolean(filters.min_salary),
    Boolean(filters.max_salary),
    Boolean(filters.joined_from),
    Boolean(filters.joined_to),
  ].filter(Boolean).length;

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Employee Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {pagination.total} total personnel record{pagination.total === 1 ? '' : 's'} matching
            current filters
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="enterprise-btn-secondary py-2"
          >
            <Download className="h-4 w-4" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>

          <Link to="/employees/new" className="enterprise-btn-primary py-2">
            <UserPlus className="h-4 w-4" />
            <span>Add Employee</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Card */}
      <div className="enterprise-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search by name, EMP ID, email, or role..."
              className="enterprise-input pl-10"
            />
          </div>

          {/* Department Filter */}
          <div className="md:col-span-3">
            <select
              value={filters.department_id}
              onChange={(e) => updateFilter('department_id', e.target.value)}
              className="enterprise-input"
              aria-label="Filter by department"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="enterprise-input"
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Advanced Search Toggle */}
          <div className="md:col-span-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className={`w-full enterprise-btn-secondary py-2.5 text-xs ${
                showAdvanced || activeAdvancedCount > 0
                  ? 'border-blue-500/60 text-blue-600 dark:text-sky-400 bg-blue-50/70 dark:bg-blue-500/10'
                  : ''
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Advanced</span>
              {activeAdvancedCount > 0 && (
                <span className="h-4 min-w-[16px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {activeAdvancedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Advanced Multi-Field Search Panel */}
        {showAdvanced && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 animate-fade-in-up">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Employment Type
              </label>
              <select
                value={filters.employment_type}
                onChange={(e) => updateFilter('employment_type', e.target.value)}
                className="enterprise-input py-2 text-xs"
              >
                <option value="all">All Types</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Gender
              </label>
              <select
                value={filters.gender}
                onChange={(e) => updateFilter('gender', e.target.value)}
                className="enterprise-input py-2 text-xs"
              >
                <option value="all">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Min Salary (INR)
              </label>
              <input
                type="number"
                value={filters.min_salary}
                onChange={(e) => updateFilter('min_salary', e.target.value)}
                placeholder="e.g. 60000"
                className="enterprise-input py-2 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Max Salary (INR)
              </label>
              <input
                type="number"
                value={filters.max_salary}
                onChange={(e) => updateFilter('max_salary', e.target.value)}
                placeholder="e.g. 200000"
                className="enterprise-input py-2 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Joined From
              </label>
              <input
                type="date"
                value={filters.joined_from}
                onChange={(e) => updateFilter('joined_from', e.target.value)}
                className="enterprise-input py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Joined To
              </label>
              <input
                type="date"
                value={filters.joined_to}
                onChange={(e) => updateFilter('joined_to', e.target.value)}
                className="enterprise-input py-2 text-xs"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-6 flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-sky-400 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset all filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Data Table */}
      <div className="enterprise-card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Fetching employee records..." />
        ) : employees.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching employees found"
            description="Adjust your search query or filters, or onboard a new employee to the directory."
            action={
              <div className="flex items-center gap-2">
                <button type="button" onClick={resetFilters} className="enterprise-btn-secondary py-2">
                  Reset Filters
                </button>
                <Link to="/employees/new" className="enterprise-btn-primary py-2">
                  <UserPlus className="h-4 w-4" />
                  Add Employee
                </Link>
              </div>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleSort('full_name')}
                        className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-sky-400"
                      >
                        Employee <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('employee_id')}
                        className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-sky-400"
                      >
                        ID <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('department')}
                        className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-sky-400"
                      >
                        Department & Role <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('salary')}
                        className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-sky-400"
                      >
                        Salary <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('joining_date')}
                        className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-sky-400"
                      >
                        Joined <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                  {employees.map((emp) => (
                    <tr
                      key={emp.id}
                      className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={emp.full_name} src={emp.profile_photo} size="md" />
                          <div className="min-w-0">
                            <Link
                              to={`/employees/${emp.id}`}
                              className="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-sky-400 transition-colors block truncate"
                            >
                              {emp.full_name}
                            </Link>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {emp.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono text-xs font-semibold px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {emp.employee_id}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: emp.department_color || '#2563EB' }}
                          />
                          <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                            {emp.department_name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[200px]">
                          {emp.designation}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <EmploymentTypeBadge type={emp.employment_type} />
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {formatCurrency(emp.salary)}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(emp.joining_date)}
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={emp.status} />
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/employees/${emp.id}`)}
                            title="View Profile"
                            className="p-2 rounded-lg text-slate-500 hover:text-blue-600 dark:hover:text-sky-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/employees/${emp.id}/edit`)}
                            title="Edit Employee"
                            className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(emp)}
                            title="Delete Employee"
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Showing{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {(pagination.page - 1) * pagination.limit + 1}
                  </strong>
                  –
                  <strong className="text-slate-800 dark:text-slate-200">
                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                  </strong>{' '}
                  of{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{pagination.total}</strong>
                </span>

                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs"
                  aria-label="Rows per page"
                >
                  <option value={5}>5 / page</option>
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === pagination.totalPages ||
                      Math.abs(p - pagination.page) <= 1
                  )
                  .map((p, idx, arr) => (
                    <span key={p} className="flex items-center gap-1.5">
                      {idx > 0 && arr[idx - 1] !== p - 1 && (
                        <span className="px-1 text-xs text-slate-400">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setPage(p)}
                        className={`h-8 min-w-[32px] px-2 rounded-lg text-xs font-bold transition-all ${
                          p === pagination.page
                            ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                        }`}
                      >
                        {p}
                      </button>
                    </span>
                  ))}

                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Employee Record"
        message="Are you sure you want to permanently remove this employee from StrataHR? This action cannot be undone."
        confirmLabel="Delete Employee"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      >
        {deleteTarget && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <Avatar
              name={deleteTarget.full_name}
              src={deleteTarget.profile_photo}
              size="md"
            />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {deleteTarget.full_name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono">{deleteTarget.employee_id}</span> •{' '}
                {deleteTarget.designation}
              </p>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
