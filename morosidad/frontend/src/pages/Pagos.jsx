import React, { useEffect, useState } from 'react';
import { getPagos, registrarPago, getApartamentos } from '../services/api';

export default function Pagos() {
  const [pagos, setPagos]         = useState([]);
  const [aptos, setAptos]         = useState([]);
  const [filtroApto, setFiltro]   = useState('');
  const [form, setForm]           = useState({ id_apartamento:'', fecha_vencimiento:'', fecha_pago:'', valor_pagado:'', estado:'Pagado' });
  const [msg, setMsg]             = useState('');

  const cargar = (id) => {
    getPagos(id || null).then(r => setPagos(r.data));
    getApartamentos().then(r => setAptos(r.data));
  };
  useEffect(() => { cargar(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const req = ['id_apartamento','fecha_vencimiento','valor_pagado','estado'];
    if (req.some(f => !form[f])) { setMsg('⚠️ Complete los campos obligatorios'); return; }
    try {
      const payload = { ...form, id_apartamento: parseInt(form.id_apartamento), valor_pagado: parseFloat(form.valor_pagado) };
      if (!payload.fecha_pago) delete payload.fecha_pago;
      const res = await registrarPago(payload);
      setMsg(`✅ Pago registrado. Predicción: ${res.data.prediccion.nivel_riesgo} (${(res.data.prediccion.probabilidad_morosidad*100).toFixed(1)}%)`);
      setForm({ id_apartamento:'', fecha_vencimiento:'', fecha_pago:'', valor_pagado:'', estado:'Pagado' });
      cargar(filtroApto);
    } catch(e) {
      setMsg('❌ ' + (e.response?.data?.error || 'Error'));
    }
    setTimeout(() => setMsg(''), 5000);
  };

  const handleFiltro = (e) => {
    setFiltro(e.target.value);
    cargar(e.target.value || null);
  };

  return (
    <div>
      <div className="page-header">
        <h1>💳 Pagos</h1>
        <p>Registro y consulta de transacciones</p>
      </div>

      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, color:'#1a237e'}}>Registrar pago</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Apartamento *</label>
            <select name="id_apartamento" value={form.id_apartamento} onChange={handleChange}>
              <option value="">Seleccionar…</option>
              {aptos.map(a => <option key={a.id_apartamento} value={a.id_apartamento}>Torre {a.torre} - {a.numero}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Fecha vencimiento *</label>
            <input type="date" name="fecha_vencimiento" value={form.fecha_vencimiento} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Fecha de pago</label>
            <input type="date" name="fecha_pago" value={form.fecha_pago} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Valor (COP) *</label>
            <input type="number" name="valor_pagado" value={form.valor_pagado} onChange={handleChange} placeholder="350000" />
          </div>
          <div className="form-group">
            <label>Estado *</label>
            <select name="estado" value={form.estado} onChange={handleChange}>
              <option>Pagado</option>
              <option>Pendiente</option>
              <option>Atrasado</option>
            </select>
          </div>
        </div>
        {msg && <p style={{marginBottom:10, color: msg.startsWith('✅') ? '#2e7d32' : '#c62828', fontWeight:600}}>{msg}</p>}
        <button className="btn btn-primary" onClick={handleSubmit}>Registrar pago</button>
      </div>

      <div className="card">
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16}}>
          <h3 style={{color:'#1a237e'}}>Historial de pagos</h3>
          <select value={filtroApto} onChange={handleFiltro} style={{padding:'7px 12px', borderRadius:8, border:'1.5px solid #d0d7f0'}}>
            <option value="">Todos los apartamentos</option>
            {aptos.map(a => <option key={a.id_apartamento} value={a.id_apartamento}>Torre {a.torre}-{a.numero}</option>)}
          </select>
        </div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Apto</th><th>Vencimiento</th><th>Fecha Pago</th><th>Valor</th><th>Estado</th></tr></thead>
            <tbody>
              {pagos.map(p => (
                <tr key={p.id_pago}>
                  <td>{p.id_pago}</td>
                  <td>{aptos.find(a=>a.id_apartamento===p.id_apartamento) ? `T${aptos.find(a=>a.id_apartamento===p.id_apartamento).torre}-${aptos.find(a=>a.id_apartamento===p.id_apartamento).numero}` : p.id_apartamento}</td>
                  <td>{p.fecha_vencimiento}</td>
                  <td>{p.fecha_pago || '—'}</td>
                  <td>${p.valor_pagado.toLocaleString('es-CO')}</td>
                  <td><span className={`badge badge-${p.estado.toLowerCase()}`}>{p.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagos.length === 0 && <div className="empty">Sin pagos registrados</div>}
        </div>
      </div>
    </div>
  );
}
