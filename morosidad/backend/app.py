from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, date
import os

app = Flask(__name__)
CORS(app)

# Configuración de base de datos
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'morosidad.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'clave-secreta-desarrollo-2026'

db = SQLAlchemy(app)

# ─────────────────────────────────────────
# MODELOS
# ─────────────────────────────────────────

class Propietario(db.Model):
    __tablename__ = 'propietario'
    id_propietario = db.Column(db.Integer, primary_key=True)
    nombre         = db.Column(db.String(120), nullable=False)
    cedula         = db.Column(db.String(20), unique=True, nullable=False)
    telefono       = db.Column(db.String(20))
    correo         = db.Column(db.String(120))
    apartamentos   = db.relationship('Apartamento', backref='propietario', lazy=True)

    def to_dict(self):
        return {
            'id_propietario': self.id_propietario,
            'nombre': self.nombre,
            'cedula': self.cedula,
            'telefono': self.telefono,
            'correo': self.correo
        }


class Apartamento(db.Model):
    __tablename__ = 'apartamento'
    id_apartamento = db.Column(db.Integer, primary_key=True)
    numero         = db.Column(db.String(10), nullable=False)
    torre          = db.Column(db.String(10), nullable=False)
    id_propietario = db.Column(db.Integer, db.ForeignKey('propietario.id_propietario'), nullable=False)
    pagos          = db.relationship('Pago', backref='apartamento', lazy=True)
    alertas        = db.relationship('Alerta', backref='apartamento', lazy=True)
    predicciones   = db.relationship('Prediccion', backref='apartamento', lazy=True)

    def to_dict(self):
        return {
            'id_apartamento': self.id_apartamento,
            'numero': self.numero,
            'torre': self.torre,
            'id_propietario': self.id_propietario
        }


class Pago(db.Model):
    __tablename__ = 'pago'
    id_pago        = db.Column(db.Integer, primary_key=True)
    id_apartamento = db.Column(db.Integer, db.ForeignKey('apartamento.id_apartamento'), nullable=False)
    fecha_pago     = db.Column(db.Date, nullable=True)
    fecha_vencimiento = db.Column(db.Date, nullable=False)
    valor_pagado   = db.Column(db.Float, nullable=False)
    estado         = db.Column(db.String(20), nullable=False)  # Pagado, Pendiente, Atrasado

    def to_dict(self):
        return {
            'id_pago': self.id_pago,
            'id_apartamento': self.id_apartamento,
            'fecha_pago': self.fecha_pago.isoformat() if self.fecha_pago else None,
            'fecha_vencimiento': self.fecha_vencimiento.isoformat(),
            'valor_pagado': self.valor_pagado,
            'estado': self.estado
        }


class Prediccion(db.Model):
    __tablename__ = 'prediccion'
    id_prediccion         = db.Column(db.Integer, primary_key=True)
    id_apartamento        = db.Column(db.Integer, db.ForeignKey('apartamento.id_apartamento'), nullable=False)
    probabilidad_morosidad = db.Column(db.Float, nullable=False)
    nivel_riesgo          = db.Column(db.String(10), nullable=False)  # Bajo, Medio, Alto
    fecha_prediccion      = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id_prediccion': self.id_prediccion,
            'id_apartamento': self.id_apartamento,
            'probabilidad_morosidad': round(self.probabilidad_morosidad, 4),
            'nivel_riesgo': self.nivel_riesgo,
            'fecha_prediccion': self.fecha_prediccion.isoformat()
        }


class Alerta(db.Model):
    __tablename__ = 'alerta'
    id_alerta      = db.Column(db.Integer, primary_key=True)
    id_apartamento = db.Column(db.Integer, db.ForeignKey('apartamento.id_apartamento'), nullable=False)
    tipo_alerta    = db.Column(db.String(60), nullable=False)
    nivel_riesgo   = db.Column(db.String(10), nullable=False)
    fecha_generacion = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id_alerta': self.id_alerta,
            'id_apartamento': self.id_apartamento,
            'tipo_alerta': self.tipo_alerta,
            'nivel_riesgo': self.nivel_riesgo,
            'fecha_generacion': self.fecha_generacion.isoformat()
        }


# ─────────────────────────────────────────
# MÓDULO DE IA (sin dependencias externas)
# ─────────────────────────────────────────

def calcular_riesgo(id_apartamento: int):
    """
    Modelo predictivo de regresión logística simplificada.
    Variables:
      - frecuencia_retrasos : proporción de pagos con atraso
      - dias_promedio_atraso: días promedio de retraso
      - deuda_acumulada     : suma de pagos en estado 'Atrasado' o 'Pendiente'
      - acuerdos_previos   : si existen más de 2 pagos atrasados (proxy de acuerdos)

    Retorna (probabilidad float 0–1, nivel_riesgo str)
    """
    pagos = Pago.query.filter_by(id_apartamento=id_apartamento).all()
    total = len(pagos)
    if total == 0:
        return 0.0, 'Bajo'

    atrasados = [p for p in pagos if p.estado == 'Atrasado']
    pendientes = [p for p in pagos if p.estado == 'Pendiente']

    frecuencia_retrasos = len(atrasados) / total

    # Calcular días de atraso
    dias_atraso = []
    for p in atrasados:
        if p.fecha_pago and p.fecha_vencimiento:
            delta = (p.fecha_pago - p.fecha_vencimiento).days
            if delta > 0:
                dias_atraso.append(delta)
        elif not p.fecha_pago:
            dias_atraso.append((date.today() - p.fecha_vencimiento).days)

    dias_promedio = sum(dias_atraso) / len(dias_atraso) if dias_atraso else 0

    deuda_acumulada = sum(p.valor_pagado for p in atrasados + pendientes)
    acuerdos_previos = 1 if len(atrasados) > 2 else 0

    # Pesos calibrados
    score = (
        0.45 * frecuencia_retrasos
        + 0.25 * min(dias_promedio / 90, 1.0)  # normalizado a 90 días
        + 0.20 * min(deuda_acumulada / 1_000_000, 1.0)  # normalizado a 1M COP
        + 0.10 * acuerdos_previos
    )
    # Convertir a probabilidad con función logística
    import math
    prob = 1 / (1 + math.exp(-10 * (score - 0.5)))

    if prob < 0.35:
        nivel = 'Bajo'
    elif prob < 0.65:
        nivel = 'Medio'
    else:
        nivel = 'Alto'

    return round(prob, 4), nivel


# ─────────────────────────────────────────
# ENDPOINTS
# ─────────────────────────────────────────

@app.route('/')
def index():
    return jsonify({'mensaje': 'API Sistema Predictivo de Morosidad v1.0', 'estado': 'activo'})


# --- Propietarios ---
@app.route('/propietarios', methods=['POST'])
def crear_propietario():
    data = request.get_json()
    if not data or not data.get('nombre') or not data.get('cedula'):
        return jsonify({'error': 'nombre y cedula son obligatorios'}), 400
    if Propietario.query.filter_by(cedula=data['cedula']).first():
        return jsonify({'error': 'Ya existe un propietario con esa cédula'}), 409
    p = Propietario(
        nombre=data['nombre'],
        cedula=data['cedula'],
        telefono=data.get('telefono', ''),
        correo=data.get('correo', '')
    )
    db.session.add(p)
    db.session.commit()
    return jsonify(p.to_dict()), 201


@app.route('/propietarios', methods=['GET'])
def listar_propietarios():
    propietarios = Propietario.query.all()
    return jsonify([p.to_dict() for p in propietarios])


@app.route('/propietarios/<int:id>', methods=['GET'])
def obtener_propietario(id):
    p = Propietario.query.get_or_404(id)
    return jsonify(p.to_dict())


# --- Apartamentos ---
@app.route('/apartamentos', methods=['POST'])
def crear_apartamento():
    data = request.get_json()
    if not data or not data.get('numero') or not data.get('torre') or not data.get('id_propietario'):
        return jsonify({'error': 'numero, torre e id_propietario son obligatorios'}), 400
    a = Apartamento(
        numero=data['numero'],
        torre=data['torre'],
        id_propietario=data['id_propietario']
    )
    db.session.add(a)
    db.session.commit()
    return jsonify(a.to_dict()), 201


@app.route('/apartamentos', methods=['GET'])
def listar_apartamentos():
    apts = Apartamento.query.all()
    return jsonify([a.to_dict() for a in apts])


# --- Pagos ---
@app.route('/pagos', methods=['POST'])
def registrar_pago():
    data = request.get_json()
    requeridos = ['id_apartamento', 'fecha_vencimiento', 'valor_pagado', 'estado']
    for campo in requeridos:
        if campo not in data:
            return jsonify({'error': f'Campo requerido: {campo}'}), 400

    estados_validos = ['Pagado', 'Pendiente', 'Atrasado']
    if data['estado'] not in estados_validos:
        return jsonify({'error': f"Estado debe ser uno de: {', '.join(estados_validos)}"}), 400

    pago = Pago(
        id_apartamento=data['id_apartamento'],
        fecha_pago=datetime.strptime(data['fecha_pago'], '%Y-%m-%d').date() if data.get('fecha_pago') else None,
        fecha_vencimiento=datetime.strptime(data['fecha_vencimiento'], '%Y-%m-%d').date(),
        valor_pagado=float(data['valor_pagado']),
        estado=data['estado']
    )
    db.session.add(pago)
    db.session.commit()

    # Recalcular predicción y alerta automáticamente
    prob, nivel = calcular_riesgo(data['id_apartamento'])
    pred = Prediccion(
        id_apartamento=data['id_apartamento'],
        probabilidad_morosidad=prob,
        nivel_riesgo=nivel
    )
    db.session.add(pred)

    if nivel in ('Medio', 'Alto'):
        alerta = Alerta(
            id_apartamento=data['id_apartamento'],
            tipo_alerta=f'Riesgo {nivel} de morosidad detectado',
            nivel_riesgo=nivel
        )
        db.session.add(alerta)

    db.session.commit()
    return jsonify({'pago': pago.to_dict(), 'prediccion': pred.to_dict()}), 201


@app.route('/pagos', methods=['GET'])
def listar_pagos():
    apt_id = request.args.get('id_apartamento')
    if apt_id:
        pagos = Pago.query.filter_by(id_apartamento=int(apt_id)).all()
    else:
        pagos = Pago.query.all()
    return jsonify([p.to_dict() for p in pagos])


# --- Predicciones ---
@app.route('/predicciones', methods=['GET'])
def listar_predicciones():
    apt_id = request.args.get('id_apartamento')
    if apt_id:
        preds = Prediccion.query.filter_by(id_apartamento=int(apt_id)).order_by(Prediccion.fecha_prediccion.desc()).all()
    else:
        preds = Prediccion.query.order_by(Prediccion.fecha_prediccion.desc()).all()
    return jsonify([p.to_dict() for p in preds])


@app.route('/predicciones/calcular/<int:id_apartamento>', methods=['POST'])
def calcular_prediccion(id_apartamento):
    Apartamento.query.get_or_404(id_apartamento)
    prob, nivel = calcular_riesgo(id_apartamento)
    pred = Prediccion(
        id_apartamento=id_apartamento,
        probabilidad_morosidad=prob,
        nivel_riesgo=nivel
    )
    db.session.add(pred)
    if nivel in ('Medio', 'Alto'):
        alerta = Alerta(
            id_apartamento=id_apartamento,
            tipo_alerta=f'Riesgo {nivel} de morosidad detectado',
            nivel_riesgo=nivel
        )
        db.session.add(alerta)
    db.session.commit()
    return jsonify(pred.to_dict()), 201


# --- Alertas ---
@app.route('/alertas', methods=['GET'])
def listar_alertas():
    nivel = request.args.get('nivel')
    if nivel:
        alertas = Alerta.query.filter_by(nivel_riesgo=nivel).order_by(Alerta.fecha_generacion.desc()).all()
    else:
        alertas = Alerta.query.order_by(Alerta.fecha_generacion.desc()).all()
    return jsonify([a.to_dict() for a in alertas])


# --- Dashboard ---
@app.route('/dashboard', methods=['GET'])
def dashboard():
    total_propietarios = Propietario.query.count()
    total_apartamentos = Apartamento.query.count()
    total_pagos        = Pago.query.count()
    pagos_atrasados    = Pago.query.filter_by(estado='Atrasado').count()
    pagos_pendientes   = Pago.query.filter_by(estado='Pendiente').count()
    alertas_altas      = Alerta.query.filter_by(nivel_riesgo='Alto').count()
    alertas_medias     = Alerta.query.filter_by(nivel_riesgo='Medio').count()

    tasa_morosidad = round((pagos_atrasados / total_pagos * 100), 2) if total_pagos > 0 else 0

    return jsonify({
        'total_propietarios': total_propietarios,
        'total_apartamentos': total_apartamentos,
        'total_pagos': total_pagos,
        'pagos_atrasados': pagos_atrasados,
        'pagos_pendientes': pagos_pendientes,
        'tasa_morosidad_porcentaje': tasa_morosidad,
        'alertas_altas': alertas_altas,
        'alertas_medias': alertas_medias
    })


# ─────────────────────────────────────────
# INICIALIZACIÓN
# ─────────────────────────────────────────

def seed_data():
    """Carga datos de prueba si la BD está vacía."""
    if Propietario.query.count() > 0:
        return

    propietarios = [
        Propietario(nombre='Carlos Mendoza', cedula='1001234567', telefono='3001234567', correo='carlos@email.com'),
        Propietario(nombre='Ana Ramírez',    cedula='1009876543', telefono='3109876543', correo='ana@email.com'),
        Propietario(nombre='Luis Herrera',   cedula='1005555555', telefono='3205555555', correo='luis@email.com'),
        Propietario(nombre='María Torres',   cedula='1007777777', telefono='3007777777', correo='maria@email.com'),
        Propietario(nombre='Jorge Castillo', cedula='1002222222', telefono='3102222222', correo='jorge@email.com'),
    ]
    db.session.add_all(propietarios)
    db.session.flush()

    apartamentos = [
        Apartamento(numero='101', torre='A', id_propietario=propietarios[0].id_propietario),
        Apartamento(numero='202', torre='A', id_propietario=propietarios[1].id_propietario),
        Apartamento(numero='301', torre='B', id_propietario=propietarios[2].id_propietario),
        Apartamento(numero='102', torre='B', id_propietario=propietarios[3].id_propietario),
        Apartamento(numero='403', torre='C', id_propietario=propietarios[4].id_propietario),
    ]
    db.session.add_all(apartamentos)
    db.session.flush()

    # Historial de pagos para simular diferentes perfiles de riesgo
    from datetime import timedelta
    pagos_seed = [
        # Apto 101 - Bajo riesgo (siempre paga)
        Pago(id_apartamento=apartamentos[0].id_apartamento, fecha_vencimiento=date(2025,1,5), fecha_pago=date(2025,1,4), valor_pagado=350000, estado='Pagado'),
        Pago(id_apartamento=apartamentos[0].id_apartamento, fecha_vencimiento=date(2025,2,5), fecha_pago=date(2025,2,5), valor_pagado=350000, estado='Pagado'),
        Pago(id_apartamento=apartamentos[0].id_apartamento, fecha_vencimiento=date(2025,3,5), fecha_pago=date(2025,3,3), valor_pagado=350000, estado='Pagado'),
        # Apto 202 - Riesgo medio
        Pago(id_apartamento=apartamentos[1].id_apartamento, fecha_vencimiento=date(2025,1,5), fecha_pago=date(2025,1,20), valor_pagado=350000, estado='Atrasado'),
        Pago(id_apartamento=apartamentos[1].id_apartamento, fecha_vencimiento=date(2025,2,5), fecha_pago=date(2025,2,5),  valor_pagado=350000, estado='Pagado'),
        Pago(id_apartamento=apartamentos[1].id_apartamento, fecha_vencimiento=date(2025,3,5), fecha_pago=None,            valor_pagado=350000, estado='Atrasado'),
        # Apto 301 - Alto riesgo
        Pago(id_apartamento=apartamentos[2].id_apartamento, fecha_vencimiento=date(2025,1,5), fecha_pago=date(2025,2,10), valor_pagado=400000, estado='Atrasado'),
        Pago(id_apartamento=apartamentos[2].id_apartamento, fecha_vencimiento=date(2025,2,5), fecha_pago=None,            valor_pagado=400000, estado='Atrasado'),
        Pago(id_apartamento=apartamentos[2].id_apartamento, fecha_vencimiento=date(2025,3,5), fecha_pago=None,            valor_pagado=400000, estado='Atrasado'),
        Pago(id_apartamento=apartamentos[2].id_apartamento, fecha_vencimiento=date(2025,4,5), fecha_pago=None,            valor_pagado=400000, estado='Pendiente'),
        # Apto 102 - Bajo riesgo
        Pago(id_apartamento=apartamentos[3].id_apartamento, fecha_vencimiento=date(2025,1,5), fecha_pago=date(2025,1,5), valor_pagado=320000, estado='Pagado'),
        Pago(id_apartamento=apartamentos[3].id_apartamento, fecha_vencimiento=date(2025,2,5), fecha_pago=date(2025,2,4), valor_pagado=320000, estado='Pagado'),
        # Apto 403 - Riesgo medio
        Pago(id_apartamento=apartamentos[4].id_apartamento, fecha_vencimiento=date(2025,1,5), fecha_pago=date(2025,1,18), valor_pagado=380000, estado='Atrasado'),
        Pago(id_apartamento=apartamentos[4].id_apartamento, fecha_vencimiento=date(2025,2,5), fecha_pago=None,            valor_pagado=380000, estado='Pendiente'),
    ]
    db.session.add_all(pagos_seed)
    db.session.flush()

    # Calcular predicciones iniciales
    for apt in apartamentos:
        prob, nivel = calcular_riesgo(apt.id_apartamento)
        pred = Prediccion(id_apartamento=apt.id_apartamento, probabilidad_morosidad=prob, nivel_riesgo=nivel)
        db.session.add(pred)
        if nivel in ('Medio', 'Alto'):
            alerta = Alerta(id_apartamento=apt.id_apartamento, tipo_alerta=f'Riesgo {nivel} detectado en inicialización', nivel_riesgo=nivel)
            db.session.add(alerta)

    db.session.commit()
    print("✅ Datos de prueba cargados correctamente.")


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        seed_data()
    app.run(debug=True, port=5000)
