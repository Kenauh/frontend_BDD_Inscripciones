import { Routes, Route } from 'react-router-dom'
import { ToastProvider }  from './hooks/useToast'
import Layout             from './components/Layout'
import Dashboard          from './pages/Dashboard'
import Alumnos            from './pages/Alumnos'
import Maestros           from './pages/Maestros'
import Materias           from './pages/Materias'
import Grupos             from './pages/Grupos'
import Inscripciones      from './pages/Inscripciones'

export default function App() {
  return (
    <ToastProvider>
      <Layout>
        <Routes>
          <Route path="/"               element={<Dashboard />} />
          <Route path="/alumnos"        element={<Alumnos />} />
          <Route path="/maestros"       element={<Maestros />} />
          <Route path="/materias"       element={<Materias />} />
          <Route path="/grupos"         element={<Grupos />} />
          <Route path="/inscripciones"  element={<Inscripciones />} />
        </Routes>
      </Layout>
    </ToastProvider>
  )
}
