import { useState, useEffect } from 'react'
import { gruposApi, materiasApi, maestrosApi } from '../api'
import { useCrud } from '../hooks/useCrud'
import { useToast } from '../hooks/useToast'
import Modal from '../components/Modal'

const DIAS   = ['LUN','MAR','MIE','JUE','VIE','SAB']
const EMPTY  = { clave_grupo:'', materia_id:'', maestro_id:'', ciclo_escolar:'2025-1', cupo_maximo:30, dias_semana:'', hora_inicio:'08:00', hora_fin:'10:00', salon:'' }

function DiasSelector({ value, onChange }) {
  const selected = value ? value.split(',').map(d => d.trim()) : []

  function toggle(dia) {
    const next = selected.includes(dia)
      ? selected.filter(d => d !== dia)
      : [...selected, dia]
    onChange(next.join(','))
  }

  return (
    <div className="flex gap-2" style={{ flexWrap:'wrap' }}>
      {DIAS.map(d => (
        <button key={d} type="button" onClick={() => toggle(d)}
          style={{
            padding: '.3rem .7rem',
            borderRadius: 'var(--radius-sm)',
            border: '1.5px solid',
            borderColor: selected.includes(d) ? 'var(--amber-500)' : 'var(--color-border)',
            background: selected.includes(d) ? 'var(--amber-100)' : 'transparent',
            color: selected.includes(d) ? 'var(--navy-900)' : 'var(--color-text-muted)',
            fontWeight: 700,
            fontSize: '.78rem',
            cursor: 'pointer',
            transition: 'all .1s',
          }}
        >{d}</button>
      ))}
    </div>
  )
}

function CupoBar({ actual, maximo }) {
  const pct  = maximo > 0 ? Math.round((actual / maximo) * 100) : 0
  const color = pct >= 90 ? 'var(--red-500)' : pct >= 70 ? 'var(--amber-500)' : 'var(--green-500)'
  return (
    <div className="cupo-bar">
      <div className="cupo-text">{actual}/{maximo}</div>
      <div className="cupo-track"><div className="cupo-fill" style={{ width:`${pct}%`, background:color }} /></div>
    </div>
  )
}

export default function Grupos() {
  const toast    = useToast()
  const crud     = useCrud(gruposApi)
  const [form,   setForm]     = useState(EMPTY)
  const [err,    setErr]      = useState('')
  const [materias, setMaterias] = useState([])
  const [maestros, setMaestros] = useState([])

  useEffect(() => {
    materiasApi.getAll().then(r => setMaterias(r.data || []))
    maestrosApi.getAll().then(r => setMaestros(r.data || []))
  }, [])

  const filtered = crud.items.filter(g =>
    `${g.clave_grupo} ${g.materia_nombre} ${g.maestro_nombre}`.toLowerCase()
      .includes(crud.search.toLowerCase())
  )

  function openCreate() { setForm(EMPTY); setErr(''); crud.openCreate() }
  function openEdit(g)  {
    setForm({
      clave_grupo: g.clave_grupo, materia_id: g.materia_id, maestro_id: g.maestro_id,
      ciclo_escolar: g.ciclo_escolar, cupo_maximo: g.cupo_maximo, dias_semana: g.dias_semana,
      hora_inicio: g.hora_inicio?.slice(0,5), hora_fin: g.hora_fin?.slice(0,5),
      salon: g.salon, activo: g.activo,
    })
    setErr(''); crud.openEdit(g)
  }

  async function submit(e) {
    e.preventDefault()
    if (!form.dias_semana) { setErr('Selecciona al menos un día.'); return }
    const res = await crud.handleSave({ ...form, cupo_maximo: Number(form.cupo_maximo) })
    if (res.ok) toast(crud.modal === 'edit' ? 'Grupo actualizado.' : 'Grupo creado.', 'success')
    else setErr(res.error)
  }

  async function del(id, clave) {
    if (!confirm(`¿Cerrar el grupo "${clave}"?`)) return
    const res = await crud.handleDelete(id)
    if (res.ok) toast('Grupo cerrado.', 'success')
    else toast(res.error, 'error')
  }

  const set  = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const setV = k => v => setForm(f => ({ ...f, [k]: v }))

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Grupos</h1>
          <p className="page-subtitle">Oferta académica del ciclo</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Grupo</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input placeholder="Buscar grupo, materia…" value={crud.search} onChange={e => crud.setSearch(e.target.value)} />
          </div>
          <span className="text-muted text-sm">{filtered.length} grupos</span>
        </div>
        {crud.loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <div className="table-wrapper" style={{ border:'none', borderRadius:'0 0 var(--radius-lg) var(--radius-lg)' }}>
            <table>
              <thead><tr>
                <th>Clave</th><th>Materia</th><th>Maestro</th>
                <th>Días</th><th>Horario</th><th>Salón</th><th>Cupo</th><th>Estado</th><th>Acciones</th>
              </tr></thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={9}><div className="empty-state"><div className="empty-state-icon">⊞</div><p className="empty-state-title">Sin grupos</p></div></td></tr>
                )}
                {filtered.map(g => (
                  <tr key={g.id}>
                    <td><strong>{g.clave_grupo}</strong></td>
                    <td>
                      <div style={{ fontWeight:600, fontSize:'.88rem' }}>{g.materia_nombre}</div>
                      <div className="td-muted">{g.materia_clave} · {g.creditos} cr.</div>
                    </td>
                    <td className="td-muted">{g.maestro_nombre}</td>
                    <td>
                      <div className="dias-chips">
                        {g.dias_semana.split(',').map(d => <span key={d} className="dia-chip">{d.trim()}</span>)}
                      </div>
                    </td>
                    <td className="td-muted">{g.hora_inicio?.slice(0,5)}–{g.hora_fin?.slice(0,5)}</td>
                    <td className="td-muted">{g.salon}</td>
                    <td><CupoBar actual={g.cupo_actual} maximo={g.cupo_maximo} /></td>
                    <td><span className={`badge ${g.activo ? 'badge-green' : 'badge-red'}`}>{g.activo ? 'Activo' : 'Cerrado'}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(g)}>Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => del(g.id, g.clave_grupo)}>Cerrar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {crud.modal && (
        <Modal title={crud.modal === 'edit' ? 'Editar Grupo' : 'Nuevo Grupo'} onClose={crud.closeModal} size="modal-lg"
          footer={<>
            <button className="btn btn-secondary" onClick={crud.closeModal}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={crud.saving}>{crud.saving ? 'Guardando…' : 'Guardar'}</button>
          </>}>
          <form onSubmit={submit}>
            <div className="form-grid form-grid-2">
              <div className="form-group"><label>Clave del Grupo</label><input required value={form.clave_grupo} onChange={set('clave_grupo')} placeholder="MAT101-A" /></div>
              <div className="form-group"><label>Ciclo Escolar</label><input required value={form.ciclo_escolar} onChange={set('ciclo_escolar')} placeholder="2025-1" /></div>
              <div className="form-group">
                <label>Materia</label>
                <select required value={form.materia_id} onChange={set('materia_id')}>
                  <option value="">— Seleccionar —</option>
                  {materias.map(m => <option key={m.id} value={m.id}>{m.clave} · {m.nombre}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Maestro</label>
                <select required value={form.maestro_id} onChange={set('maestro_id')}>
                  <option value="">— Seleccionar —</option>
                  {maestros.map(m => <option key={m.id} value={m.id}>{m.nombre} {m.apellido_p}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Hora Inicio</label><input type="time" required value={form.hora_inicio} onChange={set('hora_inicio')} /></div>
              <div className="form-group"><label>Hora Fin</label><input type="time" required value={form.hora_fin} onChange={set('hora_fin')} /></div>
              <div className="form-group"><label>Salón</label><input required value={form.salon} onChange={set('salon')} placeholder="Ej. A-201" /></div>
              <div className="form-group"><label>Cupo Máximo</label><input type="number" min={1} required value={form.cupo_maximo} onChange={set('cupo_maximo')} /></div>
              <div className="form-group full">
                <label>Días de la Semana</label>
                <DiasSelector value={form.dias_semana} onChange={setV('dias_semana')} />
              </div>
            </div>
            {err && <div className="conflict-alert" style={{ marginTop:'1rem' }}>{err}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
