import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Download,
  Eye,
  Filter,
  GraduationCap,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  User,
  Users,
  ArrowRight,
} from 'lucide-react';
import collegeBuildingImg from '../assets/college-building.jpg';
import CollegeHeader from '../components/CollegeHeader';
import { LaurelWreath, MandalaPattern } from '../components/CollegeIllustrations';

const PARTICIPANTS_DATA = [
  {
    id: 1,
    initial: 'M',
    avatarClass: 'avatar--blue',
    name: 'Mohammed Mafaz T.S',
    regNo: '24BCA017',
    college: 'Jamal Mohamed College',
    department: 'BCA',
    certificateStatus: 'Generated',
    downloadStatus: 'Downloaded',
  },
  {
    id: 2,
    initial: 'A',
    avatarClass: 'avatar--coral',
    name: 'Ahamed Asfar T.S',
    regNo: '24BCA012',
    college: 'Jamal Mohamed College',
    department: 'BCA',
    certificateStatus: 'Generated',
    downloadStatus: 'Not Downloaded',
  },
  {
    id: 3,
    initial: 'S',
    avatarClass: 'avatar--gold',
    name: 'Suhail Rahman',
    regNo: '24BCA035',
    college: 'Jamal Mohamed College',
    department: 'BCA',
    certificateStatus: 'Not Generated',
    downloadStatus: null,
  },
  {
    id: 4,
    initial: 'F',
    avatarClass: 'avatar--indigo',
    name: 'Fahad Hussain',
    regNo: '24BCA041',
    college: 'Jamal Mohamed College',
    department: 'BCA',
    certificateStatus: 'Generated',
    downloadStatus: 'Downloaded',
  },
  {
    id: 5,
    initial: 'R',
    avatarClass: 'avatar--sky',
    name: 'Rizwan Ahmed',
    regNo: '24BCA050',
    college: 'Jamal Mohamed College',
    department: 'BCA',
    certificateStatus: 'Generated',
    downloadStatus: 'Not Downloaded',
  },
];

export default function AdminDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredParticipants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PARTICIPANTS_DATA.filter((p) => {
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.regNo.toLowerCase().includes(query) ||
        p.college.toLowerCase().includes(query);
      const matchesDept = departmentFilter === 'All' || p.department === departmentFilter;
      const matchesStatus =
        statusFilter === 'All' ||
        p.certificateStatus === statusFilter ||
        p.downloadStatus === statusFilter;
      return matchesQuery && matchesDept && matchesStatus;
    });
  }, [searchQuery, departmentFilter, statusFilter]);

  const handleReset = () => {
    setSearchQuery('');
    setDepartmentFilter('All');
    setStatusFilter('All');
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
          <button type="button" className="dash-nav-item dash-nav-item--active">
            <Home className="dash-nav-item__icon" strokeWidth={2} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button type="button" className="dash-nav-item">
            <Award className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button type="button" className="dash-nav-item">
            <Users className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>User Management</span>
          </button>

          <div className="dash-sidebar__divider" aria-hidden="true" />

          <button type="button" className="dash-nav-item">
            <Settings className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Settings</span>
          </button>
          <button type="button" className="dash-nav-item">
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
        {/* Mobile Top Hero + Desktop Top Campus Banner */}
        <header className="dash-hero">
          <img
            src={collegeBuildingImg}
            alt="Jamal Mohamed College campus building"
            className="dash-hero__img"
          />
          <div className="dash-hero__overlay" aria-hidden="true" />

          {/* Top Bar */}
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

          {/* Mobile-only Event Lockup inside Hero */}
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

          {/* Bottom Wave */}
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

        <div className="dash-content">
          {/* Welcome / Dashboard Title + Date Row */}
          <div className="dash-welcome-row">
            <div className="dash-welcome-left">
              <span className="dash-welcome-icon-mobile" aria-hidden="true">
                <Crown className="dash-welcome-crown" strokeWidth={1.8} />
              </span>
              <LayoutGrid className="dash-welcome-grid-desktop" strokeWidth={1.9} aria-hidden="true" />
              <div>
                <h1 className="dash-welcome-title-mobile">
                  Welcome, <span>Admin</span>
                </h1>
                <h1 className="dash-welcome-title-desktop">Dashboard</h1>
                <p className="dash-welcome-subtitle">Certificate Management Portal</p>
              </div>
            </div>

            <div className="dash-date-pill">
              <Calendar className="dash-date-pill__icon" strokeWidth={1.8} aria-hidden="true" />
              <span>Sun, 30 Nov 2026</span>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <section className="dash-kpi-grid" aria-label="Summary statistics">
            <article className="kpi-card kpi-card--cream">
              <div className="kpi-card__icon-wrap kpi-card__icon-wrap--gold" aria-hidden="true">
                <Users className="kpi-card__icon" strokeWidth={1.9} />
              </div>
              <div>
                <p className="kpi-card__value">428</p>
                <p className="kpi-card__label">Total Participants</p>
              </div>
            </article>

            <article className="kpi-card kpi-card--mint">
              <div className="kpi-card__icon-wrap kpi-card__icon-wrap--green" aria-hidden="true">
                <Award className="kpi-card__icon" strokeWidth={1.9} />
              </div>
              <div>
                <p className="kpi-card__value">412</p>
                <p className="kpi-card__label">Certificates Generated</p>
              </div>
            </article>

            <article className="kpi-card kpi-card--blue">
              <div className="kpi-card__icon-wrap kpi-card__icon-wrap--blue" aria-hidden="true">
                <Download className="kpi-card__icon" strokeWidth={1.9} />
              </div>
              <div>
                <p className="kpi-card__value">398</p>
                <p className="kpi-card__label">Certificates Downloaded</p>
              </div>
            </article>

            <article className="kpi-card kpi-card--rose">
              <div className="kpi-card__icon-wrap kpi-card__icon-wrap--red" aria-hidden="true">
                <Clock className="kpi-card__icon" strokeWidth={1.9} />
              </div>
              <div>
                <p className="kpi-card__value">16</p>
                <p className="kpi-card__label">Pending Generation</p>
              </div>
            </article>
          </section>

          {/* Participants Section */}
          <section className="dash-participants" aria-label="Participants">
            <div className="dash-section-header">
              <div className="dash-section-header__left">
                <Users className="dash-section-header__icon" strokeWidth={1.8} aria-hidden="true" />
                <h2 className="dash-section-header__title">Participants</h2>
                <span className="dash-section-header__line" aria-hidden="true" />
              </div>

              <button type="button" className="dash-view-all-btn">
                <span>View All</span>
                <ArrowRight className="dash-view-all-btn__icon" strokeWidth={2} aria-hidden="true" />
              </button>

              <button type="button" className="dash-add-btn">
                <Plus className="dash-add-btn__icon" strokeWidth={2.3} aria-hidden="true" />
                <span>Add Participant</span>
              </button>
            </div>

            {/* Search & Filters */}
            <div className="dash-toolbar">
              <div className="dash-search-wrap">
                <Search className="dash-search-wrap__icon" strokeWidth={1.9} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Name, Registration No. or College..."
                  aria-label="Search participants"
                  className="dash-search-input"
                />
              </div>

              <button type="button" className="dash-mobile-filter-btn" aria-label="Filter participants">
                <Filter className="dash-mobile-filter-btn__icon" strokeWidth={1.9} />
              </button>

              <div className="dash-desktop-filters">
                <div className="dash-select-wrap">
                  <GraduationCap className="dash-select-wrap__icon" strokeWidth={1.8} aria-hidden="true" />
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    aria-label="Filter by department"
                    className="dash-select"
                  >
                    <option value="All">All Departments</option>
                    <option value="BCA">BCA</option>
                  </select>
                </div>

                <div className="dash-select-wrap">
                  <Award className="dash-select-wrap__icon" strokeWidth={1.8} aria-hidden="true" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                    className="dash-select"
                  >
                    <option value="All">All Status</option>
                    <option value="Generated">Generated</option>
                    <option value="Not Generated">Not Generated</option>
                    <option value="Downloaded">Downloaded</option>
                  </select>
                </div>

                <button type="button" className="dash-reset-btn" onClick={handleReset}>
                  <RotateCcw className="dash-reset-btn__icon" strokeWidth={1.9} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Mobile Participant Cards */}
            <div className="dash-mobile-list">
              {filteredParticipants.slice(0, 3).map((p) => {
                const mobileStatus =
                  p.downloadStatus === 'Downloaded'
                    ? 'Downloaded'
                    : p.certificateStatus;
                const badgeClass =
                  mobileStatus === 'Not Generated'
                    ? 'status-pill status-pill--danger'
                    : 'status-pill status-pill--success';

                return (
                  <article key={p.id} className="mobile-participant-card">
                    <span className={`participant-avatar ${p.avatarClass}`} aria-hidden="true">
                      {p.initial}
                    </span>
                    <div className="mobile-participant-card__info">
                      <h3 className="mobile-participant-card__name">{p.name}</h3>
                      <p className="mobile-participant-card__meta">
                        {p.regNo} &nbsp;|&nbsp; {p.department}
                      </p>
                    </div>
                    <span className={badgeClass}>
                      {mobileStatus === 'Downloaded' && <Download className="status-pill__icon" strokeWidth={2} />}
                      {mobileStatus === 'Generated' && <Award className="status-pill__icon" strokeWidth={2} />}
                      {mobileStatus === 'Not Generated' && <Clock className="status-pill__icon" strokeWidth={2} />}
                      <span>{mobileStatus}</span>
                    </span>
                    <button type="button" className="mobile-participant-card__more" aria-label={`Actions for ${p.name}`}>
                      <MoreHorizontal className="mobile-participant-card__more-icon" strokeWidth={2} />
                    </button>
                  </article>
                );
              })}
            </div>

            {/* Desktop Participants Table */}
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Participant Name</th>
                    <th>Reg. No.</th>
                    <th>College Name</th>
                    <th>Department</th>
                    <th>Certificate Status</th>
                    <th>Download Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredParticipants.map((p, index) => (
                    <tr key={p.id}>
                      <td className="dash-table__num">{index + 1}</td>
                      <td>
                        <div className="dash-table__name-cell">
                          <span className={`participant-avatar ${p.avatarClass}`} aria-hidden="true">
                            {p.initial}
                          </span>
                          <span className="dash-table__name">{p.name}</span>
                        </div>
                      </td>
                      <td>{p.regNo}</td>
                      <td>{p.college}</td>
                      <td>{p.department}</td>
                      <td>
                        {p.certificateStatus === 'Generated' ? (
                          <span className="status-pill status-pill--success">
                            <Award className="status-pill__icon" strokeWidth={2} />
                            <span>Generated</span>
                          </span>
                        ) : (
                          <span className="status-pill status-pill--danger">
                            <Clock className="status-pill__icon" strokeWidth={2} />
                            <span>Not Generated</span>
                          </span>
                        )}
                      </td>
                      <td>
                        {p.downloadStatus === 'Downloaded' && (
                          <span className="status-pill status-pill--success">
                            <Download className="status-pill__icon" strokeWidth={2} />
                            <span>Downloaded</span>
                          </span>
                        )}
                        {p.downloadStatus === 'Not Downloaded' && (
                          <span className="status-pill status-pill--neutral">
                            <span>Not Downloaded</span>
                          </span>
                        )}
                        {!p.downloadStatus && <span className="dash-table__dash">—</span>}
                      </td>
                      <td>
                        <div className="dash-table__actions">
                          <button type="button" className="dash-action-icon" aria-label={`View ${p.name}`}>
                            <Eye size={16} strokeWidth={1.9} />
                          </button>
                          <button type="button" className="dash-action-icon" aria-label={`Download certificate for ${p.name}`}>
                            <Download size={16} strokeWidth={1.9} />
                          </button>
                          <button type="button" className="dash-action-icon" aria-label={`Edit ${p.name}`}>
                            <Pencil size={16} strokeWidth={1.9} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Desktop Pagination */}
            <div className="dash-pagination">
              <p className="dash-pagination__info">Showing 1 – 5 of 428 participants</p>
              <div className="dash-pagination__controls">
                <button type="button" className="page-btn" aria-label="Previous page">
                  <ChevronLeft size={15} />
                </button>
                <button type="button" className="page-btn page-btn--active">1</button>
                <button type="button" className="page-btn">2</button>
                <button type="button" className="page-btn">3</button>
                <span className="page-ellipsis">...</span>
                <button type="button" className="page-btn">86</button>
                <button type="button" className="page-btn" aria-label="Next page">
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="dash-bottom-nav" aria-label="Mobile navigation">
          <button type="button" className="dash-bottom-nav__item dash-bottom-nav__item--active">
            <Home className="dash-bottom-nav__icon" strokeWidth={2} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button type="button" className="dash-bottom-nav__item">
            <Award className="dash-bottom-nav__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button type="button" className="dash-bottom-nav__item">
            <Users className="dash-bottom-nav__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Users</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
