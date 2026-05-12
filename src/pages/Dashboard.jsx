import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { alumnosApi, maestrosApi, materiasApi, gruposApi } from '../api'

export default function Dashboard() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      alumnosApi.getAll(),
      maestrosApi.getAll(),
      materiasApi.getAll(),
      gruposApi.getAll(),
    ]).then(([alumnos, maestros, materias, grupos]) => {
      const gruposActivos = grupos.data?.filter(g => g.activo) || []
      const cupoTotal     = gruposActivos.reduce((s, g) => s + g.cupo_maximo, 0)
      const inscTotal     = gruposActivos.reduce((s, g) => s + g.cupo_actual, 0)
      setStats({
        alumnos:   alumnos.total || 0,
        maestros:  maestros.total || 0,
        materias:  materias.total || 0,
        grupos:    grupos.total || 0,
        ocupacion: cupoTotal > 0 ? Math.round((inscTotal / cupoTotal) * 100) : 0,
        inscripciones: inscTotal,
      })
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="loading-center">
      <div className="spinner" />
      <span>Cargando estadísticas…</span>
    </div>
  )

  const STATS = [
    { label: 'Alumnos Registrados', value: stats.alumnos,      icon: '◉', accent: 'amber', to: '/alumnos' },
    { label: 'Maestros Activos',    value: stats.maestros,     icon: '◎', accent: 'blue',  to: '/maestros' },
    { label: 'Materias en Catálogo',value: stats.materias,     icon: '▣', accent: 'green', to: '/materias' },
    { label: 'Grupos Ofertados',    value: stats.grupos,       icon: '⊞', accent: 'navy',  to: '/grupos' },
  ]

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bienvenido al Sistema</h1>
          <p className="page-subtitle">Resumen del ciclo escolar 2025-1</p>
        </div>
        <Link to="/inscripciones" className="btn btn-primary btn-lg">
          ✦ Ir a Inscripciones
        </Link>
      </div>

      {/* ── Stats ── */}
      <div className="stats-grid">
        {STATS.map(s => (
          <Link key={s.label} to={s.to} style={{ textDecoration: 'none' }}>
            <div className={`stat-card ${s.accent}`} style={{ cursor: 'pointer' }}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Ocupación general ── */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-title">Ocupación General de Grupos</h3>
          <span className="badge badge-amber">{stats.ocupacion}% ocupado</span>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ flex: 1, height: '12px', background: 'var(--slate-200)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${stats.ocupacion}%`,
                background: stats.ocupacion > 80 ? 'var(--red-500)' : stats.ocupacion > 50 ? 'var(--amber-500)' : 'var(--green-500)',
                borderRadius: '999px',
                transition: 'width 1s ease',
              }} />
            </div>
            <span style={{ fontSize: '.9rem', fontWeight: 700, minWidth: 60 }}>
              {stats.inscripciones} / {stats.alumnos * stats.grupos || '—'}
            </span>
          </div>
          <p style={{ fontSize: '.82rem', color: 'var(--color-text-muted)', marginTop: '.75rem' }}>
            {stats.inscripciones} inscripciones activas en {stats.grupos} grupos ofertados.
          </p>
        </div>
      </div>

      {/* ── Accesos Rápidos ── */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Accesos Rápidos</h3>
        </div>
        <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: '1rem' }}>
          {[
            { to: '/alumnos',       icon: '◉', label: 'Nuevo Alumno',    desc: 'Registrar alumno' },
            { to: '/grupos',        icon: '⊞', label: 'Nuevo Grupo',     desc: 'Abrir grupo' },
            { to: '/inscripciones', icon: '✦', label: 'Inscribir',       desc: 'Inscribir alumno' },
            { to: '/materias',      icon: '▣', label: 'Nueva Materia',   desc: 'Al catálogo' },
          ].map(q => (
            <Link key={q.to} to={q.to} style={{ textDecoration: 'none' }}>
              <div style={{
                padding: '1rem',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                transition: 'all .15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--amber-500)'; e.currentTarget.style.background = 'var(--amber-50)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.background = '' }}
              >
                <div style={{ fontSize: '1.4rem', marginBottom: '.5rem' }}>{q.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '.9rem', color: 'var(--navy-900)' }}>{q.label}</div>
                <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)' }}>{q.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
