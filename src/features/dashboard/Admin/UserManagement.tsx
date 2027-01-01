import { useEffect, useState, type FormEvent } from "react";
import {
  adminUsersAPI,
  type AdminUser,
  type CreateUserData,
  type ManagedUserRole,
  type UpdateUserData,
} from "../../../services/api";
import { useAuth } from "../../../services/auth.guard";

const roles: ManagedUserRole[] = [
  "admin",
  "director",
  "registrar",
  "teacher",
  "accountant",
];

type UserForm = {
  staffId: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: ManagedUserRole;
  phone: string;
  isActive: boolean;
};

const emptyForm: UserForm = {
  staffId: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  role: "accountant",
  phone: "",
  isActive: true,
};

function getErrorMessage(error: unknown, fallback = "Unable to complete the user request.") {
  const apiError = error as {
    response?: { status?: number; data?: { detail?: string; message?: string } };
  };
  return apiError.response?.data?.detail
    || apiError.response?.data?.message
    || (apiError.response?.status === 404
      ? "The user-management API was not found. Restart the School Backend, then retry."
      : fallback);
}

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    adminUsersAPI.getAll()
      .then((result) => {
        if (active) setUsers(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(getErrorMessage(
            error,
            "Unable to load users. If the backend was updated, restart it and retry."
          ));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const openCreateForm = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setFormError(null);
    setNotice(null);
    setModalOpen(true);
  };

  const openEditForm = (managedUser: AdminUser) => {
    setEditingUser(managedUser);
    setForm({
      staffId: managedUser.staffId,
      firstName: managedUser.firstName,
      lastName: managedUser.lastName,
      email: managedUser.email,
      password: "",
      role: managedUser.role,
      phone: managedUser.phone || "",
      isActive: managedUser.isActive,
    });
    setFormError(null);
    setNotice(null);
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    setNotice(null);

    const sharedData = {
      staffId: form.staffId.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      role: form.role,
      phone: form.phone.trim() || undefined,
    };

    try {
      if (editingUser) {
        const updateData: UpdateUserData = {
          ...sharedData,
          isActive: form.isActive,
          ...(form.password ? { newPassword: form.password } : {}),
        };
        const updatedUser = await adminUsersAPI.update(editingUser.id, updateData);
        setUsers((current) => current.map((item) => item.id === updatedUser.id ? updatedUser : item));
        setNotice("User updated successfully.");
      } else {
        const createData: CreateUserData = {
          ...sharedData,
          password: form.password,
        };
        const createdUser = await adminUsersAPI.create(createData);
        setUsers((current) => [...current, createdUser].sort((a, b) =>
          a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName)
        ));
        setNotice("User created successfully.");
      }
      setModalOpen(false);
    } catch (error: unknown) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (managedUser: AdminUser) => {
    if (!window.confirm(`Delete ${managedUser.firstName} ${managedUser.lastName}'s account? This cannot be undone.`))
      return;

    setLoadError(null);
    setNotice(null);
    try {
      await adminUsersAPI.remove(managedUser.id);
      setUsers((current) => current.filter((item) => item.id !== managedUser.id));
      setNotice("User deleted successfully.");
    } catch (error: unknown) {
      setLoadError(getErrorMessage(error));
    }
  };

  const isCurrentUser = (managedUser: AdminUser) =>
    String(currentUser?.id) === String(managedUser.id);
  const isEditingCurrentUser = editingUser !== null && isCurrentUser(editingUser);

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-sm font-medium text-slate-500">Administrator tools</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage administrator, director, registrar, teacher, and accountant accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <span aria-hidden="true">+</span> Create User
        </button>
      </section>

      {notice && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {loadError && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError(null);
              setReloadToken((token) => token + 1);
            }}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Managed Accounts</h2>
          <p className="mt-1 text-sm text-slate-500">{users.length} accounts</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">User</th>
                <th className="px-5 py-3 font-semibold">Staff ID</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">Loading users...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">No managed user accounts found.</td></tr>
              ) : users.map((managedUser) => (
                <tr key={managedUser.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="font-medium text-slate-900">
                      {managedUser.firstName} {managedUser.lastName}
                      {isCurrentUser(managedUser) && <span className="ml-2 text-xs font-normal text-slate-400">You</span>}
                    </div>
                    <div className="mt-0.5 text-slate-500">{managedUser.email}</div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{managedUser.staffId}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700">
                      {managedUser.role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${managedUser.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {managedUser.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEditForm(managedUser)}
                      className="rounded-md px-2.5 py-1.5 font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(managedUser)}
                      disabled={isCurrentUser(managedUser)}
                      className="ml-1 rounded-md px-2.5 py-1.5 font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                      title={isCurrentUser(managedUser) ? "You cannot delete your own account" : undefined}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-form-title"
            className="my-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="user-form-title" className="text-xl font-bold text-slate-900">
                  {editingUser ? "Edit User" : "Create User"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {isEditingCurrentUser
                    ? "Your own admin role and account access cannot be changed here."
                    : "Only the five authorized account roles can be assigned here."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close user form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Staff ID
                  <input required maxLength={50} value={form.staffId} onChange={(event) => setForm({ ...form, staffId: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Role
                  <select
                    value={form.role}
                    disabled={isEditingCurrentUser}
                    onChange={(event) => {
                      const role = roles.find((candidate) => candidate === event.target.value);
                      if (role) setForm({ ...form, role });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 capitalize font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                  >
                    {roles.map((role) => <option key={role} value={role} className="capitalize">{role}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  First name
                  <input required maxLength={100} value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Last name
                  <input required maxLength={100} value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Email
                  <input required type="email" maxLength={150} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-slate-700">
                  Phone
                  <input maxLength={50} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                </label>
                {!editingUser && (
                  <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                    Temporary password
                    <input required type="password" minLength={6} maxLength={100} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
                    <span className="block text-xs font-normal text-slate-500">At least 6 characters.</span>
                  </label>
                )}
                {editingUser && (
                  <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                    Reset password (optional)
                    <input
                      type="password"
                      minLength={6}
                      maxLength={100}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={(event) => setForm({ ...form, password: event.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    />
                    <span className="block text-xs font-normal text-slate-500">
                      Leave blank to keep the current password. If entered, use at least 6 characters.
                    </span>
                  </label>
                )}
                {editingUser && (
                  <label className="flex items-center gap-3 self-end rounded-lg border border-slate-200 p-3 text-sm text-slate-700 sm:col-span-2">
                    <input type="checkbox" checked={form.isActive} disabled={isEditingCurrentUser} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50" />
                    Account is active and can sign in
                  </label>
                )}
              </div>

              {formError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
                  {saving ? "Saving..." : editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
