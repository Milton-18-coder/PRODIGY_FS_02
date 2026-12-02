import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import EmployeeForm from '../components/employees/EmployeeForm';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function EditEmployeePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [employee, setEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [empRes, deptRes] = await Promise.all([
          api.get(`/employees/${id}`),
          api.get('/departments'),
        ]);
        if (active) {
          setEmployee(empRes.data.data.employee);
          setDepartments(deptRes.data.data || []);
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

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const res = await api.put(`/employees/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(`${res.data.data.full_name} updated successfully.`, 'Changes Saved');
      navigate(`/employees/${id}`);
    } catch (err) {
      const apiErrors = err.response?.data?.errors || {};
      setServerErrors(apiErrors);
      toast.error(err.response?.data?.message || 'Failed to update employee.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading employee record..." />;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-in-up">
      <div>
        <Link
          to={`/employees/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-sky-400 mb-2 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Profile
        </Link>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Edit Employee: {employee?.full_name}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Update organizational assignment, compensation, or contact details.
        </p>
      </div>

      <EmployeeForm
        mode="edit"
        initialData={employee}
        departments={departments}
        serverErrors={serverErrors}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/employees/${id}`)}
      />
    </div>
  );
}
