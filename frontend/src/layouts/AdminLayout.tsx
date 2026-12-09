import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  Cpu,
  FileSpreadsheet,
  GitCompare,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AdminLayout({ children, title }: { children: ReactNode; title: string }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState<boolean>(
    () => localStorage.getItem('naratika_sidebar_hidden') === 'true',
  );

  const toggleDesktopSidebar = () => {
    setSidebarHidden((prev) => {
      const next = !prev;
      localStorage.setItem('naratika_sidebar_hidden', String(next));
      return next;
    });
  };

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

      <aside
        className={`admin-sidebar ${drawerOpen ? 'admin-sidebar--open' : ''} ${
          sidebarHidden ? 'admin-sidebar--collapsed' : ''
        }`}
      >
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
                <span>Responden & Validasi</span>
              </Link>
            </div>
          )}

          {isAdmin && (
            <div className="admin-nav-section">
              <div className="admin-nav-heading">Pengaturan & AI</div>
              <Link
                to="/admin/gateways"
                className={navLinkClass('/admin/gateways')}
                onClick={() => setDrawerOpen(false)}
              >
                <Cpu size={17} />
                <span>AI Gateway</span>
              </Link>
            </div>
          )}

          {(isAdmin || user?.role === 'hitl_auditor') && (
            <div className="admin-nav-section">
              <div className="admin-nav-heading">Fase 2 · Audit Reliabilitas</div>
              <Link
                to="/admin/audit"
                className={navLinkClass('/admin/audit')}
                onClick={() => setDrawerOpen(false)}
              >
                <ShieldCheck size={17} />
                <span>Audit HITL</span>
              </Link>
              <Link
                to="/admin/insights"
                className={navLinkClass('/admin/insights')}
                onClick={() => setDrawerOpen(false)}
              >
                <BarChart3 size={17} />
                <span>Profil Market Insight</span>
              </Link>
              {isAdmin && (
                <Link
                  to="/admin/codebooks"
                  className={navLinkClass('/admin/codebooks')}
                  onClick={() => setDrawerOpen(false)}
                >
                  <BookOpen size={17} />
                  <span>Manajemen Codebook</span>
                </Link>
              )}
            </div>
          )}

          {(isAdmin ||
            user?.role === 'strategic_evaluator' ||
            user?.role === 'executive_approver') && (
            <div className="admin-nav-section">
              <div className="admin-nav-heading">Fase 3 · Panel Strategis</div>
              <Link
                to="/admin/baseline"
                className={navLinkClass('/admin/baseline')}
                onClick={() => setDrawerOpen(false)}
              >
                <Layers size={17} />
                <span>Shared Baseline</span>
              </Link>
              <Link
                to="/admin/strategic"
                className={navLinkClass('/admin/strategic')}
                onClick={() => setDrawerOpen(false)}
              >
                <GitCompare size={17} />
                <span>Panel Dual-Mode</span>
              </Link>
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
            <button
              type="button"
              className="admin-desktop-toggle-btn"
              onClick={toggleDesktopSidebar}
              aria-label={sidebarHidden ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'}
              title={sidebarHidden ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'}
            >
              {sidebarHidden ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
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
