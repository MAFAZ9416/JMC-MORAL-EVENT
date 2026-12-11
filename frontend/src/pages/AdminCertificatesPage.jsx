import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Award,
  Calendar,
  Download,
  Infinity as InfinityIcon,
  Info,
  User,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import CertificateTemplatePreview from '../components/CertificateTemplatePreview';
import { generateAdminCertificate } from '../services/authService';

export default function AdminCertificatesPage() {
  const navigate = useNavigate();
  const { admin } = useOutletContext() || {};
  const [participantName, setParticipantName] = useState('');
  const [generatedName, setGeneratedName] = useState('');
  const [errorText, setErrorText] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isGenerating) return;

    const trimmed = participantName.trim();
    if (!trimmed) {
      setErrorText("Please enter participant's full name.");
      return;
    }

    setErrorText('');
    setStatusNote('');
    setIsGenerating(true);

    try {
      await generateAdminCertificate(trimmed);
      setGeneratedName(trimmed);
      setStatusNote(`Certificate PDF generated and downloaded for "${trimmed}".`);
    } catch (err) {
      if (err.isAuthError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setErrorText(err.message || 'Unable to generate certificate.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreviewClick = () => {
    const trimmed = participantName.trim();
    if (trimmed) {
      setGeneratedName(trimmed);
      setErrorText('');
    }
  };

  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <AdminLayout mainClassName="cert-page-main" admin={admin}>
      <div className="dash-content cert-content">
        {/* Header + Desktop Date Pill */}
        <div className="cert-header-row">
          <div className="cert-header-left">
            <span className="cert-header-badge" aria-hidden="true">
              <Award className="cert-header-badge__icon" strokeWidth={1.9} />
            </span>
            <div>
              <h1 className="cert-header-title">Certificate Generator</h1>
              <p className="cert-header-subtitle">
                Generate and download participation certificates for any number of participants.
              </p>
            </div>
          </div>

          <div className="dash-date-pill cert-date-pill">
            <Calendar className="dash-date-pill__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>{todayLabel}</span>
          </div>
        </div>

        {/* Main 2-column Desktop / Stacked Mobile Workspace */}
        <div className="cert-workspace">
          <div className="cert-preview-col">
            <CertificateTemplatePreview
              generatedName={generatedName}
              onPreviewClick={handlePreviewClick}
            />
          </div>

          <div className="cert-form-col">
            <form className="cert-form-card" onSubmit={handleSubmit} noValidate>
              <div className="cert-form__field">
                <label className="cert-form__label" htmlFor="cert-participant-name">
                  <User className="cert-form__label-icon" strokeWidth={1.8} aria-hidden="true" />
                  <span>Participant Full Name</span>
                  <span className="cert-form__required" aria-hidden="true">*</span>
                </label>
                <input
                  id="cert-participant-name"
                  name="participantName"
                  type="text"
                  required
                  value={participantName}
                  onChange={(e) => {
                    setParticipantName(e.target.value);
                    if (errorText) setErrorText('');
                    if (statusNote) setStatusNote('');
                  }}
                  placeholder="Enter participant's full name"
                  className="cert-form__input"
                />
                {errorText && (
                  <p className="cert-form__error" role="alert">
                    {errorText}
                  </p>
                )}
              </div>

              <button type="submit" className="cert-form__submit" disabled={isGenerating}>
                <Download className="cert-form__submit-icon" strokeWidth={2.1} aria-hidden="true" />
                <span>
                  {isGenerating ? 'Generating PDF...' : 'Generate & Download Certificate'}
                </span>
              </button>

              <div className="cert-unlimited-box">
                <InfinityIcon className="cert-unlimited-box__icon" strokeWidth={2.2} aria-hidden="true" />
                <p className="cert-unlimited-box__text">
                  Admin can generate and download <strong>unlimited</strong> certificates for
                  participants.
                </p>
              </div>

              {statusNote && (
                <p className="cert-form__status" role="status">
                  {statusNote}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Desktop Bottom Note Bar */}
        <div className="cert-note-bar" role="note">
          <Info className="cert-note-bar__icon" strokeWidth={1.9} aria-hidden="true" />
          <p className="cert-note-bar__text">
            <span className="cert-note-bar__lead">Note :</span> This will generate a Participation
            Certificate for{' '}
            <span className="cert-note-bar__event">
              REALIZE YOURSELF 2027 (உன்னை உணர்).
            </span>
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
