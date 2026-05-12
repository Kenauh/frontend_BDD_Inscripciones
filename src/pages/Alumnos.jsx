import { useState } from 'react'
import { alumnosApi } from '../api'
import { useCrud } from '../hooks/useCrud'
import { useToast } from '../hooks/useToast'
import Modal from '../components/Modal'

const EMPTY = { matricula:'', nombre:'', apellido_p:'', apellido_m:'', email:'', carrera:'', semestre:1 }

export default function Alumnos() {
  const toast = useToast()
  const crud  = useCrud(alumnosApi)
  const [form, setForm] = useState(EMPTY)
  const [err,  setErr]  = useState('')

  const filtered = crud.items.filter(a =>
    `${a.matricula} ${a.nombre} ${a.apellido_p} ${a.email}`.toLowerCase()
      .includes(crud.search.toLowerCase())
  )

  function openCreate() { setForm(EMPTY); setErr(''); crud.openCreate() }
  function openEdit(a)  { setForm({ ...a }); setErr(''); crud.openEdit(a) }

  async function submit(e) {
    e.preventDefault()
    const res = await crud.handleSave(form)
    if (res.ok) {
      toast(crud.modal === 'edit' ? 'Alumno actualizado.' : 'Alumno registrado.', 'success')
    } else {
      setErr(res.error)
    }
  }

  async function del(id, nombre) {
    if (!confirm(`¿Dar de baja a ${nombre}?`)) return
    const res = await crud.handleDelete(id)
    if (res.ok) toast('Alumno dado de baja.', 'success')
    else toast(res.error, 'error')
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Alumnos</h1>
          <p className="page-subtitle">{crud.items.length} alumnos registrados</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Alumno</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input placeholder="Buscar por matrícula, nombre…"
              value={crud.search} onChange={e => crud.setSearch(e.target.value)} />
          </div>
          <span className="text-muted text-sm">{filtered.length} resultados</span>
        </div>

        {crud.loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper" style={{ borderRadius: '0 0 var(--radius-lg) var(--radius-lg)', border: 'none' }}>
            <table>
              <thead><tr>
                <th>Matrícula</th><th>Nombre</th><th>Email</th>
                <th>Carrera</th><th>Sem.</th><th>Estado</th><th>Acciones</th>
              </tr></thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon">◉</div>
                      <p className="empty-state-title">Sin alumnos</p>
                    </div>
                  </td></tr>
                )}
                {filtered.map(a => (
                  <tr key={a.id}>
                    <td><strong>{a.matricula}</strong></td>
                    <td>{a.nombre} {a.apellido_p} {a.apellido_m}</td>
                    <td className="td-muted">{a.email}</td>
                    <td className="td-muted">{a.carrera}</td>
                    <td><span className="badge badge-navy">{a.semestre}°</span></td>
                    <td><span className={`badge ${a.activo ? 'badge-green' : 'badge-red'}`}>{a.activo ? 'Activo' : 'Baja'}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(a)}>Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => del(a.id, a.nombre)}>Baja</button>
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
        <Modal
          title={crud.modal === 'edit' ? 'Editar Alumno' : 'Nuevo Alumno'}
          onClose={crud.closeModal}
          footer={<>
            <button className="btn btn-secondary" onClick={crud.closeModal}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={crud.saving}>
              {crud.saving ? 'Guardando…' : 'Guardar'}
            </button>
          </>}
        >
          <form onSubmit={submit}>
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label>Matrícula</label>
                <input required value={form.matricula} onChange={set('matricula')} placeholder="Ej. 20230001" />
              </div>
              <div className="form-group">
                <label>Semestre</label>
                <input type="number" min={1} max={12} required value={form.semestre} onChange={set('semestre')} />
              </div>
              <div className="form-group">
                <label>Nombre</label>
                <input required value={form.nombre} onChange={set('nombre')} />
              </div>
              <div className="form-group">
                <label>Apellido Paterno</label>
                <input required value={form.apellido_p} onChange={set('apellido_p')} />
              </div>
              <div className="form-group">
                <label>Apellido Materno</label>
                <input value={form.apellido_m || ''} onChange={set('apellido_m')} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" required value={form.email} onChange={set('email')} />
              </div>
              <div className="form-group full">
                <label>Carrera</label>
                <input required value={form.carrera} onChange={set('carrera')} placeholder="Ej. Ingeniería en Sistemas" />
              </div>
            </div>
            {err && <div className="conflict-alert" style={{ marginTop: '1rem' }}>{err}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
