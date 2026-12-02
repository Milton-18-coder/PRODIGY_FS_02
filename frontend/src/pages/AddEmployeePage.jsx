import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import EmployeeForm from '../components/employees/EmployeeForm';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function AddEmployeePage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    api
      .get('/departments')
      .then((res) => setDepartments(res.data.data || []))
      .catch(() => toast.error('Unable to load departments.'))
      .finally(() => setLoadingDepts(false));
  }, []);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const res = await api.post('/employees', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const created = res.data.data;
      toast.success(
        `${created.full_name} (${created.employee_id}) added to the directory.`,
        'Employee Created'
      );
      navigate(`/employees/${created.id}`);
    } catch (err) {
      const apiErrors = err.response?.data?.errors || {};
      setServerErrors(apiErrors);
      toast.error(err.response?.data?.message || 'Failed to create employee.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDepts) {
    return <LoadingSpinner label="Preparing onboarding form..." />;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/employees"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-sky-400 mb-2 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Employee Directory
          </Link>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Onboard New Employee
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Complete all required fields to generate an Employee ID and register the record in MySQL.
          </p>
        </div>
      </div>

      <EmployeeForm
        mode="create"
        departments={departments}
        serverErrors={serverErrors}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/employees')}
      />
    </div>
  );
}
