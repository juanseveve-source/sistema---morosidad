import React, { useEffect, useState } from 'react';
import { getPropietarios, crearPropietario } from '../services/api';

export default function Propietarios() {
  const [lista, setLista] = useState([]);
  const [form, setForm]   = useState({ nombre:'', cedula:'', telefono:'', correo:'' });
  const [msg, setMsg]     = useState('');

  const cargar = () => getPropietarios().then(r => setLista(r.data));
  useEffect(() => { cargar(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.nombre || !form.cedula) { setMsg('⚠️ Nombre y cédula son obligatorios'); return; }
    try {
      await crearPropietario(form);
      setMsg('✅ Propietario registrado');
      setForm({ nombre:'', cedula:'', telefono:'', correo:'' });
      cargar();
    } catch(e) {
      setMsg('❌ ' + (e.response?.data?.error || 'Error al registrar'));
    }
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <div>
      <div className="page-header">
        <h1>👤 Propietarios</h1>
        <p>Gestión de propietarios del conjunto</p>
      </div>

      <div className="card" style={{marginBottom:24}}>
        <h3 style={{marginBottom:16, color:'#1a237e'}}>Registrar nuevo propietario</h3>
        <div className="form-grid">
          {[['nombre','Nombre completo','text'],['cedula','Cédula','text'],['telefono','Teléfono','text'],['correo','Correo electrónico','email']].map(([n,l,t]) => (
            <div className="form-group" key={n}>
              <label>{l}</label>
              <input type={t} name={n} value={form[n]} onChange={handleChange} placeholder={l} />
            </div>
          ))}
        </div>
        {msg && <p style={{marginBottom:10, color: msg.startsWith('✅') ? '#2e7d32' : '#c62828'}}>{msg}</p>}
        <button className="btn btn-primary" onClick={handleSubmit}>Registrar</button>
      </div>

      <div className="card">
        <h3 style={{marginBottom:16, color:'#1a237e'}}>Lista de propietarios</h3>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Nombre</th><th>Cédula</th><th>Teléfono</th><th>Correo</th></tr></thead>
            <tbody>
              {lista.map(p => (
                <tr key={p.id_propietario}>
                  <td>{p.id_propietario}</td><td>{p.nombre}</td>
                  <td>{p.cedula}</td><td>{p.telefono}</td><td>{p.correo}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {lista.length === 0 && <div className="empty">Sin propietarios registrados</div>}
        </div>
      </div>
    </div>
  );
}
