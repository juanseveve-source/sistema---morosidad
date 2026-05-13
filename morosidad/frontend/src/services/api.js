import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000' });

export const getPropietarios    = ()       => API.get('/propietarios');
export const crearPropietario   = (data)   => API.post('/propietarios', data);
export const getApartamentos    = ()       => API.get('/apartamentos');
export const crearApartamento   = (data)   => API.post('/apartamentos', data);
export const getPagos           = (id)     => API.get('/pagos', { params: id ? { id_apartamento: id } : {} });
export const registrarPago      = (data)   => API.post('/pagos', data);
export const getPredicciones    = (id)     => API.get('/predicciones', { params: id ? { id_apartamento: id } : {} });
export const calcularPrediccion = (id)     => API.post(`/predicciones/calcular/${id}`);
export const getAlertas         = (nivel)  => API.get('/alertas', { params: nivel ? { nivel } : {} });
export const getDashboard       = ()       => API.get('/dashboard');

export default API;
