import React, { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ExternalLink,
  Eye,
  FileEdit,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  RotateCcw,
  Search,
  Send,
  UserPlus,
  Users,
  UsersRound,
} from 'lucide-react';
import { cmsApi } from '../../api/cmsApi';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/leads', label: 'Leads / Applications', icon: UserPlus },
  { to: '/admin/page-content', label: 'Page Content', icon: FileEdit },
  { to: '/admin/sections', label: 'Sections', icon: Layers },
  { to: '/admin/trainers', label: 'Trainers', icon: Users },
  { to: '/admin/community', label: 'Student Community', icon: UsersRound },
  {
    to: '/admin/testimonials',
    label: 'Student Testimonials',
    icon: MessageSquareQuote,
  },
  { to: '/admin/schedule', label: 'Learning Schedule', icon: CalendarDays },
  { to: '/admin/faqs', label: 'FAQ', icon: HelpCircle },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { to: '/admin/seo', label: 'SEO Settings', icon: Search },
  { to: '/admin/settings', label: 'Website Settings', icon: Globe },
];

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasDrafts, setHasDrafts] = useState(false);
  const [publishingAll, setPublishingAll] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');

  const refreshDraftStatus = useCallback(async () => {
    try {
      const ov = await cmsApi.getOverview();
      setHasDrafts(Boolean(ov.hasUnpublishedChanges));
    } catch {
      // ignore transient error
    }
  }, []);

  useEffect(() => {
    refreshDraftStatus();
    setSidebarOpen(false);
  }, [location.pathname, refreshDraftStatus]);

  const handlePublishAll = async () => {
    setPublishingAll(true);
    setBannerMsg('');
    try {
      await cmsApi.publishAll();
      setHasDrafts(false);
      setBannerMsg('All draft changes published to the live website.');
      setTimeout(() => setBannerMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to publish changes.');
    } finally {
      setPublishingAll(false);
    }
  };

  const handleDiscardAll = async () => {
    if (
      !window.confirm(
        'Discard all unpublished section & settings drafts and revert to the live published version?'
      )
    ) {
      return;
    }
    try {
      await cmsApi.discardAllDrafts();
      setHasDrafts(false);
      setBannerMsg('Unpublished drafts discarded.');
      window.location.reload();
    } catch (err) {
      alert(err.message || 'Failed to discard drafts.');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to)
    ) || NAV_ITEMS[0];

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div>
          <div className="admin-sidebar__brand">
            <p className="admin-sidebar__logo">QUEST CENTER</p>
            <p className="admin-sidebar__tag">
              CMS Admin &bull; {admin?.name || admin?.username}
            </p>
          </div>

          <nav className="admin-nav" aria-label="Admin Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `admin-nav__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div>
          <button
            type="button"
            className="admin-nav__link admin-nav__link--logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle admin menu"
            >
              <Menu size={18} />
            </button>
            <h1 className="admin-topbar__title">{currentNav.label}</h1>
            {hasDrafts && (
              <span className="adm-badge adm-badge--draft">
                Unpublished Drafts
              </span>
            )}
          </div>

          <div className="admin-topbar__actions">
            <a
              href="/preview"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn--outline adm-btn--sm"
            >
              <Eye size={14} />
              <span>Preview Draft</span>
            </a>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn--ghost adm-btn--sm"
            >
              <ExternalLink size={14} />
              <span>Live Site</span>
            </a>

            {hasDrafts && (
              <button
                type="button"
                className="adm-btn adm-btn--ghost adm-btn--sm"
                onClick={handleDiscardAll}
              >
                <RotateCcw size={14} />
                <span>Discard Drafts</span>
              </button>
            )}

            <button
              type="button"
              className="adm-btn adm-btn--primary adm-btn--sm"
              onClick={handlePublishAll}
              disabled={publishingAll}
            >
              <Send size={14} />
              <span>
                {publishingAll ? 'Publishing...' : 'Publish Changes'}
              </span>
            </button>
          </div>
        </header>

        <div className="admin-content">
          {bannerMsg && (
            <div className="adm-alert adm-alert--success">{bannerMsg}</div>
          )}
          <Outlet context={{ refreshDraftStatus }} />
        </div>
      </div>
    </div>
  );
}
