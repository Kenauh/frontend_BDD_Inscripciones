/**
 * ScheduleGrid — Vista de horario semanal estilo calendario.
 * Recibe un array de clases y las pinta como bloques coloreados
 * dentro de una cuadrícula Lunes-Sábado × franjas horarias.
 */

const DAYS     = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB']
const DAY_NAMES= ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']

// Genera franjas de 1 hora desde START hasta END (ej. 7 → 21)
const START_H = 7
const END_H   = 21
const HOURS   = Array.from({ length: END_H - START_H }, (_, i) => START_H + i)

// Paleta de colores para los grupos
const PALETTE = [
  { bg: '#1E3A5F', text: '#A8BFDA' },
  { bg: '#92400E', text: '#FDE68A' },
  { bg: '#065F46', text: '#6EE7B7' },
  { bg: '#1E40AF', text: '#BFDBFE' },
  { bg: '#6B21A8', text: '#E9D5FF' },
  { bg: '#9D174D', text: '#FBCFE8' },
  { bg: '#0F766E', text: '#99F6E4' },
  { bg: '#B45309', text: '#FEF3C7' },
]

function toMin(timeStr) {
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + m
}

export default function ScheduleGrid({ clases = [] }) {
  if (!clases.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📅</div>
        <p className="empty-state-title">Sin clases inscritas</p>
        <p className="empty-state-desc">Las materias inscritas aparecerán aquí.</p>
      </div>
    )
  }

  // Asigna un color único por grupo_id
  const colorMap = {}
  clases.forEach((c, i) => {
    if (!colorMap[c.grupo_id]) {
      colorMap[c.grupo_id] = PALETTE[i % PALETTE.length]
    }
  })

  // Para cada celda (día, hora) devuelve la clase si aplica
  function getBlock(dayCode, hourStart) {
    const slotStart = hourStart * 60
    const slotEnd   = slotStart + 60

    return clases.find(c => {
      const dias = c.dias_semana.split(',').map(d => d.trim())
      if (!dias.includes(dayCode)) return false
      const cs = toMin(c.hora_inicio)
      const ce = toMin(c.hora_fin)
      // ¿La clase INICIA en este slot?
      return cs >= slotStart && cs < slotEnd
    }) || null
  }

  // Calcula cuántos slots ocupa la clase (para rowspan visual)
  function spanRows(clase) {
    const cs    = toMin(clase.hora_inicio)
    const ce    = toMin(clase.hora_fin)
    const slots = Math.ceil((ce - cs) / 60)
    return Math.max(1, slots)
  }

  // Rastrea celdas que ya fueron cubiertas por un bloque alto
  const covered = {}

  return (
    <div className="schedule-grid">
      <table className="schedule-table">
        <thead>
          <tr>
            <th className="time-col">Hora</th>
            {DAY_NAMES.map((d, i) => (
              <th key={d}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HOURS.map(hour => (
            <tr key={hour}>
              <td className="time-label">{`${String(hour).padStart(2,'0')}:00`}</td>
              {DAYS.map(day => {
                const key = `${day}-${hour}`
                if (covered[key]) return null  // Cubierta por rowspan

                const clase = getBlock(day, hour)
                if (!clase) return <td key={day} />

                const rows  = spanRows(clase)
                const color = colorMap[clase.grupo_id]

                // Marca celdas siguientes como cubiertas
                for (let r = 1; r < rows; r++) {
                  covered[`${day}-${hour + r}`] = true
                }

                return (
                  <td key={day} rowSpan={rows} style={{ padding: 0, verticalAlign: 'top' }}>
                    <div
                      className="schedule-block"
                      style={{ background: color.bg, color: color.text }}
                      title={`${clase.materia_nombre}\n${clase.hora_inicio}–${clase.hora_fin}\nSalón: ${clase.salon}`}
                    >
                      <div className="sb-materia">{clase.materia_nombre}</div>
                      <div className="sb-salon">{clase.salon}</div>
                      <div className="sb-salon" style={{ opacity: .7 }}>
                        {clase.hora_inicio.slice(0,5)}–{clase.hora_fin.slice(0,5)}
                      </div>
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
