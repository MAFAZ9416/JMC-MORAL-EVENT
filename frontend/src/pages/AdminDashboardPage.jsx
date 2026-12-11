import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  Clock,
  Crown,
  Download,
  Eye,
  Filter,
  GraduationCap,
  LayoutGrid,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { fetchAdminDashboard } from '../services/authService';

const AVATAR_CLASSES = ['avatar--blue', 'avatar--coral', 'avatar--gold', 'avatar--indigo', 'avatar--sky'];
const PAGE_SIZE = 5;

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { admin } = useOutletContext() || {};
  const [stats, setStats] = useState({
    total_participants: 0,
    certificates_generated: 0,
    certificates_downloaded: 0,
    pending_generation: 0,
  });
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAdminDashboard()
      .then((data) => {
        if (!active) return;
        setStats(
          data.stats || {
            total_participants: 0,
            certificates_generated: 0,
            certificates_downloaded: 0,
            pending_generation: 0,
          }
        );
        setParticipants(
          (data.participants || []).map((p, idx) => ({
            id: p.id,
            initial: (p.name || 'P').charAt(0).toUpperCase(),
            avatarClass: AVATAR_CLASSES[idx % AVATAR_CLASSES.length],
            name: p.name,
            email: p.email,
            college: 'Jamal Mohamed College',
            department: 'Participant',
            certificateStatus: p.certificate_status,
            downloadStatus: p.download_status,
          }))
        );
        setErrorText('');
      })
      .catch((err) => {
        if (!active) return;
        if (err.isAuthError) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setErrorText(err.message || 'Unable to load dashboard data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const filteredParticipants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return participants.filter((p) => {
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.email.toLowerCase().includes(query) ||
        p.college.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === 'All' ||
        p.certificateStatus === statusFilter ||
        p.downloadStatus === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [participants, searchQuery, statusFilter]);

  const displayedParticipants = filteredParticipants.slice(0, PAGE_SIZE);

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('All');
  };

  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <AdminLayout admin={admin}>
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
                Welcome, <span>{admin?.full_name ? admin.full_name.split(' ')[0] : 'Admin'}</span>
              </h1>
              <h1 className="dash-welcome-title-desktop">Dashboard</h1>
              <p className="dash-welcome-subtitle">Certificate Management Portal</p>
            </div>
          </div>

          <div className="dash-date-pill">
            <Calendar className="dash-date-pill__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>{todayLabel}</span>
          </div>
        </div>

        {errorText && (
          <div className="add-user-banner add-user-banner--error" role="alert">
            {errorText}
          </div>
        )}

        {/* KPI Summary Cards */}
        <section className="dash-kpi-grid" aria-label="Summary statistics">
          <article className="kpi-card kpi-card--cream">
            <div className="kpi-card__icon-wrap kpi-card__icon-wrap--gold" aria-hidden="true">
              <Users className="kpi-card__icon" strokeWidth={1.9} />
            </div>
            <div>
              <p className="kpi-card__value">{loading ? '—' : stats.total_participants}</p>
              <p className="kpi-card__label">Total Participants</p>
            </div>
          </article>

          <article className="kpi-card kpi-card--mint">
            <div className="kpi-card__icon-wrap kpi-card__icon-wrap--green" aria-hidden="true">
              <Award className="kpi-card__icon" strokeWidth={1.9} />
            </div>
            <div>
              <p className="kpi-card__value">{loading ? '—' : stats.certificates_generated}</p>
              <p className="kpi-card__label">Certificates Generated</p>
            </div>
          </article>

          <article className="kpi-card kpi-card--blue">
            <div className="kpi-card__icon-wrap kpi-card__icon-wrap--blue" aria-hidden="true">
              <Download className="kpi-card__icon" strokeWidth={1.9} />
            </div>
            <div>
              <p className="kpi-card__value">{loading ? '—' : stats.certificates_downloaded}</p>
              <p className="kpi-card__label">Certificates Downloaded</p>
            </div>
          </article>

          <article className="kpi-card kpi-card--rose">
            <div className="kpi-card__icon-wrap kpi-card__icon-wrap--red" aria-hidden="true">
              <Clock className="kpi-card__icon" strokeWidth={1.9} />
            </div>
            <div>
              <p className="kpi-card__value">{loading ? '—' : stats.pending_generation}</p>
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

            <button
              type="button"
              className="dash-view-all-btn"
              onClick={() => navigate('/admin/users')}
            >
              <span>View All</span>
              <ArrowRight className="dash-view-all-btn__icon" strokeWidth={2} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="dash-add-btn"
              onClick={() => navigate('/admin/users/add')}
            >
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
                placeholder="Search by Name or Email..."
                aria-label="Search participants"
                className="dash-search-input"
              />
            </div>

            <button
              type="button"
              className="dash-mobile-filter-btn"
              onClick={handleReset}
              aria-label="Reset participant filters"
            >
              <Filter className="dash-mobile-filter-btn__icon" strokeWidth={1.9} />
            </button>

            <div className="dash-desktop-filters">
              <div className="dash-select-wrap">
                <GraduationCap className="dash-select-wrap__icon" strokeWidth={1.8} aria-hidden="true" />
                <select aria-label="Institution" className="dash-select" defaultValue="JMC">
                  <option value="JMC">Jamal Mohamed College</option>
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
            {loading ? (
              <p className="users-empty-msg">Loading participants...</p>
            ) : displayedParticipants.length === 0 ? (
              <p className="users-empty-msg">No participants found.</p>
            ) : (
              displayedParticipants.slice(0, 3).map((p) => {
                const mobileStatus =
                  p.downloadStatus === 'Downloaded' ? 'Downloaded' : p.certificateStatus;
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
                      <p className="mobile-participant-card__meta">{p.email}</p>
                    </div>
                    <span className={badgeClass}>
                      {mobileStatus === 'Downloaded' && (
                        <Download className="status-pill__icon" strokeWidth={2} />
                      )}
                      {mobileStatus === 'Generated' && (
                        <Award className="status-pill__icon" strokeWidth={2} />
                      )}
                      {mobileStatus === 'Not Generated' && (
                        <Clock className="status-pill__icon" strokeWidth={2} />
                      )}
                      <span>{mobileStatus}</span>
                    </span>
                    <button
                      type="button"
                      className="mobile-participant-card__more"
                      onClick={() => navigate('/admin/users')}
                      aria-label={`Manage ${p.name}`}
                    >
                      <MoreHorizontal className="mobile-participant-card__more-icon" strokeWidth={2} />
                    </button>
                  </article>
                );
              })
            )}
          </div>

          {/* Desktop Participants Table */}
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Participant Name</th>
                  <th>Email</th>
                  <th>College Name</th>
                  <th>Certificate Status</th>
                  <th>Download Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="users-table-empty">
                      Loading participants...
                    </td>
                  </tr>
                ) : displayedParticipants.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="users-table-empty">
                      No participants found.
                    </td>
                  </tr>
                ) : (
                  displayedParticipants.map((p, index) => (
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
                      <td>{p.email}</td>
                      <td>{p.college}</td>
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
                          <button
                            type="button"
                            className="dash-action-icon"
                            onClick={() => navigate('/admin/users')}
                            aria-label={`View ${p.name}`}
                          >
                            <Eye size={16} strokeWidth={1.9} />
                          </button>
                          <button
                            type="button"
                            className="dash-action-icon"
                            onClick={() => navigate('/admin/certificates')}
                            aria-label={`Generate certificate for ${p.name}`}
                          >
                            <Download size={16} strokeWidth={1.9} />
                          </button>
                          <button
                            type="button"
                            className="dash-action-icon"
                            onClick={() => navigate('/admin/users')}
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil size={16} strokeWidth={1.9} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Desktop Footer Info */}
          <div className="dash-pagination">
            <p className="dash-pagination__info">
              Showing {displayedParticipants.length} of {filteredParticipants.length} participants
            </p>
            <button
              type="button"
              className="dash-view-all-btn"
              onClick={() => navigate('/admin/users')}
            >
              <span>Manage All Users</span>
              <ArrowRight className="dash-view-all-btn__icon" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
