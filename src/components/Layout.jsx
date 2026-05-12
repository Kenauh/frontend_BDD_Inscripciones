import { NavLink, useLocation } from 'react-router-dom'

const NAV = [
  {
    section: 'Principal',
    items: [
      { to: '/',              icon: '◈', label: 'Dashboard' },
      { to: '/inscripciones', icon: '✦', label: 'Inscripciones' },
    ],
  },
  {
    section: 'Catálogos',
    items: [
      { to: '/alumnos',  icon: '◉', label: 'Alumnos' },
      { to: '/maestros', icon: '◎', label: 'Maestros' },
      { to: '/materias', icon: '▣', label: 'Materias' },
      { to: '/grupos',   icon: '⊞', label: 'Grupos' },
    ],
  },
]

const PAGE_TITLES = {
  '/':              'Dashboard',
  '/alumnos':       'Gestión de Alumnos',
  '/maestros':      'Gestión de Maestros',
  '/materias':      'Catálogo de Materias',
  '/grupos':        'Oferta Académica',
  '/inscripciones': 'Sistema de Inscripciones',
}

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] || 'Sistema'

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">🎓</div>
          <div className="brand-text">
            <span className="brand-title">UniSystem</span>
            <span className="brand-sub">Inscripciones</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ section, items }) => (
            <div key={section}>
              <p className="nav-section-label">{section}</p>
              {items.map(({ to, icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                  <span className="nav-icon">{icon}</span>
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Año en el fondo del sidebar */}
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--navy-700)' }}>
          <p style={{ fontSize: '.72rem', color: 'var(--navy-400)', fontWeight: 500 }}>
            Ciclo Escolar Activo
          </p>
          <p style={{ fontSize: '.87rem', color: 'var(--navy-200)', fontWeight: 700 }}>
            2025-1
          </p>
        </div>
      </aside>

      {/* ── Área Principal ── */}
      <div className="main-content">
        <header className="topbar">
          <h1 className="topbar-title">{title}</h1>
          <div className="topbar-breadcrumb">
            <span>UniSystem</span>
            <span>›</span>
            <span style={{ color: 'var(--navy-900)', fontWeight: 600 }}>{title}</span>
          </div>
        </header>

        <div className="page-wrapper">
          {children}
        </div>
      </div>
    </div>
  )
}
