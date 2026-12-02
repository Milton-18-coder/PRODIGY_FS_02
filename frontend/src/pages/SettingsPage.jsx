import { useEffect, useState } from 'react';
import {
  User,
  Lock,
  Sun,
  Moon,
  ShieldCheck,
  Loader2,
  Save,
  UserPlus,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/common/Avatar';
import Modal from '../components/common/Modal';

export default function SettingsPage() {
  const { admin, updateAdminState } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { toast } = useToast();

  const [profile, setProfile] = useState({
    name: admin?.name || '',
    email: admin?.email || '',
    job_title: admin?.job_title || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const [adminsList, setAdminsList] = useState([]);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    password: '',
    role: 'hr_admin',
    job_title: 'HR Administrator',
  });
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const isSuperAdmin = admin?.role === 'super_admin';

  useEffect(() => {
    if (admin) {
      setProfile({
        name: admin.name || '',
        email: admin.email || '',
        job_title: admin.job_title || '',
      });
    }
  }, [admin]);

  useEffect(() => {
    if (isSuperAdmin) {
      api
        .get('/auth/admins')
        .then((res) => setAdminsList(res.data.data || []))
        .catch(() => {});
    }
  }, [isSuperAdmin]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.email.trim()) {
      toast.error('Name and email are required.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', profile);
      updateAdminState(res.data.data);
      toast.success('Administrator profile updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.current_password || passwords.new_password.length < 8) {
      toast.error('Enter current password and a new password (min 8 chars).');
      return;
    }
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put('/auth/password', {
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
      toast.success('Password updated securely.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!newAdmin.name.trim() || !newAdmin.email.trim() || newAdmin.password.length < 8) {
      toast.error('Name, valid email, and password (8+ chars) are required.');
      return;
    }
    setCreatingAdmin(true);
    try {
      const res = await api.post('/auth/admins', newAdmin);
      setAdminsList((prev) => [...prev, res.data.data]);
      setAdminModalOpen(false);
      setNewAdmin({
        name: '',
        email: '',
        password: '',
        role: 'hr_admin',
        job_title: 'HR Administrator',
      });
      toast.success(`Administrator ${res.data.data.name} provisioned.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create administrator.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Workspace & Security Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your administrator account, visual theme, password, and RBAC access
        </p>
      </div>

      {/* Appearance / Dark Mode Card */}
      <div className="enterprise-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center shadow-md">
              {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Interface Theme ({isDark ? 'Dark Mode' : 'Light Mode'})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between crisp daylight surfaces and deep-navy nocturnal mode.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => isDark && toggleTheme(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                !isDark
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => !isDark && toggleTheme(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                isDark
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
          </div>
        </div>
      </div>

      {/* Profile & Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSaveProfile} className="enterprise-card p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Avatar name={admin?.name} src={admin?.avatar_url} size="md" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <User className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                Administrator Profile
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                Role: {admin?.role?.replace('_', ' ')}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className="enterprise-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
              className="enterprise-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Job Title
            </label>
            <input
              type="text"
              value={profile.job_title}
              onChange={(e) => setProfile((p) => ({ ...p, job_title: e.target.value }))}
              className="enterprise-input"
            />
          </div>

          <button type="submit" disabled={savingProfile} className="enterprise-btn-primary w-full">
            {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Profile</span>
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="enterprise-card p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Security & Password
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hashed with bcrypt (12 salt rounds)
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={passwords.current_password}
              onChange={(e) => setPasswords((p) => ({ ...p, current_password: e.target.value }))}
              className="enterprise-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              New Password (min 8 characters)
            </label>
            <input
              type="password"
              value={passwords.new_password}
              onChange={(e) => setPasswords((p) => ({ ...p, new_password: e.target.value }))}
              className="enterprise-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={passwords.confirm_password}
              onChange={(e) => setPasswords((p) => ({ ...p, confirm_password: e.target.value }))}
              className="enterprise-input"
            />
          </div>

          <button type="submit" disabled={savingPassword} className="enterprise-btn-secondary w-full">
            {savingPassword ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* Super Admin RBAC Console */}
      {isSuperAdmin && (
        <div className="enterprise-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                Role-Based Access Control (Administrators)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Super Admin privilege: manage authorized HR administrators
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="enterprise-btn-primary py-2 text-xs"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add Admin
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {adminsList.map((adm) => (
              <div key={adm.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar name={adm.name} size="sm" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{adm.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {adm.email} • {adm.job_title}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-sky-300 border border-blue-200/70 dark:border-blue-500/30">
                  {adm.role?.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={adminModalOpen}
        title="Provision Administrator"
        subtitle="Create a new JWT-authenticated admin account."
        onClose={() => !creatingAdmin && setAdminModalOpen(false)}
      >
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              value={newAdmin.name}
              onChange={(e) => setNewAdmin((p) => ({ ...p, name: e.target.value }))}
              className="enterprise-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              value={newAdmin.email}
              onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))}
              className="enterprise-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Role
              </label>
              <select
                value={newAdmin.role}
                onChange={(e) => setNewAdmin((p) => ({ ...p, role: e.target.value }))}
                className="enterprise-input"
              >
                <option value="hr_admin">HR Admin</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Job Title
              </label>
              <input
                type="text"
                value={newAdmin.job_title}
                onChange={(e) => setNewAdmin((p) => ({ ...p, job_title: e.target.value }))}
                className="enterprise-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Initial Password (8+ characters) *
            </label>
            <input
              type="password"
              value={newAdmin.password}
              onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))}
              className="enterprise-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAdminModalOpen(false)}
              className="enterprise-btn-secondary py-2"
            >
              Cancel
            </button>
            <button type="submit" disabled={creatingAdmin} className="enterprise-btn-primary py-2">
              {creatingAdmin && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
