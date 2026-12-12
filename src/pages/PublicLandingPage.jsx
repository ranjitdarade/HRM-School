import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cmsApi } from '../api/cmsApi';
import { Navbar } from '../components/Navbar/Navbar';
import { Footer } from '../components/Footer/Footer';
import { SeoHead } from '../components/cms/SeoHead';
import { SectionRenderer } from '../components/cms/SectionRenderer';
import { ApplicationModalProvider } from '../context/ApplicationModalContext';
import { ApplicationModal } from '../components/common/ApplicationModal';

/**
 * Renders the Quest Center HRM Landing Page from either published CMS data (mode="public")
 * or authenticated draft preview data (mode="preview").
 */
export function PublicLandingPage({ mode = 'public' }) {
  const [siteData, setSiteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const fetcher =
      mode === 'preview' ? cmsApi.getPreviewSite : cmsApi.getPublicSite;

    fetcher()
      .then((res) => {
        if (!cancelled) {
          setSiteData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load landing page content.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  const handlePublishFromPreview = async () => {
    setPublishing(true);
    try {
      await cmsApi.publishAll();
      window.location.href = '/';
    } catch (err) {
      alert(err.message || 'Publish failed.');
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#faf9fe',
          color: '#6222f2',
          fontWeight: 600,
        }}
      >
        Loading Quest Center HRM Course...
      </div>
    );
  }

  if (error || !siteData) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          padding: '24px',
          background: '#faf9fe',
          color: '#21242c',
        }}
      >
        <p style={{ fontWeight: 700, fontSize: '18px' }}>
          Unable to load page content
        </p>
        <p style={{ color: '#656b7b', fontSize: '14px' }}>{error}</p>
      </div>
    );
  }

  const { settings, sections, collections } = siteData;

  return (
    <ApplicationModalProvider>
      <div id="top">
        <SeoHead settings={settings} />
        <Navbar settings={settings} />

        <main>
          {sections.map((section) => (
            <SectionRenderer
              key={section.id}
              section={section}
              settings={settings}
              collections={collections}
            />
          ))}
        </main>

        <Footer settings={settings} />
        <ApplicationModal />

        {mode === 'preview' && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 2000,
            background: '#181826',
            color: '#ffffff',
            borderRadius: '9999px',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 16px 36px rgba(20, 18, 40, 0.35)',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <span
            style={{
              background: '#7c45fa',
              padding: '3px 10px',
              borderRadius: '9999px',
              fontSize: '11px',
            }}
          >
            Draft Preview
          </span>
          <Link
            to="/admin/sections"
            style={{ color: '#e2ddff', textDecoration: 'underline' }}
          >
            Back to Admin
          </Link>
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublishFromPreview}
            style={{
              background: '#ffffff',
              color: '#5d21f5',
              padding: '6px 14px',
              borderRadius: '9999px',
              fontWeight: 700,
              fontSize: '12px',
            }}
          >
            {publishing ? 'Publishing...' : 'Publish Live'}
          </button>
        </div>
      )}
      </div>
    </ApplicationModalProvider>
  );
}
