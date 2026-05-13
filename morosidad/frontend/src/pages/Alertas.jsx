import React, { useEffect, useState } from 'react';
import { getAlertas, getApartamentos } from '../services/api';

export default function Alertas() {
  const [alertas, setAlertas] = useState([]);
  const [aptos, setAptos]     = useState([]);
  const [filtro, setFiltro]   = useState('');

  const cargar = (nivel) => {
    getAlertas(nivel || null).then(r => setAlertas(r.data));
    getApartamentos().then(r => setAptos(r.data));
  };
  useEffect(() => { cargar(); }, []);

  const nombreApto = (id) => {
    const a = aptos.find(x => x.id_apartamento === id);
    return a ? `Torre ${a.torre} - Apto ${a.numero}` : `Apto #${id}`;
  };

  return (
    <div>
      <div className="page-header">
        <h1>🔔 Alertas Preventivas</h1>
        <p>Notificaciones generadas por el sistema de IA</p>
      </div>

      <div style={{display:'flex', gap:10, marginBottom:20, flexWrap:'wrap'}}>
        {['','Bajo','Medio','Alto'].map(n => (
          <button key={n}
            className={`btn ${filtro === n ? 'btn-primary' : ''}`}
            style={filtro !== n ? {background:'#e8ecff', color:'#1a237e'} : {}}
            onClick={() => { setFiltro(n); cargar(n); }}>
            {n || 'Todos'}
          </button>
        ))}
      </div>

      {alertas.length === 0 && <div className="empty card">Sin alertas {filtro ? `de nivel ${filtro}` : ''}</div>}

      {alertas.map(a => (
        <div key={a.id_alerta} className={`alerta-card ${a.nivel_riesgo.toLowerCase()}`}>
          <div>
            <div style={{fontWeight:700, fontSize:'0.97rem'}}>{nombreApto(a.id_apartamento)}</div>
            <div style={{fontSize:'0.88rem', color:'#555', marginTop:3}}>{a.tipo_alerta}</div>
            <div style={{fontSize:'0.8rem', color:'#999', marginTop:3}}>{new Date(a.fecha_generacion).toLocaleString('es-CO')}</div>
          </div>
          <span className={`badge badge-${a.nivel_riesgo.toLowerCase()}`}>{a.nivel_riesgo}</span>
        </div>
      ))}
    </div>
  );
}
