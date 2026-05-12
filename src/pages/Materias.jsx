import { useState } from 'react'
import { materiasApi } from '../api'
import { useCrud } from '../hooks/useCrud'
import { useToast } from '../hooks/useToast'
import Modal from '../components/Modal'

const EMPTY = { clave:'', nombre:'', creditos:5, descripcion:'' }

export default function Materias() {
  const toast = useToast()
  const crud  = useCrud(materiasApi)
  const [form, setForm] = useState(EMPTY)
  const [err,  setErr]  = useState('')

  const filtered = crud.items.filter(m =>
    `${m.clave} ${m.nombre}`.toLowerCase().includes(crud.search.toLowerCase())
  )

  function openCreate() { setForm(EMPTY); setErr(''); crud.openCreate() }
  function openEdit(m)  { setForm({ ...m }); setErr(''); crud.openEdit(m) }

  async function submit(e) {
    e.preventDefault()
    const res = await crud.handleSave({ ...form, creditos: Number(form.creditos) })
    if (res.ok) toast(crud.modal === 'edit' ? 'Materia actualizada.' : 'Materia creada.', 'success')
    else setErr(res.error)
  }

  async function del(id, nombre) {
    if (!confirm(`¿Dar de baja la materia "${nombre}"?`)) return
    const res = await crud.handleDelete(id)
    if (res.ok) toast('Materia dada de baja.', 'success')
    else toast(res.error, 'error')
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Materias</h1>
          <p className="page-subtitle">{crud.items.length} materias en catálogo</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nueva Materia</button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input placeholder="Buscar por clave o nombre…" value={crud.search} onChange={e => crud.setSearch(e.target.value)} />
          </div>
          <span className="text-muted text-sm">{filtered.length} resultados</span>
        </div>
        {crud.loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <div className="table-wrapper" style={{ border:'none', borderRadius:'0 0 var(--radius-lg) var(--radius-lg)' }}>
            <table>
              <thead><tr>
                <th>Clave</th><th>Nombre</th><th>Créditos</th><th>Descripción</th><th>Estado</th><th>Acciones</th>
              </tr></thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={6}><div className="empty-state"><div className="empty-state-icon">▣</div><p className="empty-state-title">Sin materias</p></div></td></tr>
                )}
                {filtered.map(m => (
                  <tr key={m.id}>
                    <td><span className="badge badge-navy">{m.clave}</span></td>
                    <td><strong>{m.nombre}</strong></td>
                    <td><span className="badge badge-amber">{m.creditos} créditos</span></td>
                    <td className="td-muted" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.descripcion || '—'}</td>
                    <td><span className={`badge ${m.activa ? 'badge-green' : 'badge-red'}`}>{m.activa ? 'Activa' : 'Inactiva'}</span></td>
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
        <Modal title={crud.modal === 'edit' ? 'Editar Materia' : 'Nueva Materia'} onClose={crud.closeModal}
          footer={<>
            <button className="btn btn-secondary" onClick={crud.closeModal}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} disabled={crud.saving}>{crud.saving ? 'Guardando…' : 'Guardar'}</button>
          </>}>
          <form onSubmit={submit}>
            <div className="form-grid form-grid-2">
              <div className="form-group"><label>Clave</label><input required value={form.clave} onChange={set('clave')} placeholder="MAT-101" /></div>
              <div className="form-group">
                <label>Créditos</label>
                <input type="number" min={1} max={20} required value={form.creditos} onChange={set('creditos')} />
              </div>
              <div className="form-group full"><label>Nombre de la Materia</label><input required value={form.nombre} onChange={set('nombre')} /></div>
              <div className="form-group full"><label>Descripción</label><textarea value={form.descripcion || ''} onChange={set('descripcion')} /></div>
            </div>
            {err && <div className="conflict-alert" style={{ marginTop:'1rem' }}>{err}</div>}
          </form>
        </Modal>
      )}
    </>
  )
}
