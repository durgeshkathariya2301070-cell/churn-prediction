from flask import Blueprint, request, jsonify
from models import db, Customer

customers_bp = Blueprint('customers', __name__)


@customers_bp.route('/api/customers', methods=['GET'])
def get_customers():
    search = request.args.get('search', '')
    query = Customer.query

    if search:
        query = query.filter(
            db.or_(
                Customer.name.ilike(f'%{search}%'),
                Customer.email.ilike(f'%{search}%')
            )
        )

    customers = query.order_by(Customer.created_at.desc()).all()
    return jsonify([c.to_dict() for c in customers]), 200


@customers_bp.route('/api/customers/<int:customer_id>', methods=['GET'])
def get_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    return jsonify(customer.to_dict()), 200


@customers_bp.route('/api/customers', methods=['POST'])
def create_customer():
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    required = ['name', 'email', 'tenure', 'monthly_charges', 'contract_type', 'internet_service', 'support_calls']
    missing = [f for f in required if f not in data]
    if missing:
        return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

    # Check duplicate email
    existing = Customer.query.filter_by(email=data['email']).first()
    if existing:
        return jsonify({'error': 'A customer with this email already exists'}), 409

    customer = Customer(
        name=data['name'],
        email=data['email'],
        tenure=int(data['tenure']),
        monthly_charges=float(data['monthly_charges']),
        contract_type=data['contract_type'],
        internet_service=data['internet_service'],
        support_calls=int(data['support_calls']),
        churn_prediction=data.get('churn_prediction'),
        prediction_probability=data.get('prediction_probability')
    )

    db.session.add(customer)
    db.session.commit()

    return jsonify({'message': 'Customer created', 'customer': customer.to_dict()}), 201


@customers_bp.route('/api/customers/<int:customer_id>', methods=['PUT'])
def update_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    if 'name' in data:
        customer.name = data['name']
    if 'email' in data:
        # Check duplicate email
        existing = Customer.query.filter(Customer.email == data['email'], Customer.id != customer_id).first()
        if existing:
            return jsonify({'error': 'A customer with this email already exists'}), 409
        customer.email = data['email']
    if 'tenure' in data:
        customer.tenure = int(data['tenure'])
    if 'monthly_charges' in data:
        customer.monthly_charges = float(data['monthly_charges'])
    if 'contract_type' in data:
        customer.contract_type = data['contract_type']
    if 'internet_service' in data:
        customer.internet_service = data['internet_service']
    if 'support_calls' in data:
        customer.support_calls = int(data['support_calls'])
    if 'churn_prediction' in data:
        customer.churn_prediction = data['churn_prediction']
    if 'prediction_probability' in data:
        customer.prediction_probability = data['prediction_probability']

    db.session.commit()

    return jsonify({'message': 'Customer updated', 'customer': customer.to_dict()}), 200


@customers_bp.route('/api/customers/<int:customer_id>', methods=['DELETE'])
def delete_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    db.session.delete(customer)
    db.session.commit()

    return jsonify({'message': 'Customer deleted'}), 200
