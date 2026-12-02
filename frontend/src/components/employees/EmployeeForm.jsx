import { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Calendar,
  IndianRupee,
  MapPin,
  Upload,
  Trash2,
  Loader2,
  Save,
  Sparkles,
} from 'lucide-react';
import { resolveAssetUrl } from '../../api/axios';
import { validateEmployeeForm } from '../../utils/validators';
import Avatar from '../common/Avatar';

const DEFAULT_VALUES = {
  full_name: '',
  email: '',
  phone: '',
  gender: 'Male',
  date_of_birth: '',
  department_id: '',
  designation: '',
  joining_date: new Date().toISOString().slice(0, 10),
  employment_type: 'Full-Time',
  salary: '',
  address: '',
  status: 'Active',
};

export default function EmployeeForm({
  mode = 'create',
  initialData = null,
  departments = [],
  serverErrors = {},
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [errors, setErrors] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  useEffect(() => {
    if (initialData) {
      setValues({
        full_name: initialData.full_name || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        gender: initialData.gender || 'Male',
        date_of_birth: initialData.date_of_birth ? initialData.date_of_birth.slice(0, 10) : '',
        department_id: initialData.department_id ? String(initialData.department_id) : '',
        designation: initialData.designation || '',
        joining_date: initialData.joining_date ? initialData.joining_date.slice(0, 10) : '',
        employment_type: initialData.employment_type || 'Full-Time',
        salary: initialData.salary !== undefined ? String(initialData.salary) : '',
        address: initialData.address || '',
        status: initialData.status || 'Active',
      });
      setPhotoPreview(resolveAssetUrl(initialData.profile_photo));
      setPhotoFile(null);
      setRemovePhoto(false);
    }
  }, [initialData]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        profile_photo: 'Please upload a PNG, JPG, JPEG, or WEBP image.',
      }));
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        profile_photo: 'Profile photo must be under 3 MB.',
      }));
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.profile_photo;
      return next;
    });
    setPhotoFile(file);
    setRemovePhoto(false);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setRemovePhoto(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateEmployeeForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const formData = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      formData.append(k, v);
    });
    if (photoFile) {
      formData.append('profile_photo', photoFile);
    } else if (removePhoto) {
      formData.append('remove_photo', 'true');
    }

    onSubmit(formData);
  };

  const fieldError = (name) =>
    errors[name] ? (
      <p className="text-xs font-medium text-rose-500 mt-1">{errors[name]}</p>
    ) : null;

  const inputBorder = (name) =>
    errors[name] ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25' : '';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Top Identity & Photo Banner */}
      <div className="enterprise-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600 dark:text-sky-400" />
              Identity & Profile Photo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {mode === 'create'
                ? 'Employee ID will be generated automatically upon creation.'
                : `Editing personnel record ${initialData?.employee_id || ''}`}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/30">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-300">
              Employee ID
            </span>
            <span className="font-mono text-xs font-bold text-blue-900 dark:text-white">
              {mode === 'edit' ? initialData?.employee_id : 'AUTO (EMP-XXXX)'}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <Avatar
            src={photoPreview}
            name={values.full_name || 'New Employee'}
            size="xl"
            className="rounded-2xl"
          />

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="enterprise-btn-secondary cursor-pointer py-2 text-xs">
                <Upload className="h-3.5 w-3.5" />
                <span>{photoPreview ? 'Change Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {photoPreview && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/30 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-slate-400">
              PNG, JPG, or WEBP up to 3 MB. If omitted, a monogram badge is generated.
            </p>
            {fieldError('profile_photo')}
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="enterprise-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-sky-400 flex items-center justify-center">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Personal & Contact Information
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Required biographical and contact fields
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={values.full_name}
                onChange={handleChange('full_name')}
                placeholder="e.g. Ananya Iyer"
                className={`enterprise-input pl-10 ${inputBorder('full_name')}`}
              />
            </div>
            {fieldError('full_name')}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                value={values.email}
                onChange={handleChange('email')}
                placeholder="name@stratahr.io"
                className={`enterprise-input pl-10 ${inputBorder('email')}`}
              />
            </div>
            {fieldError('email')}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Phone Number <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="tel"
                value={values.phone}
                onChange={handleChange('phone')}
                placeholder="+91 98765 43210"
                className={`enterprise-input pl-10 ${inputBorder('phone')}`}
              />
            </div>
            {fieldError('phone')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Gender <span className="text-rose-500">*</span>
              </label>
              <select
                value={values.gender}
                onChange={handleChange('gender')}
                className={`enterprise-input ${inputBorder('gender')}`}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
              {fieldError('gender')}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={values.date_of_birth}
                onChange={handleChange('date_of_birth')}
                className={`enterprise-input ${inputBorder('date_of_birth')}`}
              />
              {fieldError('date_of_birth')}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Residential Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <textarea
                rows={2}
                value={values.address}
                onChange={handleChange('address')}
                placeholder="House/Flat No., Street, Locality, City, State, PIN Code"
                className={`enterprise-input pl-10 resize-none ${inputBorder('address')}`}
              />
            </div>
            {fieldError('address')}
          </div>
        </div>
      </div>

      {/* Role, Department & Compensation */}
      <div className="enterprise-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="h-8 w-8 rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Employment & Compensation
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Organizational placement, contract type, and salary
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Department <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <select
                value={values.department_id}
                onChange={handleChange('department_id')}
                className={`enterprise-input pl-10 ${inputBorder('department_id')}`}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>
            {fieldError('department_id')}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Designation / Role <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={values.designation}
              onChange={handleChange('designation')}
              placeholder="e.g. Senior Full-Stack Engineer"
              className={`enterprise-input ${inputBorder('designation')}`}
            />
            {fieldError('designation')}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Employment Type <span className="text-rose-500">*</span>
            </label>
            <select
              value={values.employment_type}
              onChange={handleChange('employment_type')}
              className={`enterprise-input ${inputBorder('employment_type')}`}
            >
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Contract">Contract</option>
              <option value="Intern">Intern</option>
            </select>
            {fieldError('employment_type')}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Joining Date <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="date"
                value={values.joining_date}
                onChange={handleChange('joining_date')}
                className={`enterprise-input pl-10 ${inputBorder('joining_date')}`}
              />
            </div>
            {fieldError('joining_date')}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Annual Salary (INR) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <IndianRupee className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="number"
                min="1"
                step="0.01"
                value={values.salary}
                onChange={handleChange('salary')}
                placeholder="125000"
                className={`enterprise-input pl-10 font-mono ${inputBorder('salary')}`}
              />
            </div>
            {fieldError('salary')}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Employee Status <span className="text-rose-500">*</span>
            </label>
            <select
              value={values.status}
              onChange={handleChange('status')}
              className={`enterprise-input ${inputBorder('status')}`}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            {fieldError('status')}
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="enterprise-btn-secondary"
        >
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="enterprise-btn-primary">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{mode === 'create' ? 'Creating Employee...' : 'Saving Changes...'}</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>{mode === 'create' ? 'Create Employee' : 'Save Modifications'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
