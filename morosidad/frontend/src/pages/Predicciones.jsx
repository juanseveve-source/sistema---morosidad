import React, { useEffect, useState } from 'react';
import { getPredicciones, calcularPrediccion, getApartamentos } from '../services/api';

export default function Predicciones() {
  const [preds, setPreds] = useState([]);
  const [aptos, setAptos] = useState([]);
  const [selApto, setSel] = useState('');
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPredicciones().then(r => setPreds(r.data));
    getApartamentos().then(r => setAptos(r.data));
  }, []);

  const calcular = async () => {
    if (!selApto) return;
    setLoading(true);
    try {
      const res = await calcularPrediccion(parseInt(selApto));
      setResultado(res.data);
      getPredicciones().then(r => setPreds(r.data));
    } catch(e) { alert('Error al calcular'); }
    setLoading(false);
  };

  const nombreApto = (id) => {
    const a = aptos.find(x => x.id_apartamento === id);
    return a ? `Torre ${a.torre} - ${a.numero}` : `#${id}`;
  };

  return (
    <div>
      <div className="page-header">
        <h1>🤖 Predicciones de Morosidad</h1>
        <p>Motor de inteligencia artificial para evaluación de riesgo</p>
      </div>

      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, color:'#1a237e'}}>Calcular predicción por apartamento</h3>
        <div style={{display:'flex', gap:12, alignItems:'center', flexWrap:'wrap'}}>
          <select value={selApto} onChange={e => { setSel(e.target.value); setResultado(null); }}
            style={{padding:'9px 14px', borderRadius:8, border:'1.5px solid #d0d7f0', fontSize:'0.93rem', minWidth:220}}>
            <option value="">Seleccionar apartamento…</option>
            {aptos.map(a => <option key={a.id_apartamento} value={a.id_apartamento}>Torre {a.torre} - {a.numero}</option>)}
          </select>
          <button className="btn btn-primary" onClick={calcular} disabled={!selApto || loading}>
            {loading ? 'Calculando…' : 'Calcular Riesgo'}
          </button>
        </div>

        {resultado && (
          <div className={`result-box ${resultado.nivel_riesgo.toLowerCase()}`}>
            <div className="result-nivel">
              {resultado.nivel_riesgo === 'Alto' ? '⚠️' : resultado.nivel_riesgo === 'Medio' ? '🔶' : '✅'}
              {' '}Riesgo {resultado.nivel_riesgo}
            </div>
            <div className="result-prob">Probabilidad de morosidad: <strong>{(resultado.probabilidad_morosidad * 100).toFixed(1)}%</strong></div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{marginBottom:16, color:'#1a237e'}}>Historial de predicciones</h3>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Apartamento</th><th>Probabilidad</th><th>Nivel de Riesgo</th><th>Fecha</th></tr></thead>
            <tbody>
              {preds.map(p => (
                <tr key={p.id_prediccion}>
                  <td>{p.id_prediccion}</td>
                  <td>{nombreApto(p.id_apartamento)}</td>
                  <td>{(p.probabilidad_morosidad * 100).toFixed(1)}%</td>
                  <td><span className={`badge badge-${p.nivel_riesgo.toLowerCase()}`}>{p.nivel_riesgo}</span></td>
                  <td>{new Date(p.fecha_prediccion).toLocaleString('es-CO')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {preds.length === 0 && <div className="empty">Sin predicciones calculadas</div>}
        </div>
      </div>
    </div>
  );
}
