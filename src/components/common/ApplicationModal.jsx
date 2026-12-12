import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  X,
} from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { useApplicationModal } from '../../context/ApplicationModalContext';
import './ApplicationModal.css';

const EDUCATION_OPTIONS = [
  '12th Pass',
  'Diploma',
  'B.Com',
  'BBA',
  'BA',
  'BCA',
  'B.Sc',
  'MBA / PGDM',
  'Graduate',
  'Postgraduate',
  'Other',
];

const INDIAN_PHONE_RE = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  education: '',
  message: '',
};

/**
 * Premium popup lead generation form for Quest Center's Free HRM Course.
 * Validates all fields client-side, submits to /api/public/leads, and
 * displays a confirmation state upon success.
 */
export function ApplicationModal() {
  const modalCtx = useApplicationModal();
  const isOpen = Boolean(modalCtx?.isOpen);
  const sourceCta = modalCtx?.sourceCta || '';
  const closeModal = modalCtx?.closeModal || (() => {});

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const firstInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setSubmitError('');
      const timer = setTimeout(() => {
        firstInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmitted(false);
    setErrors({});
    setSubmitError('');
    setForm(INITIAL_FORM);
    closeModal();
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const cleanPhone = form.phone.trim().replace(/[\s-]/g, '');
    if (!INDIAN_PHONE_RE.test(cleanPhone)) {
      nextErrors.phone =
        'Enter a valid 10-digit Indian mobile number (optional +91).';
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.education) {
      nextErrors.education = 'Please select your education.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      await cmsApi.submitLead({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        education: form.education,
        message: form.message.trim(),
        sourceCta,
      });
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(
        err.message || 'Unable to submit your application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="app-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="app-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="app-modal-glow" aria-hidden="true" />

        <button
          type="button"
          className="app-modal-close"
          onClick={handleClose}
          aria-label="Close application form"
        >
          <X size={18} strokeWidth={2.2} />
        </button>

        {submitted ? (
          <div className="app-modal-success">
            <span className="app-modal-success__icon" aria-hidden="true">
              <CheckCircle2 size={34} strokeWidth={2.1} />
            </span>
            <h2 id="app-modal-heading" className="app-modal-success__title">
              Application Submitted Successfully!
            </h2>
            <p className="app-modal-success__desc">
              Thank you for your interest in Quest Center&apos;s HRM course.
              We&apos;ve received your details.
            </p>
            <button
              type="button"
              className="app-modal-done-btn"
              onClick={handleClose}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="app-modal-header">
              <span className="app-modal-badge" aria-hidden="true">
                <GraduationCap size={20} strokeWidth={2.1} />
              </span>
              <h2 id="app-modal-heading" className="app-modal-title">
                Start Your HR Career Journey
              </h2>
              <p className="app-modal-subtitle">
                Interested in learning Human Resources? Apply for Quest
                Center&apos;s free HRM course by sharing your details below.
              </p>
            </div>

            <form
              className="app-modal-form"
              onSubmit={handleSubmit}
              noValidate
            >
              {submitError && (
                <div className="app-modal-alert" role="alert">
                  {submitError}
                </div>
              )}

              <div className="app-field">
                <label htmlFor="lead-full-name" className="app-label">
                  Full Name <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={firstInputRef}
                  id="lead-full-name"
                  type="text"
                  className={`app-input ${errors.fullName ? 'is-invalid' : ''}`}
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, fullName: e.target.value }));
                    if (errors.fullName)
                      setErrors((er) => ({ ...er, fullName: '' }));
                  }}
                  required
                />
                {errors.fullName && (
                  <span className="app-error" role="alert">
                    {errors.fullName}
                  </span>
                )}
              </div>

              <div className="app-field">
                <label htmlFor="lead-phone" className="app-label">
                  Phone Number <span aria-hidden="true">*</span>
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  className={`app-input ${errors.phone ? 'is-invalid' : ''}`}
                  placeholder="Enter your mobile number"
                  value={form.phone}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, phone: e.target.value }));
                    if (errors.phone) setErrors((er) => ({ ...er, phone: '' }));
                  }}
                  required
                />
                {errors.phone && (
                  <span className="app-error" role="alert">
                    {errors.phone}
                  </span>
                )}
              </div>

              <div className="app-field">
                <label htmlFor="lead-email" className="app-label">
                  Email Address <span aria-hidden="true">*</span>
                </label>
                <input
                  id="lead-email"
                  type="email"
                  className={`app-input ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, email: e.target.value }));
                    if (errors.email) setErrors((er) => ({ ...er, email: '' }));
                  }}
                  required
                />
                {errors.email && (
                  <span className="app-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="app-field">
                <label htmlFor="lead-education" className="app-label">
                  Education <span aria-hidden="true">*</span>
                </label>
                <select
                  id="lead-education"
                  className={`app-input app-select ${
                    errors.education ? 'is-invalid' : ''
                  }`}
                  value={form.education}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, education: e.target.value }));
                    if (errors.education)
                      setErrors((er) => ({ ...er, education: '' }));
                  }}
                  required
                >
                  <option value="">Select your education</option>
                  {EDUCATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors.education && (
                  <span className="app-error" role="alert">
                    {errors.education}
                  </span>
                )}
              </div>

              <div className="app-field">
                <label htmlFor="lead-message" className="app-label">
                  Message
                </label>
                <textarea
                  id="lead-message"
                  className="app-input app-textarea"
                  placeholder="Tell us about your interest in the HRM course"
                  value={form.message}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, message: e.target.value }))
                  }
                />
              </div>

              <button
                type="submit"
                className="app-submit-btn"
                disabled={submitting}
              >
                <span className="app-submit-btn__text">
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </span>
                <span className="app-submit-btn__circle" aria-hidden="true">
                  {submitting ? (
                    <Loader2 size={16} className="app-spin" />
                  ) : (
                    <ArrowRight size={16} strokeWidth={2.2} />
                  )}
                </span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
