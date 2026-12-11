import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import {
  Activity,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  Filter,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import {
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUser,
} from '../services/authService';

const AVATAR_CLASSES = ['avatar--blue', 'avatar--coral', 'avatar--gold', 'avatar--indigo', 'avatar--sky'];
const PAGE_SIZE = 5;

function formatJoinedDate(iso) {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { admin } = useOutletContext() || {};

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(() =>
    location.state?.notification
      ? { type: 'success', text: location.state.notification }
      : null
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Modal state: null | { mode: 'edit' | 'view' | 'delete', user: object }
  const [modalState, setModalState] = useState(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState('Participant');
  const [formStatus, setFormStatus] = useState('Active');
  const [formError, setFormError] = useState('');
  const [isMutating, setIsMutating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await fetchAdminUsers();
      setUsers(
        rows.map((u, idx) => ({
          id: u.id,
          name: u.full_name || u.email,
          email: u.email,
          role: u.role || (u.is_staff ? 'Admin' : 'Participant'),
          isStaff: Boolean(u.is_staff),
          status: u.is_active ? 'Active' : 'Inactive',
          createdOn: formatJoinedDate(u.date_joined),
          avatarClass: AVATAR_CLASSES[idx % AVATAR_CLASSES.length],
        }))
      );
    } catch (err) {
      if (err.isAuthError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setBanner({ type: 'error', text: err.message || 'Unable to load users.' });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Clear router state notification after capturing it so refresh doesn't repeat
  useEffect(() => {
    if (location.state?.notification) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const totalCount = users.length;
  const activeCount = users.filter((u) => u.status === 'Active').length;
  const inactiveCount = users.filter((u) => u.status === 'Inactive').length;

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedUsers = filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleReset = () => {
    setSearchQuery('');
    setRoleFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  const openEditModal = (user) => {
    setFormName(user.name);
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormStatus(user.status);
    setFormError('');
    setModalState({ mode: 'edit', user });
  };

  const openViewModal = (user) => {
    setModalState({ mode: 'view', user });
  };

  const openDeleteModal = (user) => {
    setFormError('');
    setModalState({ mode: 'delete', user });
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (isMutating || modalState?.mode !== 'edit' || !modalState.user) return;

    const trimmedName = formName.trim();
    const trimmedEmail = formEmail.trim();
    if (!trimmedName || !trimmedEmail) {
      setFormError('Please enter both name and email address.');
      return;
    }

    setIsMutating(true);
    setFormError('');
    try {
      await updateAdminUser(modalState.user.id, {
        full_name: trimmedName,
        email: trimmedEmail,
        is_active: formStatus === 'Active',
        is_staff: formRole === 'Admin',
      });
      setModalState(null);
      setBanner({ type: 'success', text: 'User updated successfully.' });
      await loadUsers();
    } catch (err) {
      if (err.isAuthError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      const firstFieldErr =
        err.fieldErrors?.email?.[0] ||
        err.fieldErrors?.full_name?.[0] ||
        err.message;
      setFormError(firstFieldErr || 'Unable to update user.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (isMutating || !modalState?.user) return;
    setIsMutating(true);
    setFormError('');
    try {
      await deleteAdminUser(modalState.user.id);
      setModalState(null);
      setBanner({ type: 'success', text: 'User deleted successfully.' });
      await loadUsers();
    } catch (err) {
      if (err.isAuthError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setFormError(err.message || 'Unable to delete user.');
    } finally {
      setIsMutating(false);
    }
  };

  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <AdminLayout admin={admin}>
      <div className="dash-content users-content">
        {/* Header + Desktop Date Pill */}
        <div className="users-header-row">
          <div className="users-header-left">
            <span className="users-header-badge" aria-hidden="true">
              <Users className="users-header-badge__icon" strokeWidth={1.8} />
            </span>
            <div>
              <h1 className="users-header-title">User Management</h1>
              <p className="users-header-subtitle">
                Manage administrator and participant accounts for the certificate portal.
              </p>
            </div>
          </div>

          <div className="dash-date-pill users-date-pill">
            <Calendar className="dash-date-pill__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>{todayLabel}</span>
          </div>
        </div>

        {banner && (
          <div
            className={`add-user-banner add-user-banner--${banner.type}`}
            role={banner.type === 'error' ? 'alert' : 'status'}
          >
            {banner.text}
          </div>
        )}

        {/* 3-Column KPI Summary Row */}
        <section className="users-kpi-grid" aria-label="User summary statistics">
          <article className="kpi-card kpi-card--cream users-kpi-card">
            <div className="kpi-card__icon-wrap kpi-card__icon-wrap--gold" aria-hidden="true">
              <Users className="kpi-card__icon" strokeWidth={1.9} />
            </div>
            <div>
              <p className="kpi-card__value">{loading ? '—' : totalCount}</p>
              <p className="kpi-card__label">Total Users</p>
            </div>
          </article>

          <article className="kpi-card kpi-card--mint users-kpi-card">
            <div className="kpi-card__icon-wrap kpi-card__icon-wrap--green" aria-hidden="true">
              <UserCheck className="kpi-card__icon" strokeWidth={1.9} />
            </div>
            <div>
              <p className="kpi-card__value">{loading ? '—' : activeCount}</p>
              <p className="kpi-card__label">Active Users</p>
            </div>
          </article>

          <article className="kpi-card kpi-card--rose users-kpi-card">
            <div className="kpi-card__icon-wrap kpi-card__icon-wrap--red" aria-hidden="true">
              <UserX className="kpi-card__icon" strokeWidth={1.9} />
            </div>
            <div>
              <p className="kpi-card__value">{loading ? '—' : inactiveCount}</p>
              <p className="kpi-card__label">Inactive Users</p>
            </div>
          </article>
        </section>

        {/* Mobile Full-Width Add User Button */}
        <button
          type="button"
          className="users-mobile-add-btn"
          onClick={() => navigate('/admin/users/add')}
        >
          <Plus className="users-add-btn__icon" strokeWidth={2.3} aria-hidden="true" />
          <span>Add User</span>
        </button>

        {/* Search & Filter Toolbar */}
        <div className="users-toolbar">
          <div className="dash-search-wrap">
            <Search className="dash-search-wrap__icon" strokeWidth={1.9} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by Name, Email or Role..."
              aria-label="Search users"
              className="dash-search-input"
            />
          </div>

          <button
            type="button"
            className="dash-mobile-filter-btn"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            aria-label="Toggle user filters"
            aria-expanded={showMobileFilters}
          >
            <Filter className="dash-mobile-filter-btn__icon" strokeWidth={1.9} />
          </button>

          <div className={`users-filters ${showMobileFilters ? 'users-filters--open' : ''}`}>
            <div className="dash-select-wrap">
              <Layers className="dash-select-wrap__icon" strokeWidth={1.8} aria-hidden="true" />
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by role"
                className="dash-select"
              >
                <option value="All">All Roles</option>
                <option value="Admin">Admin</option>
                <option value="Participant">Participant</option>
              </select>
            </div>

            <div className="dash-select-wrap">
              <Activity className="dash-select-wrap__icon" strokeWidth={1.8} aria-hidden="true" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by status"
                className="dash-select"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button type="button" className="dash-reset-btn" onClick={handleReset}>
              <RotateCcw className="dash-reset-btn__icon" strokeWidth={1.9} aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              className="users-desktop-add-btn"
              onClick={() => navigate('/admin/users/add')}
            >
              <Plus className="users-add-btn__icon" strokeWidth={2.3} aria-hidden="true" />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Mobile User Cards */}
        <div className="users-mobile-list">
          {loading ? (
            <p className="users-empty-msg">Loading users...</p>
          ) : pagedUsers.length === 0 ? (
            <p className="users-empty-msg">No matching users found.</p>
          ) : (
            pagedUsers.map((u) => (
              <article key={u.id} className="mobile-user-card">
                <span className={`participant-avatar ${u.avatarClass}`} aria-hidden="true">
                  {u.name.charAt(0).toUpperCase()}
                </span>
                <div className="mobile-user-card__info">
                  <h3 className="mobile-user-card__name">{u.name}</h3>
                  <p className="mobile-user-card__email">{u.email}</p>
                </div>
                <span className={`role-pill ${u.role === 'Admin' ? 'role-pill--admin' : 'role-pill--staff'}`}>
                  {u.role === 'Admin' ? (
                    <Crown className="role-pill__icon" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Shield className="role-pill__icon" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{u.role}</span>
                </span>
                <span
                  className={`user-status-pill ${
                    u.status === 'Active' ? 'user-status-pill--active' : 'user-status-pill--inactive'
                  }`}
                >
                  <span className="user-status-pill__dot" aria-hidden="true" />
                  <span>{u.status}</span>
                </span>
                <button
                  type="button"
                  className="mobile-participant-card__more"
                  onClick={() => openViewModal(u)}
                  aria-label={`View actions for ${u.name}`}
                >
                  <MoreHorizontal className="mobile-participant-card__more-icon" strokeWidth={2} />
                </button>
              </article>
            ))
          )}
        </div>

        {/* Desktop Users Table */}
        <div className="dash-table-wrap users-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>#</th>
                <th>User Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="users-table-empty">
                    Loading users...
                  </td>
                </tr>
              ) : pagedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="users-table-empty">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                pagedUsers.map((u, idx) => (
                  <tr key={u.id}>
                    <td className="dash-table__num">{(safePage - 1) * PAGE_SIZE + idx + 1}</td>
                    <td>
                      <div className="dash-table__name-cell">
                        <span className={`participant-avatar ${u.avatarClass}`} aria-hidden="true">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="dash-table__name">{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-pill ${u.role === 'Admin' ? 'role-pill--admin' : 'role-pill--staff'}`}>
                        {u.role === 'Admin' ? (
                          <Crown className="role-pill__icon" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Shield className="role-pill__icon" strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>{u.role}</span>
                      </span>
                    </td>
                    <td>
                      <span
                        className={`user-status-pill ${
                          u.status === 'Active' ? 'user-status-pill--active' : 'user-status-pill--inactive'
                        }`}
                      >
                        <span className="user-status-pill__dot" aria-hidden="true" />
                        <span>{u.status}</span>
                      </span>
                    </td>
                    <td>{u.createdOn}</td>
                    <td>
                      <div className="dash-table__actions">
                        <button
                          type="button"
                          className="dash-action-icon"
                          onClick={() => openViewModal(u)}
                          aria-label={`View ${u.name}`}
                        >
                          <Eye size={16} strokeWidth={1.9} />
                        </button>
                        <button
                          type="button"
                          className="dash-action-icon"
                          onClick={() => openEditModal(u)}
                          aria-label={`Edit ${u.name}`}
                        >
                          <Pencil size={16} strokeWidth={1.9} />
                        </button>
                        <button
                          type="button"
                          className="dash-action-icon dash-action-icon--danger"
                          onClick={() => openDeleteModal(u)}
                          aria-label={`Delete ${u.name}`}
                        >
                          <Trash2 size={16} strokeWidth={1.9} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Desktop Pagination */}
        <div className="dash-pagination">
          <p className="dash-pagination__info">
            Showing {filteredUsers.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1} &ndash;{' '}
            {Math.min(safePage * PAGE_SIZE, filteredUsers.length)} of {filteredUsers.length} users
          </p>
          <div className="dash-pagination__controls">
            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`page-btn ${safePage === pageNum ? 'page-btn--active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* User Modal (Edit / View / Delete) */}
      {modalState && (
        <div
          className="user-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isMutating) setModalState(null);
          }}
        >
          <div className="user-modal">
            <button
              type="button"
              className="user-modal__close"
              onClick={() => setModalState(null)}
              aria-label="Close modal"
              disabled={isMutating}
            >
              <X size={16} />
            </button>

            {modalState.mode === 'edit' && (
              <form className="user-modal__form" onSubmit={handleSaveUser} noValidate>
                <h2 className="user-modal__title">Edit User</h2>
                <div className="user-modal__field">
                  <label htmlFor="modal-user-name">User Name</label>
                  <input
                    id="modal-user-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Enter full name"
                  />
                </div>
                <div className="user-modal__field">
                  <label htmlFor="modal-user-email">Email</label>
                  <input
                    id="modal-user-email"
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>
                <div className="user-modal__row">
                  <div className="user-modal__field">
                    <label htmlFor="modal-user-role">Role</label>
                    <select
                      id="modal-user-role"
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value)}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Participant">Participant</option>
                    </select>
                  </div>
                  <div className="user-modal__field">
                    <label htmlFor="modal-user-status">Status</label>
                    <select
                      id="modal-user-status"
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                {formError && <p className="user-modal__error">{formError}</p>}
                <div className="user-modal__actions">
                  <button
                    type="button"
                    className="user-modal__cancel"
                    onClick={() => setModalState(null)}
                    disabled={isMutating}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="user-modal__save" disabled={isMutating}>
                    {isMutating ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {modalState.mode === 'view' && modalState.user && (
              <div className="user-modal__view">
                <h2 className="user-modal__title">User Details</h2>
                <div className="user-modal__detail-list">
                  <p><strong>Name:</strong> {modalState.user.name}</p>
                  <p><strong>Email:</strong> {modalState.user.email}</p>
                  <p><strong>Role:</strong> {modalState.user.role}</p>
                  <p><strong>Status:</strong> {modalState.user.status}</p>
                  <p><strong>Created On:</strong> {modalState.user.createdOn}</p>
                </div>
                <div className="user-modal__actions">
                  <button
                    type="button"
                    className="user-modal__cancel"
                    onClick={() => openEditModal(modalState.user)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="user-modal__save"
                    onClick={() => setModalState(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {modalState.mode === 'delete' && modalState.user && (
              <div className="user-modal__view">
                <h2 className="user-modal__title">Delete User</h2>
                <p className="user-modal__confirm-text">
                  Are you sure you want to remove <strong>{modalState.user.name}</strong>?
                </p>
                {formError && <p className="user-modal__error">{formError}</p>}
                <div className="user-modal__actions">
                  <button
                    type="button"
                    className="user-modal__cancel"
                    onClick={() => setModalState(null)}
                    disabled={isMutating}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="user-modal__delete"
                    onClick={handleConfirmDelete}
                    disabled={isMutating}
                  >
                    {isMutating ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
