import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { SYSTEM_MODULES } from '../types/auth';
import type { User, UserCreateInput } from '../types/auth';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Trash2, 
  X, 
  AlertCircle, 
  Lock, 
  CheckCircle2
} from 'lucide-react';

export const UserManagementPage: React.FC = () => {
  const [usersList, setUsersList] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<{ id: string; username: string } | null>(null);
  const [editingModulesUser, setEditingModulesUser] = useState<User | null>(null);
  const [editingModules, setEditingModules] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // New User Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('IT Operations');
  const [roleType, setRoleType] = useState<'standard' | 'custom'>('standard');
  const [standardRole, setStandardRole] = useState('OPERATIONS_MANAGER');
  const [customRoleTitle, setCustomRoleTitle] = useState('');
  const [selectedModules, setSelectedModules] = useState<string[]>(['dashboard', 'quotations']);

  const loadUsers = () => {
    const list = authService.getUsers();
    setUsersList(list);
  };

  useEffect(() => {
    loadUsers();
    void authService.fetchUsers().then(setUsersList);
  }, []);

  const handleModuleToggle = (moduleId: string) => {
    if (moduleId === 'dashboard') return; // Dashboard is default
    setSelectedModules((prev) => 
      prev.includes(moduleId) ? prev.filter((m) => m !== moduleId) : [...prev, moduleId]
    );
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const resolvedRole = roleType === 'custom' ? customRoleTitle.trim() : standardRole;

    if (!resolvedRole) {
      setFeedback({ type: 'error', message: 'Please specify a role title for the user.' });
      return;
    }

    try {
      const input: UserCreateInput = {
        name,
        username,
        email,
        password,
        department,
        role: resolvedRole,
        isCustomRole: roleType === 'custom',
        assignedModules: selectedModules,
      };

      await authService.createUser(input);
      setFeedback({ type: 'success', message: `Staff user "${username}" successfully created.` });
      
      // Reset form
      setName('');
      setUsername('');
      setEmail('');
      setPassword('');
      setCustomRoleTitle('');
      setRoleType('standard');
      setSelectedModules(['dashboard', 'quotations']);
      setIsModalOpen(false);
      loadUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create user.';
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleDeleteUser = (userId: string, targetUsername: string) => {
    setPendingDeleteUser({ id: userId, username: targetUsername });
  };

  const confirmDeleteUser = async () => {
    if (!pendingDeleteUser) return;
    try {
      await authService.deleteUser(pendingDeleteUser.id);
      setFeedback({ type: 'success', message: `User "${pendingDeleteUser.username}" removed.` });
      loadUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete user.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setPendingDeleteUser(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header section */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Administrator Security Controls</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Staff & User Management
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Create internal team members, set standard or custom job titles, and assign modular access rights.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm shadow-md shadow-blue-700/20 transition-all shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Staff User</span>
        </button>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="text-slate-500 hover:text-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs text-slate-500 font-medium">Registered Staff Users</p>
          <p className="text-2xl font-extrabold text-slate-900">{usersList.length}</p>
          <p className="text-[11px] text-slate-400">Authorized in Local Auth Store</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs text-slate-500 font-medium">Master Administrator</p>
          <p className="text-lg font-bold text-blue-700">Darshan262</p>
          <p className="text-[11px] text-emerald-600 font-medium">● Permanent Root Access</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-1">
          <p className="text-xs text-slate-500 font-medium">Configurable Modules</p>
          <p className="text-2xl font-extrabold text-slate-900">{SYSTEM_MODULES.length}</p>
          <p className="text-[11px] text-slate-400">Granular Role Permissions</p>
        </div>
      </div>

      {/* Users Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <h2 className="text-sm font-bold text-slate-900">Active Staff Directory</h2>
          </div>
          <span className="text-xs text-slate-500">{usersList.length} Accounts</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[10px]">
                <th className="py-3.5 px-6">Staff Member</th>
                <th className="py-3.5 px-4">Role Title</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Assigned Modules</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {usersList.map((u) => {
                const isMaster = u.username.toLowerCase() === 'darshan262';
                return (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    {/* User info */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm border border-blue-200">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{u.name}</span>
                            {isMaster && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[9px] font-extrabold uppercase">
                                Master
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">@{u.username} • {u.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-4 px-4">
                      <div className="flex flex-col items-start gap-1">
                        <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 border border-slate-200">
                          {u.role}
                        </span>
                        {u.isCustomRole && (
                          <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                            Custom Role
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Department */}
                    <td className="py-4 px-4 font-medium text-slate-600">
                      {u.department}
                    </td>

                    {/* Assigned Modules */}
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {u.assignedModules?.map((modId) => {
                          const def = SYSTEM_MODULES.find((m) => m.id === modId);
                          return (
                            <span 
                              key={modId}
                              className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 border border-slate-200 font-medium"
                            >
                              {def?.label || modId}
                            </span>
                          );
                        })}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right">
                      {isMaster ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium" title="Master Root Account is Protected">
                          <Lock className="w-3 h-3 text-slate-400" />
                          <span>Protected</span>
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingModulesUser(u);
                              setEditingModules(u.assignedModules || ['dashboard']);
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                          >
                            Modules
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.username)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE USER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 my-8 animate-fadeIn">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Create New Staff User</h3>
                <p className="text-xs text-slate-500 mt-0.5">Assign credentials, department, custom role, and accessible modules.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateUser} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vikram Joshi"
                    className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                {/* Username */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. vikram_cctv"
                    className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. vikram@chs-itsolutions.com"
                    className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Password *
                  </label>
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 font-mono"
                  />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. CCTV Surveillance & Cabling Team"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              {/* Role Type Selection (Standard vs Custom Role) */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Staff Role Assignment
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRoleType('standard')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        roleType === 'standard' ? 'bg-blue-700 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Predefined Role
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoleType('custom')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        roleType === 'custom' ? 'bg-blue-700 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      Custom Role
                    </button>
                  </div>
                </div>

                {roleType === 'standard' ? (
                  <div>
                    <select
                      value={standardRole}
                      onChange={(e) => setStandardRole(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-300 bg-white rounded-xl focus:outline-none focus:border-blue-600"
                    >
                      <option value="DIRECTOR">DIRECTOR (Executive Management)</option>
                      <option value="OPERATIONS_MANAGER">OPERATIONS_MANAGER (Operations & Projects)</option>
                      <option value="TECHNICAL_LEAD">TECHNICAL_LEAD (Engineering & Infrastructure)</option>
                      <option value="SALES_EXECUTIVE">SALES_EXECUTIVE (Estimates & Quotations)</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Enter Custom Role Title
                    </label>
                    <input
                      type="text"
                      required
                      value={customRoleTitle}
                      onChange={(e) => setCustomRoleTitle(e.target.value)}
                      placeholder="e.g. Senior Network Specialist, CCTV Field Engineer, Accounts Lead"
                      className="w-full px-3.5 py-2 text-xs border border-blue-300 bg-white rounded-xl focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                )}
              </div>

              {/* Module Permissions Assignment */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Assign Module Permissions
                </label>
                <p className="text-[11px] text-slate-500">
                  Select which modules this staff user can view and access in the workspace.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {SYSTEM_MODULES.map((mod) => {
                    const isChecked = selectedModules.includes(mod.id);
                    const isCore = mod.id === 'dashboard';
                    return (
                      <label
                        key={mod.id}
                        className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer select-none transition-colors ${
                          isChecked 
                            ? 'bg-blue-50/70 border-blue-300 text-blue-900' 
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isCore}
                          onChange={() => handleModuleToggle(mod.id)}
                          className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <p className="font-bold text-[11px]">{mod.label}</p>
                          <p className="text-[10px] text-slate-500">{mod.description}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-sm"
                >
                  Confirm & Create Staff User
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {editingModulesUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Assign Modules</h3>
                <p className="text-xs text-slate-500">
                  {editingModulesUser.name} (@{editingModulesUser.username})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingModulesUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {SYSTEM_MODULES.map((mod) => {
                const isChecked = editingModules.includes(mod.id);
                const isDashboard = mod.id === 'dashboard';
                return (
                  <label
                    key={mod.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer ${
                      isChecked ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isDashboard}
                      onChange={() => {
                        if (isDashboard) return;
                        setEditingModules((prev) =>
                          prev.includes(mod.id)
                            ? prev.filter((m) => m !== mod.id)
                            : [...prev, mod.id]
                        );
                      }}
                      className="mt-0.5 rounded text-blue-600"
                    />
                    <div>
                      <span className="font-bold text-slate-900 block">{mod.label}</span>
                      <span className="text-[11px] text-slate-500">{mod.description}</span>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingModulesUser(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await authService.updateUserModules(editingModulesUser.id, editingModules);
                    loadUsers();
                    setFeedback({
                      type: 'success',
                      message: `Updated modules for @${editingModulesUser.username}.`,
                    });
                    setEditingModulesUser(null);
                  } catch (err) {
                    setFeedback({
                      type: 'error',
                      message: err instanceof Error ? err.message : 'Failed to update modules.',
                    });
                  }
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
              >
                Save Modules
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!pendingDeleteUser}
        title="Remove Staff User"
        message={`Are you sure you want to remove user "${pendingDeleteUser?.username}"?`}
        confirmLabel="Remove User"
        onConfirm={confirmDeleteUser}
        onCancel={() => setPendingDeleteUser(null)}
      />

    </div>
  );
};
