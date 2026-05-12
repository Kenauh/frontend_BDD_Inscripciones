import { useState, useEffect, useCallback } from 'react'
import { alumnosApi, gruposApi, inscripcionesApi } from '../api'
import { useToast } from '../hooks/useToast'
import ScheduleGrid from '../components/ScheduleGrid'

const CICLO = '2025-1'

// ── Colores de alerta de disponibilidad ──────
function cupoColor(disponible, maximo) {
  const pct = maximo > 0 ? disponible / maximo : 0
  if (disponible === 0) return 'badge-red'
  if (pct <= 0.2)       return 'badge-amber'
  return 'badge-green'
}

export default function Inscripciones() {
  const toast = useToast()

  // ── Estado del alumno seleccionado ───────────
  const [alumnoQ,    setAlumnoQ]    = useState('')
  const [alumnos,    setAlumnos]    = useState([])
  const [alumno,     setAlumno]     = useState(null)
  const [horario,    setHorario]    = useState(null)
  const [loadingHor, setLoadingHor] = useState(false)

  // ── Estado de oferta de grupos ───────────────
  const [grupos,     setGrupos]     = useState([])
  const [grupoQ,     setGrupoQ]     = useState('')
  const [loadingG,   setLoadingG]   = useState(false)

  // ── Inscripción en proceso ───────────────────
  const [enrolling,  setEnrolling]  = useState(false)
  const [feedback,   setFeedback]   = useState(null)  // { type, msg, detail }

  // ── Tab activo ────────────────────────────────
  const [tab, setTab] = useState('oferta')  // 'oferta' | 'horario'

  // ── Carga inicial ─────────────────────────────
  useEffect(() => {
    alumnosApi.getAll().then(r => setAlumnos(r.data || []))
    loadGrupos()
  }, [])

  async function loadGrupos() {
    setLoadingG(true)
    try {
      const res = await gruposApi.getAll(CICLO)
      setGrupos(res.data || [])
    } finally {
      setLoadingG(false)
    }
  }

  // ── Seleccionar alumno y cargar su horario ────
  async function selectAlumno(a) {
    setAlumno(a)
    setAlumnoQ(`${a.matricula} — ${a.nombre} ${a.apellido_p}`)
    setFeedback(null)
    await fetchHorario(a.id)
  }

  async function fetchHorario(id) {
    setLoadingHor(true)
    try {
      const res = await inscripcionesApi.getHorario(id, CICLO)
      setHorario(res.data)
    } catch {
      setHorario(null)
    } finally {
      setLoadingHor(false)
    }
  }

  // ── Inscribir al alumno en un grupo ───────────
  async function inscribir(grupo) {
    if (!alumno) { toast('Selecciona un alumno primero.', 'warning'); return }
    setEnrolling(true)
    setFeedback(null)
    try {
      const res = await inscripcionesApi.inscribir({
        alumno_id:    alumno.id,
        grupo_id:     grupo.id,
        ciclo_escolar: CICLO,
      })
      setFeedback({ type: 'success', msg: res.message, detail: res.data })
      toast(res.message, 'success')
      await fetchHorario(alumno.id)
      await loadGrupos()
      setTab('horario')
    } catch (err) {
      setFeedback({ type: 'error', msg: err.message })
    } finally {
      setEnrolling(false)
    }
  }

  // ── Cancelar inscripción desde el horario ─────
  async function cancelar(inscId, materia) {
    if (!confirm(`¿Cancelar la inscripción de ${materia}?`)) return
    try {
      const res = await inscripcionesApi.cancelar(inscId)
      toast(res.message, 'success')
      await fetchHorario(alumno.id)
      await loadGrupos()
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  // ── Filtro de grupos ──────────────────────────
  const gruposFiltrados = grupos.filter(g =>
    g.activo &&
    `${g.clave_grupo} ${g.materia_nombre} ${g.maestro_nombre}`.toLowerCase()
      .includes(grupoQ.toLowerCase())
  )

  const alumnosFiltrados = alumnoQ.length > 1
    ? alumnos.filter(a =>
        `${a.matricula} ${a.nombre} ${a.apellido_p}`.toLowerCase()
          .includes(alumnoQ.toLowerCase())
      ).slice(0, 6)
    : []

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Inscripciones</h1>
          <p className="page-subtitle">Ciclo escolar {CICLO}</p>
        </div>
        {horario && (
          <div className="flex gap-2 items-center">
            <span className="badge badge-amber">{horario.total_materias} materias</span>
            <span className="badge badge-navy">{horario.total_creditos} créditos</span>
          </div>
        )}
      </div>

      {/* ══ Panel principal: 2 columnas ══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* ── Col Izquierda: Selección de Alumno ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card">
            <div className="card-header"><h3 className="card-title">1. Seleccionar Alumno</h3></div>
            <div className="card-body">
              <div style={{ position: 'relative' }}>
                <div className="search-bar" style={{ width:'100%' }}>
                  <span className="search-icon">🔍</span>
                  <input
                    placeholder="Matrícula o nombre…"
                    value={alumnoQ}
                    onChange={e => { setAlumnoQ(e.target.value); setAlumno(null); setHorario(null); setFeedback(null) }}
                    autoComplete="off"
                  />
                </div>
                {alumnosFiltrados.length > 0 && !alumno && (
                  <div style={{
                    position:'absolute', top:'calc(100% + 4px)', left:0, right:0,
                    background:'var(--color-surface)', borderRadius:'var(--radius-md)',
                    border:'1px solid var(--color-border)', boxShadow:'var(--shadow-lg)',
                    zIndex:50, overflow:'hidden',
                  }}>
                    {alumnosFiltrados.map(a => (
                      <div key={a.id}
                        onClick={() => selectAlumno(a)}
                        style={{
                          padding:'.7rem 1rem', cursor:'pointer', fontSize:'.87rem',
                          borderBottom:'1px solid var(--slate-100)',
                          transition:'background .1s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background='var(--slate-50)'}
                        onMouseLeave={e => e.currentTarget.style.background=''}
                      >
                        <strong>{a.matricula}</strong>
                        <br />
                        <span style={{ color:'var(--color-text-muted)', fontSize:'.8rem' }}>
                          {a.nombre} {a.apellido_p} · {a.carrera}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {alumno && (
                <div style={{
                  marginTop:'1rem', padding:'.85rem 1rem',
                  background:'var(--navy-50)', borderRadius:'var(--radius-md)',
                  border:'1.5px solid var(--navy-100)',
                }}>
                  <div style={{ fontWeight:700, color:'var(--navy-900)' }}>{alumno.nombre} {alumno.apellido_p}</div>
                  <div style={{ fontSize:'.8rem', color:'var(--color-text-muted)', marginTop:'.2rem' }}>
                    {alumno.matricula} · {alumno.carrera} · {alumno.semestre}° sem.
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ marginTop:'.5rem', padding:0, fontSize:'.78rem', color:'var(--color-text-muted)' }}
                    onClick={() => { setAlumno(null); setAlumnoQ(''); setHorario(null); setFeedback(null) }}>
                    ✕ Cambiar alumno
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ── Resumen de créditos ── */}
          {horario && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">Resumen del Alumno</h3></div>
              <div className="card-body">
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                  {[
                    { label:'Materias',  value: horario.total_materias, accent:'var(--amber-500)' },
                    { label:'Créditos',  value: horario.total_creditos,  accent:'var(--navy-600)' },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign:'center', padding:'.75rem', background:'var(--slate-50)', borderRadius:'var(--radius-md)' }}>
                      <div style={{ fontSize:'1.6rem', fontFamily:'var(--font-display)', fontWeight:700, color: s.accent }}>{s.value}</div>
                      <div style={{ fontSize:'.75rem', color:'var(--color-text-muted)', fontWeight:600, textTransform:'uppercase', letterSpacing:'.05em' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Feedback de inscripción ── */}
          {feedback && (
            <div className={feedback.type === 'success' ? 'success-alert' : 'conflict-alert'}>
              <strong>{feedback.type === 'success' ? '✓ Inscripción exitosa' : '✕ No se pudo inscribir'}</strong>
              {feedback.msg}
              {feedback.type === 'error' && (
                <div style={{ marginTop:'.5rem', fontSize:'.8rem', opacity:.9 }}>
                  Revisa el horario del alumno y vuelve a intentar.
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Col Derecha: Tabs Oferta / Horario ── */}
        <div>
          {/* Tabs */}
          <div style={{ display:'flex', gap:0, marginBottom:'1.25rem', border:'1px solid var(--color-border)', borderRadius:'var(--radius-md)', overflow:'hidden', width:'fit-content' }}>
            {[
              { key:'oferta',  label:'2. Oferta Académica' },
              { key:'horario', label:'3. Horario del Alumno' },
            ].map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                style={{
                  padding:'.5rem 1.25rem', border:'none', cursor:'pointer',
                  fontFamily:'var(--font-ui)', fontSize:'.87rem', fontWeight:600,
                  background: tab === t.key ? 'var(--navy-900)' : 'var(--color-surface)',
                  color: tab === t.key ? '#fff' : 'var(--color-text-muted)',
                  transition:'all .15s',
                }}>
                {t.label}
              </button>
            ))}
          </div>

          {/* ── Tab: Oferta Académica ── */}
          {tab === 'oferta' && (
            <div className="card">
              <div className="card-header">
                <div className="search-bar">
                  <span className="search-icon">🔍</span>
                  <input placeholder="Buscar materia o grupo…" value={grupoQ} onChange={e => setGrupoQ(e.target.value)} />
                </div>
                <span className="text-muted text-sm">{gruposFiltrados.length} grupos disponibles</span>
              </div>
              {loadingG ? <div className="loading-center"><div className="spinner" /></div> : (
                <div className="table-wrapper" style={{ border:'none', borderRadius:'0 0 var(--radius-lg) var(--radius-lg)' }}>
                  <table>
                    <thead><tr>
                      <th>Grupo</th><th>Materia</th><th>Maestro</th>
                      <th>Días</th><th>Horario</th><th>Salón</th><th>Cupo</th><th></th>
                    </tr></thead>
                    <tbody>
                      {gruposFiltrados.length === 0 && (
                        <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon">⊞</div><p className="empty-state-title">Sin grupos disponibles</p></div></td></tr>
                      )}
                      {gruposFiltrados.map(g => {
                        const disponible = g.cupo_maximo - g.cupo_actual
                        const sinCupo    = disponible === 0
                        // ¿Ya está inscrito el alumno en este grupo?
                        const yaInscrito = horario?.clases?.some(c => c.grupo_id === g.id)
                        return (
                          <tr key={g.id} style={{ opacity: sinCupo ? .6 : 1 }}>
                            <td><strong>{g.clave_grupo}</strong></td>
                            <td>
                              <div style={{ fontWeight:600, fontSize:'.87rem' }}>{g.materia_nombre}</div>
                              <div className="td-muted">{g.materia_clave} · {g.creditos}cr</div>
                            </td>
                            <td className="td-muted" style={{ fontSize:'.82rem' }}>{g.maestro_nombre}</td>
                            <td>
                              <div className="dias-chips">
                                {g.dias_semana.split(',').map(d=><span key={d} className="dia-chip">{d.trim()}</span>)}
                              </div>
                            </td>
                            <td className="td-muted" style={{ whiteSpace:'nowrap' }}>
                              {g.hora_inicio?.slice(0,5)} – {g.hora_fin?.slice(0,5)}
                            </td>
                            <td className="td-muted">{g.salon}</td>
                            <td>
                              <span className={`badge ${cupoColor(disponible, g.cupo_maximo)}`}>
                                {sinCupo ? 'Lleno' : `${disponible} libre${disponible!==1?'s':''}`}
                              </span>
                            </td>
                            <td>
                              {yaInscrito ? (
                                <span className="badge badge-green">✓ Inscrito</span>
                              ) : (
                                <button
                                  className="btn btn-primary btn-sm"
                                  disabled={!alumno || sinCupo || enrolling}
                                  onClick={() => inscribir(g)}
                                  title={!alumno ? 'Selecciona un alumno primero' : sinCupo ? 'Sin cupo' : 'Inscribir'}
                                >
                                  {enrolling ? '…' : '+ Inscribir'}
                                </button>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── Tab: Horario del Alumno ── */}
          {tab === 'horario' && (
            <div>
              {!alumno ? (
                <div className="card">
                  <div className="card-body">
                    <div className="empty-state">
                      <div className="empty-state-icon">👤</div>
                      <p className="empty-state-title">Selecciona un alumno</p>
                      <p className="empty-state-desc">Busca un alumno para ver su horario.</p>
                    </div>
                  </div>
                </div>
              ) : loadingHor ? (
                <div className="card"><div className="loading-center"><div className="spinner" /><span>Cargando horario…</span></div></div>
              ) : (
                <>
                  {/* Vista de cuadrícula semanal */}
                  <div className="card" style={{ marginBottom:'1.25rem' }}>
                    <div className="card-header">
                      <h3 className="card-title">Vista Semanal</h3>
                      <span className="text-muted text-sm">{horario?.clases?.length || 0} clases</span>
                    </div>
                    <div className="card-body" style={{ padding:'1rem' }}>
                      <ScheduleGrid clases={horario?.clases || []} />
                    </div>
                  </div>

                  {/* Lista detallada con botón de cancelar */}
                  {horario?.clases?.length > 0 && (
                    <div className="card">
                      <div className="card-header"><h3 className="card-title">Detalle de Inscripciones</h3></div>
                      <div className="table-wrapper" style={{ border:'none', borderRadius:'0 0 var(--radius-lg) var(--radius-lg)' }}>
                        <table>
                          <thead><tr>
                            <th>Materia</th><th>Maestro</th><th>Días</th><th>Horario</th><th>Salón</th><th>Créditos</th><th></th>
                          </tr></thead>
                          <tbody>
                            {horario.clases.map(c => (
                              <tr key={c.inscripcion_id}>
                                <td>
                                  <div style={{ fontWeight:700 }}>{c.materia_nombre}</div>
                                  <div className="td-muted">{c.materia_clave}</div>
                                </td>
                                <td className="td-muted">{c.maestro_nombre}</td>
                                <td>
                                  <div className="dias-chips">
                                    {c.dias_semana.split(',').map(d=><span key={d} className="dia-chip">{d.trim()}</span>)}
                                  </div>
                                </td>
                                <td className="td-muted">{c.hora_inicio?.slice(0,5)}–{c.hora_fin?.slice(0,5)}</td>
                                <td className="td-muted">{c.salon}</td>
                                <td><span className="badge badge-amber">{c.creditos}</span></td>
                                <td>
                                  <button className="btn btn-danger btn-sm"
                                    onClick={() => cancelar(c.inscripcion_id, c.materia_nombre)}>
                                    Cancelar
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
