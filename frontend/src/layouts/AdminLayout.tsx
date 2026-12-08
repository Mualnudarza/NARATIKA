import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AdminLayout({ children, title }: { children: ReactNode; title: string }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAdmin = user?.role === 'researcher_admin';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = (path: string) => {
    const active = location.pathname === path;
    return `admin-nav-link ${active ? 'admin-nav-link--active' : ''}`;
  };

  return (
    <div className="admin-shell">
      {drawerOpen && (
        <div
          className="admin-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${drawerOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar-brand">
          <Link to="/admin" className="admin-brand-link" onClick={() => setDrawerOpen(false)}>
            <span className="admin-brand-mark">N</span>
            <span className="admin-brand-text">NARATIKA</span>
          </Link>
          <button
            type="button"
            className="admin-mobile-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="admin-nav">
          <div className="admin-nav-section">
            <div className="admin-nav-heading">Ringkasan</div>
            <Link to="/admin" className={navLinkClass('/admin')} onClick={() => setDrawerOpen(false)}>
              <LayoutDashboard size={17} />
              <span>Alur Kerja & Status</span>
            </Link>
          </div>

          {isAdmin && (
            <div className="admin-nav-section">
              <div className="admin-nav-heading">Fase 1 · Pengelolaan Survei</div>
              <Link
                to="/admin/forms"
                className={navLinkClass('/admin/forms')}
                onClick={() => setDrawerOpen(false)}
              >
                <ClipboardList size={17} />
                <span>Pengelolaan Form</span>
              </Link>
              <Link
                to="/admin/hygiene"
                className={navLinkClass('/admin/hygiene')}
                onClick={() => setDrawerOpen(false)}
              >
                <FileSpreadsheet size={17} />
                <span>Data Hygiene & Kuota</span>
              </Link>
              <div className="admin-quick-links">
                <a href="/s/batu" target="_blank" rel="noreferrer" className="admin-quick-link">
                  <span>/s/batu</span>
                  <ExternalLink size={12} />
                </a>
                <a href="/s/blitar" target="_blank" rel="noreferrer" className="admin-quick-link">
                  <span>/s/blitar</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          )}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <div className="admin-user-name">{user?.name}</div>
            <div className="admin-user-role">{user?.role}</div>
          </div>
          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className="admin-main-col">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu"
            >
              <Menu size={18} />
            </button>
            <h1 className="admin-topbar-title">{title}</h1>
          </div>
          <span className="sp-badge-muted">{user?.unit_jabatan || user?.role}</span>
        </header>

        <main className="admin-workspace">{children}</main>
      </div>
    </div>
  );
}
