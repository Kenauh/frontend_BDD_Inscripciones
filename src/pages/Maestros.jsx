import { useState } from 'react'
import { maestrosApi } from '../api'
import { useCrud } from '../hooks/useCrud'
import { useToast } from '../hooks/useToast'
import Modal from '../components/Modal'

const EMPTY = { clave_empleado:'', nombre:'', apellido_p:'', apellido_m:'', email:'', departamento:'' }

export default function Maestros() {
  const toast = useToast()
  const crud  = useCrud(maestrosApi)
  const [form, setForm] = useState(EMPTY)
  const [err,  setErr]  = useState('')

  const filtered = crud.items.filter(m =>
    `${m.clave_empleado} ${m.nombre} ${m.apellido_p} ${m.departamento}`.toLowerCase()
      .includes(crud.search.toLowerCase())
  )

  function openCreate() { setForm(EMPTY); setErr(''); crud.openCreate() }
  function openEdit(m)  { setForm({ ...m }); setErr(''); crud.openEdit(m) }

  async function submit(e) {
    e.preventDefault()
    const res = await crud.handleSave(form)
    if (res.ok) toast(crud.modal === 'edit' ? 'Maestro actualizado.' : 'Maestro registrado.', 'success')
    else setErr(res.error)
  }

  async function del(id, nombre) {
    if (!confirm(`¿Dar de baja a ${nombre}?`)) return
    const res = await crud.handleDelete(id)
    if (res.ok) toast('Maestro dado de baja.', 'success')
    else toast(res.error, 'error')
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maestros</h1>
          <p className="page-subtitle">{crud.items.length} maestros registrados</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Maestro</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input placeholder="Buscar maestro…" value={crud.search} onChange={e => crud.setSearch(e.target.value)} />
          </div>
          <span className="text-muted text-sm">{filtered.length} resultados</span>
        </div>
        {crud.loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper" style={{ border:'none', borderRadius:'0 0 var(--radius-lg) var(--radius-lg)' }}>
            <table>
              <thead><tr>
                <th>Clave</th><th>Nombre Completo</th><th>Email</th><th>Departamento</th><th>Estado</th><th>Acciones</th>
              </tr></thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={6}><div className="empty-state"><div className="empty-state-icon">◎</div><p className="empty-state-title">Sin maestros</p></div></td></tr>
                )}
                {filtered.map(m => (
                  <tr key={m.id}>
                    <td><strong>{m.clave_empleado}</strong></td>
                    <td>{m.nombre} {m.apellido_p} {m.apellido_m}</td>
                    <td className="td-muted">{m.email}</td>
                    <td><span className="badge badge-blue">{m.departamento || '—'}</span></td>
                    <td><span className={`badge ${m.activo ? 'badge-green' : 'badge-red'}`}>{m.activo ? 'Activo' : 'Baja'}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(m)}>Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => del(m.id, m.nombre)}>Baja</button>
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
        <Modal title={crud.modal === 'edit' ? 'Editar Maestro' : 'Nuevo Maestro'} onClose={crud.closeModal}
          footer={<>
            <button className="btn btn-secondary" onClick={crud.closeModal}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={crud.saving}>{crud.saving ? 'Guardando…' : 'Guardar'}</button>
          </>}>
          <form onSubmit={submit}>
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label>Clave Empleado</label>
                <input required value={form.clave_empleado} onChange={set('clave_empleado')} />
              </div>
              <div className="form-group">
                <label>Departamento</label>
                <input value={form.departamento || ''} onChange={set('departamento')} />
              </div>
              <div className="form-group"><label>Nombre</label><input required value={form.nombre} onChange={set('nombre')} /></div>
              <div className="form-group"><label>Apellido Paterno</label><input required value={form.apellido_p} onChange={set('apellido_p')} /></div>
              <div className="form-group"><label>Apellido Materno</label><input value={form.apellido_m || ''} onChange={set('apellido_m')} /></div>
              <div className="form-group"><label>Email</label><input type="email" required value={form.email} onChange={set('email')} /></div>
            </div>
            {err && <div className="conflict-alert" style={{ marginTop:'1rem' }}>{err}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
