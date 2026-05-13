import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getDashboard, getAlertas, getPredicciones } from '../services/api';

const COLORS = { Alto: '#ef5350', Medio: '#fb8c00', Bajo: '#66bb6a' };

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [alertas, setAlertas] = useState([]);
  const [preds, setPreds]   = useState([]);

  useEffect(() => {
    getDashboard().then(r => setStats(r.data)).catch(console.error);
    getAlertas().then(r => setAlertas(r.data)).catch(console.error);
    getPredicciones().then(r => setPreds(r.data)).catch(console.error);
  }, []);

  if (!stats) return <div className="loading">Cargando dashboard…</div>;

  const pieData = [
    { name: 'Pagados',   value: stats.total_pagos - stats.pagos_atrasados - stats.pagos_pendientes },
    { name: 'Atrasados', value: stats.pagos_atrasados },
    { name: 'Pendientes',value: stats.pagos_pendientes },
  ];
  const PIE_COLORS = ['#66bb6a', '#ef5350', '#fb8c00'];

  // Distribución de niveles de riesgo
  const riskDist = ['Bajo','Medio','Alto'].map(nivel => ({
    nivel,
    cantidad: preds.filter(p => p.nivel_riesgo === nivel).length
  }));

  return (
    <div>
      <div className="page-header">
        <h1>📊 Panel de Control</h1>
        <p>Resumen financiero del conjunto residencial</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card azul">
          <div className="stat-label">Propietarios</div>
          <div className="stat-value">{stats.total_propietarios}</div>
        </div>
        <div className="stat-card azul">
          <div className="stat-label">Apartamentos</div>
          <div className="stat-value">{stats.total_apartamentos}</div>
        </div>
        <div className="stat-card naranja">
          <div className="stat-label">Tasa de Morosidad</div>
          <div className="stat-value">{stats.tasa_morosidad_porcentaje}%</div>
        </div>
        <div className="stat-card rojo">
          <div className="stat-label">Alertas Altas</div>
          <div className="stat-value">{stats.alertas_altas}</div>
        </div>
        <div className="stat-card verde">
          <div className="stat-label">Pagos Totales</div>
          <div className="stat-value">{stats.total_pagos}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Distribución de Pagos</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-card">
          <h3>Niveles de Riesgo (Predicciones)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={riskDist}>
              <XAxis dataKey="nivel" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="cantidad" radius={[6,6,0,0]}>
                {riskDist.map((d, i) => <Cell key={i} fill={COLORS[d.nivel]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section-gap card">
        <h3 style={{marginBottom:14, color:'#1a237e'}}>🔔 Últimas Alertas</h3>
        {alertas.slice(0,5).map(a => (
          <div key={a.id_alerta} className={`alerta-card ${a.nivel_riesgo.toLowerCase()}`}>
            <div>
              <strong>Apto #{a.id_apartamento}</strong> — {a.tipo_alerta}
            </div>
            <span className={`badge badge-${a.nivel_riesgo.toLowerCase()}`}>{a.nivel_riesgo}</span>
          </div>
        ))}
        {alertas.length === 0 && <div className="empty">Sin alertas registradas</div>}
      </div>
    </div>
  );
}
