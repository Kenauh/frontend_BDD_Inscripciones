import { useState, useEffect, useCallback } from 'react'

/**
 * Hook genérico para páginas CRUD.
 * Centraliza: carga de datos, búsqueda, modal de form y confirmación de borrado.
 */
export function useCrud(apiFns) {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [modal,   setModal]   = useState(null)   // null | 'create' | 'edit'
  const [editing, setEditing] = useState(null)   // item being edited
  const [saving,  setSaving]  = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFns.getAll()
      setItems(res.data || [])
    } finally {
      setLoading(false)
    }
  }, [apiFns])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setModal('create') }
  const openEdit   = (item) => { setEditing(item); setModal('edit') }
  const closeModal = () => { setModal(null); setEditing(null) }

  const handleSave = async (formData) => {
    setSaving(true)
    try {
      if (modal === 'edit') {
        await apiFns.update(editing.id, formData)
      } else {
        await apiFns.create(formData)
      }
      await load()
      closeModal()
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await apiFns.remove(id)
      await load()
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  return {
    items, loading, search, setSearch,
    modal, editing, saving,
    openCreate, openEdit, closeModal,
    handleSave, handleDelete, reload: load,
  }
}
