import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  Filter,
  Home,
  Layers,
  LogOut,
  Menu,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Shield,
  Trash2,
  User,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import collegeBuildingImg from '../assets/college-building.jpg';
import CollegeHeader from '../components/CollegeHeader';
import { LaurelWreath, MandalaPattern } from '../components/CollegeIllustrations';

const INITIAL_MOCK_USERS = [
  {
    id: 1,
    name: 'Mohammed Mafaz T.S',
    email: 'mafaz@jmc.edu.in',
    role: 'Admin',
    status: 'Active',
    createdOn: '20 Nov 2026',
    avatarClass: 'avatar--blue',
  },
  {
    id: 2,
    name: 'Ahamed Asfar T.S',
    email: 'asfar@jmc.edu.in',
    role: 'Staff',
    status: 'Active',
    createdOn: '18 Nov 2026',
    avatarClass: 'avatar--coral',
  },
  {
    id: 3,
    name: 'Suhail Rahman',
    email: 'suhail@jmc.edu.in',
    role: 'Staff',
    status: 'Inactive',
    createdOn: '15 Nov 2026',
    avatarClass: 'avatar--gold',
  },
  {
    id: 4,
    name: 'Fahad Hussain',
    email: 'fahad@jmc.edu.in',
    role: 'Admin',
    status: 'Active',
    createdOn: '12 Nov 2026',
    avatarClass: 'avatar--indigo',
  },
  {
    id: 5,
    name: 'Rizwan Ahmed',
    email: 'rizwan@jmc.edu.in',
    role: 'Staff',
    status: 'Inactive',
    createdOn: '10 Nov 2026',
    avatarClass: 'avatar--sky',
  },
  {
    id: 6,
    name: 'Imran Khan',
    email: 'imran@jmc.edu.in',
    role: 'Staff',
    status: 'Active',
    createdOn: '08 Nov 2026',
    avatarClass: 'avatar--blue',
  },
];

const AVATAR_CLASSES = ['avatar--blue', 'avatar--coral', 'avatar--gold', 'avatar--indigo', 'avatar--sky'];
const PAGE_SIZE = 5;

export default function AdminUsersPage() {
  const [users, setUsers] = useState(INITIAL_MOCK_USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Modal state: null | { mode: 'add' | 'edit' | 'view' | 'delete', user?: object }
  const [modalState, setModalState] = useState(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState('Staff');
  const [formStatus, setFormStatus] = useState('Active');
  const [formError, setFormError] = useState('');

  const navigateTo = (hash) => {
    window.location.hash = hash;
  };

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

  const openAddModal = () => {
    setFormName('');
    setFormEmail('');
    setFormRole('Staff');
    setFormStatus('Active');
    setFormError('');
    setModalState({ mode: 'add' });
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
    setModalState({ mode: 'delete', user });
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const trimmedEmail = formEmail.trim();
    if (!trimmedName || !trimmedEmail) {
      setFormError('Please enter both name and email address.');
      return;
    }

    if (modalState?.mode === 'add') {
      const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
      const newUser = {
        id: nextId,
        name: trimmedName,
        email: trimmedEmail,
        role: formRole,
        status: formStatus,
        createdOn: '30 Nov 2026',
        avatarClass: AVATAR_CLASSES[nextId % AVATAR_CLASSES.length],
      };
      setUsers((prev) => [newUser, ...prev]);
      setCurrentPage(1);
    } else if (modalState?.mode === 'edit' && modalState.user) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === modalState.user.id
            ? { ...u, name: trimmedName, email: trimmedEmail, role: formRole, status: formStatus }
            : u
        )
      );
    }

    setModalState(null);
  };

  const handleConfirmDelete = () => {
    if (modalState?.user) {
      setUsers((prev) => prev.filter((u) => u.id !== modalState.user.id));
    }
    setModalState(null);
  };

  return (
    <div className="admin-dash">
      {/* Desktop Left Sidebar */}
      <aside className="dash-sidebar" aria-label="Admin navigation">
        <MandalaPattern className="dash-sidebar__mandala" />

        <div className="dash-sidebar__brand">
          <p className="dash-sidebar__college">JAMAL MOHAMED</p>
          <p className="dash-sidebar__college">COLLEGE</p>
          <p className="dash-sidebar__status">( A U T O N O M O U S )</p>
          <div className="dash-sidebar__city-row">
            <span className="dash-sidebar__city-line" />
            <span className="dash-sidebar__city">TIRUCHIRAPPALLI</span>
            <span className="dash-sidebar__city-line" />
          </div>

          <div className="dash-sidebar__event">
            <LaurelWreath side="left" className="dash-sidebar__laurel" />
            <div className="dash-sidebar__event-text">
              <span className="dash-sidebar__realize">REALIZE</span>
              <span className="dash-sidebar__yourself">YOURSELF</span>
              <div className="dash-sidebar__year-row">
                <span className="dash-sidebar__year-line" />
                <span className="dash-sidebar__year">2 0 2 7</span>
                <span className="dash-sidebar__year-line" />
              </div>
            </div>
            <LaurelWreath side="right" className="dash-sidebar__laurel" />
          </div>

          <div className="dash-sidebar__panel-pill">
            <Crown className="dash-sidebar__crown" strokeWidth={2} aria-hidden="true" />
            <span>Admin Panel</span>
          </div>
        </div>

        <nav className="dash-sidebar__nav">
          <button
            type="button"
            className="dash-nav-item"
            onClick={() => navigateTo('#/admin/dashboard')}
          >
            <Home className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className="dash-nav-item"
            onClick={() => navigateTo('#/admin/certificates')}
          >
            <Award className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button type="button" className="dash-nav-item dash-nav-item--active">
            <Users className="dash-nav-item__icon" strokeWidth={2} aria-hidden="true" />
            <span>User Management</span>
          </button>

          <div className="dash-sidebar__divider" aria-hidden="true" />

          <button type="button" className="dash-nav-item">
            <Settings className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            className="dash-nav-item"
            onClick={() => navigateTo('#/admin')}
          >
            <LogOut className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </nav>

        <svg
          className="dash-sidebar__ribbon"
          viewBox="0 0 220 50"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-10,48 C65,36 140,12 225,4"
            fill="none"
            stroke="#D9B059"
            strokeWidth="5"
            opacity="0.7"
          />
        </svg>
      </aside>

      {/* Main Content */}
      <div className="dash-main">
        <header className="dash-hero">
          <img
            src={collegeBuildingImg}
            alt="Jamal Mohamed College campus building"
            className="dash-hero__img"
          />
          <div className="dash-hero__overlay" aria-hidden="true" />

          <div className="dash-topbar">
            <button type="button" className="dash-topbar__menu-btn" aria-label="Open menu">
              <Menu className="dash-topbar__menu-icon" strokeWidth={2} />
            </button>

            <div className="dash-topbar__mobile-college">
              <CollegeHeader />
            </div>

            <div className="dash-topbar__actions">
              <button type="button" className="dash-bell-btn" aria-label="Notifications">
                <Bell className="dash-bell-btn__icon" strokeWidth={1.9} />
                <span className="dash-bell-btn__dot" aria-hidden="true" />
              </button>
              <button type="button" className="dash-account-btn" aria-label="Admin profile">
                <span className="dash-account-btn__circle">
                  <User className="dash-account-btn__icon" strokeWidth={1.8} />
                </span>
                <span className="dash-account-btn__label">Admin</span>
                <ChevronDown className="dash-account-btn__chevron" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="dash-hero__mobile-branding">
            <div className="dash-hero__lockup">
              <LaurelWreath side="left" className="dash-hero__laurel" />
              <div className="dash-hero__event-text">
                <span className="dash-hero__realize">REALIZE</span>
                <span className="dash-hero__yourself">YOURSELF</span>
                <div className="dash-hero__year-row">
                  <span className="dash-hero__year-line" />
                  <span className="dash-hero__year">2 0 2 7</span>
                  <span className="dash-hero__year-line" />
                </div>
              </div>
              <LaurelWreath side="right" className="dash-hero__laurel" />
            </div>
            <div className="dash-hero__panel-pill">
              <Crown className="dash-hero__crown" strokeWidth={2} aria-hidden="true" />
              <span>Admin Panel</span>
            </div>
          </div>

          <svg
            className="dash-hero__wave dash-hero__wave--mobile"
            viewBox="0 0 390 42"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0,14 C120,42 270,42 390,14 L390,42 L0,42 Z" fill="#0C1C2F" />
            <path d="M0,14 C120,42 270,42 390,14" fill="none" stroke="#D9B059" strokeWidth="2.5" />
          </svg>

          <svg
            className="dash-hero__wave dash-hero__wave--desktop"
            viewBox="0 0 1100 54"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0,36 C320,56 760,48 1100,4 L1100,54 L0,54 Z" fill="#0C1C2F" />
            <path d="M0,36 C320,56 760,48 1100,4" fill="none" stroke="#D9B059" strokeWidth="2.5" />
          </svg>
        </header>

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
                  Manage admin and staff users for the certificate portal.
                </p>
              </div>
            </div>

            <div className="dash-date-pill users-date-pill">
              <Calendar className="dash-date-pill__icon" strokeWidth={1.8} aria-hidden="true" />
              <span>Sun, 30 Nov 2026</span>
            </div>
          </div>

          {/* 3-Column KPI Summary Row */}
          <section className="users-kpi-grid" aria-label="User summary statistics">
            <article className="kpi-card kpi-card--cream users-kpi-card">
              <div className="kpi-card__icon-wrap kpi-card__icon-wrap--gold" aria-hidden="true">
                <Users className="kpi-card__icon" strokeWidth={1.9} />
              </div>
              <div>
                <p className="kpi-card__value">{totalCount}</p>
                <p className="kpi-card__label">Total Users</p>
              </div>
            </article>

            <article className="kpi-card kpi-card--mint users-kpi-card">
              <div className="kpi-card__icon-wrap kpi-card__icon-wrap--green" aria-hidden="true">
                <UserCheck className="kpi-card__icon" strokeWidth={1.9} />
              </div>
              <div>
                <p className="kpi-card__value">{activeCount}</p>
                <p className="kpi-card__label">Active Users</p>
              </div>
            </article>

            <article className="kpi-card kpi-card--rose users-kpi-card">
              <div className="kpi-card__icon-wrap kpi-card__icon-wrap--red" aria-hidden="true">
                <UserX className="kpi-card__icon" strokeWidth={1.9} />
              </div>
              <div>
                <p className="kpi-card__value">{inactiveCount}</p>
                <p className="kpi-card__label">Inactive Users</p>
              </div>
            </article>
          </section>

          {/* Mobile Full-Width Add User Button */}
          <button
            type="button"
            className="users-mobile-add-btn"
            onClick={openAddModal}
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
                  <option value="Staff">Staff</option>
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

              <button type="button" className="users-desktop-add-btn" onClick={openAddModal}>
                <Plus className="users-add-btn__icon" strokeWidth={2.3} aria-hidden="true" />
                <span>Add User</span>
              </button>
            </div>
          </div>

          {/* Mobile User Cards */}
          <div className="users-mobile-list">
            {pagedUsers.length === 0 ? (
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
                  <span className={`user-status-pill ${u.status === 'Active' ? 'user-status-pill--active' : 'user-status-pill--inactive'}`}>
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
                {pagedUsers.length === 0 ? (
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
                        <span className={`user-status-pill ${u.status === 'Active' ? 'user-status-pill--active' : 'user-status-pill--inactive'}`}>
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

        {/* Mobile Bottom Navigation */}
        <nav className="dash-bottom-nav" aria-label="Mobile navigation">
          <button
            type="button"
            className="dash-bottom-nav__item"
            onClick={() => navigateTo('#/admin/dashboard')}
          >
            <Home className="dash-bottom-nav__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className="dash-bottom-nav__item"
            onClick={() => navigateTo('#/admin/certificates')}
          >
            <Award className="dash-bottom-nav__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button type="button" className="dash-bottom-nav__item dash-bottom-nav__item--active">
            <Users className="dash-bottom-nav__icon" strokeWidth={2} aria-hidden="true" />
            <span>Users</span>
          </button>
        </nav>
      </div>

      {/* Frontend-Only User Modal (Add / Edit / View / Delete) */}
      {modalState && (
        <div
          className="user-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalState(null);
          }}
        >
          <div className="user-modal">
            <button
              type="button"
              className="user-modal__close"
              onClick={() => setModalState(null)}
              aria-label="Close modal"
            >
              <X size={16} />
            </button>

            {(modalState.mode === 'add' || modalState.mode === 'edit') && (
              <form className="user-modal__form" onSubmit={handleSaveUser} noValidate>
                <h2 className="user-modal__title">
                  {modalState.mode === 'add' ? 'Add User' : 'Edit User'}
                </h2>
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
                      <option value="Staff">Staff</option>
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
                  >
                    Cancel
                  </button>
                  <button type="submit" className="user-modal__save">
                    {modalState.mode === 'add' ? 'Add User' : 'Save Changes'}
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
                    className="user-modal__danger"
                    onClick={() => openDeleteModal(modalState.user)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}

            {modalState.mode === 'delete' && modalState.user && (
              <div className="user-modal__view">
                <h2 className="user-modal__title">Remove User?</h2>
                <p className="user-modal__confirm-text">
                  Remove <strong>{modalState.user.name}</strong> from the mock user list?
                </p>
                <div className="user-modal__actions">
                  <button
                    type="button"
                    className="user-modal__cancel"
                    onClick={() => setModalState(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="user-modal__danger"
                    onClick={handleConfirmDelete}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
