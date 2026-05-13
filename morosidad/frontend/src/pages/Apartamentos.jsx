import React, { useEffect, useState } from 'react';
import { getApartamentos, crearApartamento, getPropietarios } from '../services/api';

export default function Apartamentos() {
  const [lista, setLista]         = useState([]);
  const [propietarios, setProp]   = useState([]);
  const [form, setForm]           = useState({ numero:'', torre:'', id_propietario:'' });
  const [msg, setMsg]             = useState('');

  const cargar = () => {
    getApartamentos().then(r => setLista(r.data));
    getPropietarios().then(r => setProp(r.data));
  };
  useEffect(() => { cargar(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.numero || !form.torre || !form.id_propietario) {
      setMsg('⚠️ Todos los campos son obligatorios'); return;
    }
    try {
      await crearApartamento({ ...form, id_propietario: parseInt(form.id_propietario) });
      setMsg('✅ Apartamento registrado');
      setForm({ numero:'', torre:'', id_propietario:'' });
      cargar();
    } catch(e) {
      setMsg('❌ ' + (e.response?.data?.error || 'Error'));
    }
    setTimeout(() => setMsg(''), 3000);
  };

  const nombreProp = (id) => propietarios.find(p => p.id_propietario === id)?.nombre || id;

  return (
    <div>
      <div className="page-header">
        <h1>🏠 Apartamentos</h1>
        <p>Unidades residenciales del conjunto</p>
      </div>

      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, color:'#1a237e'}}>Registrar apartamento</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Número</label>
            <input type="text" name="numero" value={form.numero} onChange={handleChange} placeholder="Ej: 101" />
          </div>
          <div className="form-group">
            <label>Torre</label>
            <input type="text" name="torre" value={form.torre} onChange={handleChange} placeholder="Ej: A" />
          </div>
          <div className="form-group">
            <label>Propietario</label>
            <select name="id_propietario" value={form.id_propietario} onChange={handleChange}>
              <option value="">Seleccionar…</option>
              {propietarios.map(p => <option key={p.id_propietario} value={p.id_propietario}>{p.nombre}</option>)}
            </select>
          </div>
        </div>
        {msg && <p style={{marginBottom:10, color: msg.startsWith('✅') ? '#2e7d32' : '#c62828'}}>{msg}</p>}
        <button className="btn btn-primary" onClick={handleSubmit}>Registrar</button>
      </div>

      <div className="card">
        <h3 style={{marginBottom:16, color:'#1a237e'}}>Lista de apartamentos</h3>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Torre</th><th>Número</th><th>Propietario</th></tr></thead>
            <tbody>
              {lista.map(a => (
                <tr key={a.id_apartamento}>
                  <td>{a.id_apartamento}</td><td>{a.torre}</td>
                  <td>{a.numero}</td><td>{nombreProp(a.id_propietario)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {lista.length === 0 && <div className="empty">Sin apartamentos registrados</div>}
        </div>
      </div>
    </div>
  );
}
