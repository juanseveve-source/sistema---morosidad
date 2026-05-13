# 🏢 Sistema Predictivo de Morosidad — Propiedad Horizontal

> Proyecto académico — Ingeniería de Software | Universidad Tecnológica de Bolívar | 2026

---

## Integrantes
| Nombre | Código |
|--------|--------|
| Juan David Villafañe Gómez | T00079106 |
| Juan Sebastián Vergara | T00079312 |
| Andrés Mauricio Buelvas Esquivel | T00068400 |

---

## Descripción

Sistema web que utiliza **Inteligencia Artificial** para predecir el riesgo de morosidad en conjuntos residenciales de propiedad horizontal. El sistema analiza el historial de pagos de cada unidad y genera alertas tempranas para que el administrador pueda actuar de forma preventiva antes de que el incumplimiento se materialice.

---

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Backend | Python 3.11 + Flask + SQLAlchemy |
| Base de datos | SQLite (desarrollo) / PostgreSQL (producción) |
| Frontend | React 18 + React Router + Recharts |
| Modelo IA | Regresión logística (implementación propia, sin dependencias externas) |

---

## Estructura del proyecto

```
morosidad/
├── backend/
│   ├── app.py              # API REST + modelo de IA + BD
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js          # Rutas y layout principal
│   │   ├── App.css         # Estilos globales
│   │   ├── index.js
│   │   ├── services/
│   │   │   └── api.js      # Cliente HTTP (axios)
│   │   └── pages/
│   │       ├── Dashboard.jsx
│   │       ├── Propietarios.jsx
│   │       ├── Apartamentos.jsx
│   │       ├── Pagos.jsx
│   │       ├── Predicciones.jsx
│   │       └── Alertas.jsx
│   └── package.json
└── README.md
```

---

## Instalación y ejecución

### Prerrequisitos
- Python 3.9+
- Node.js 18+
- npm 9+

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

El servidor estará disponible en `http://localhost:5000`  
Al iniciar por primera vez se crean las tablas y se cargan datos de prueba automáticamente.

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

La aplicación estará disponible en `http://localhost:3000`

---

## API REST

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Estado de la API |
| POST | `/propietarios` | Registrar propietario |
| GET | `/propietarios` | Listar propietarios |
| POST | `/apartamentos` | Registrar apartamento |
| GET | `/apartamentos` | Listar apartamentos |
| POST | `/pagos` | Registrar pago (recalcula predicción automáticamente) |
| GET | `/pagos?id_apartamento=X` | Historial de pagos |
| GET | `/predicciones` | Historial de predicciones |
| POST | `/predicciones/calcular/{id}` | Calcular predicción manual |
| GET | `/alertas?nivel=Alto` | Consultar alertas |
| GET | `/dashboard` | Métricas consolidadas |

### Ejemplo: registrar un pago

```bash
curl -X POST http://localhost:5000/pagos \
  -H "Content-Type: application/json" \
  -d '{
    "id_apartamento": 1,
    "fecha_vencimiento": "2026-05-05",
    "fecha_pago": null,
    "valor_pagado": 350000,
    "estado": "Atrasado"
  }'
```

---

## Modelo Predictivo

El modelo implementa una **regresión logística** que combina cuatro variables:

| Variable | Peso | Descripción |
|----------|------|-------------|
| Frecuencia de retrasos | 45% | Proporción de pagos en estado Atrasado |
| Días promedio de atraso | 25% | Promedio normalizado a 90 días |
| Deuda acumulada | 20% | Monto total pendiente normalizado a $1M COP |
| Acuerdos previos | 10% | Si existen más de 2 pagos atrasados (proxy) |

La puntuación se transforma con una **función sigmoide** para obtener una probabilidad de 0 a 1.

**Clasificación:**
- `Bajo` → probabilidad < 35%
- `Medio` → 35% ≤ probabilidad < 65%  
- `Alto` → probabilidad ≥ 65%

---

## Datos de prueba

Al iniciar el sistema se cargan automáticamente 5 propietarios con distintos perfiles de riesgo:

| Torre | Apto | Perfil |
|-------|------|--------|
| A | 101 | Bajo riesgo — pagos al día |
| A | 202 | Riesgo medio — un atraso |
| B | 301 | Alto riesgo — múltiples atrasos |
| B | 102 | Bajo riesgo — pagos puntuales |
| C | 403 | Riesgo medio — atraso reciente |

---

## Despliegue recomendado (GitHub)

```bash
git init
git add .
git commit -m "feat: sistema predictivo de morosidad v1.0"
git remote add origin https://github.com/TU_USUARIO/sistema-morosidad.git
git push -u origin main
```

Para despliegue en la nube (gratis):
- **Backend**: [Render.com](https://render.com) o [Railway.app](https://railway.app)
- **Frontend**: [Vercel](https://vercel.com) o [Netlify](https://netlify.com)
- **BD producción**: PostgreSQL en Render (free tier)

---

## Consideraciones éticas

- Los datos de propietarios deben tratarse bajo la **Ley 1581 de 2012** (protección de datos personales en Colombia).
- El sistema es una **herramienta de apoyo**, no reemplaza la decisión humana del administrador.
- Los criterios de clasificación son transparentes y auditables.
- Se recomienda notificar a los residentes sobre el uso del sistema predictivo.
