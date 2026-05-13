import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard   from './pages/Dashboard';
import Propietarios from './pages/Propietarios';
import Apartamentos from './pages/Apartamentos';
import Pagos        from './pages/Pagos';
import Predicciones from './pages/Predicciones';
import Alertas      from './pages/Alertas';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <span className="logo-icon">🏢</span>
            <span className="logo-text">SistemaRes</span>
          </div>
          <nav className="sidebar-nav">
            <NavLink to="/"             end className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>📊 Dashboard</NavLink>
            <NavLink to="/propietarios"      className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>👤 Propietarios</NavLink>
            <NavLink to="/apartamentos"      className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>🏠 Apartamentos</NavLink>
            <NavLink to="/pagos"             className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>💳 Pagos</NavLink>
            <NavLink to="/predicciones"      className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>🤖 Predicciones</NavLink>
            <NavLink to="/alertas"           className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>🔔 Alertas</NavLink>
          </nav>
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/propietarios" element={<Propietarios />} />
            <Route path="/apartamentos" element={<Apartamentos />} />
            <Route path="/pagos"        element={<Pagos />} />
            <Route path="/predicciones" element={<Predicciones />} />
            <Route path="/alertas"      element={<Alertas />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
