import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// ── Interceptor: extrae .data de todas las respuestas exitosas
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.message
      || err.response?.data?.errors?.[0]?.message
      || err.message
      || 'Error desconocido'
    return Promise.reject(new Error(msg))
  }
)

// ── Alumnos ─────────────────────────────────────
export const alumnosApi = {
  getAll:  ()       => api.get('/alumnos'),
  getOne:  (id)     => api.get(`/alumnos/${id}`),
  create:  (data)   => api.post('/alumnos', data),
  update:  (id, d)  => api.put(`/alumnos/${id}`, d),
  remove:  (id)     => api.delete(`/alumnos/${id}`),
}

// ── Maestros ────────────────────────────────────
export const maestrosApi = {
  getAll:  ()       => api.get('/maestros'),
  create:  (data)   => api.post('/maestros', data),
  update:  (id, d)  => api.put(`/maestros/${id}`, d),
  remove:  (id)     => api.delete(`/maestros/${id}`),
}

// ── Materias ─────────────────────────────────────
export const materiasApi = {
  getAll:  ()       => api.get('/materias'),
  create:  (data)   => api.post('/materias', data),
  update:  (id, d)  => api.put(`/materias/${id}`, d),
  remove:  (id)     => api.delete(`/materias/${id}`),
}

// ── Grupos ───────────────────────────────────────
export const gruposApi = {
  getAll:  (ciclo)  => api.get('/grupos', { params: ciclo ? { ciclo } : {} }),
  getOne:  (id)     => api.get(`/grupos/${id}`),
  create:  (data)   => api.post('/grupos', data),
  update:  (id, d)  => api.put(`/grupos/${id}`, d),
  remove:  (id)     => api.delete(`/grupos/${id}`),
}

// ── Inscripciones ────────────────────────────────
export const inscripcionesApi = {
  inscribir: (data)              => api.post('/inscripciones', data),
  cancelar:  (id)                => api.delete(`/inscripciones/${id}`),
  getHorario:(alumnoId, ciclo)   => api.get(`/inscripciones/horario/${alumnoId}`, { params: { ciclo } }),
}
