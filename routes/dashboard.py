from flask import Blueprint, jsonify
from models import db, Customer
from sqlalchemy import func

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/api/stats', methods=['GET'])
def get_stats():
    total_customers = Customer.query.count()
    churn_count = Customer.query.filter_by(churn_prediction=1).count()
    active_count = total_customers - churn_count
    retention_rate = round((active_count / total_customers * 100), 1) if total_customers > 0 else 0

    # Monthly trends — group customers by creation month
    monthly_data = db.session.query(
        func.strftime('%Y-%m', Customer.created_at).label('month'),
        func.count(Customer.id).label('total'),
        func.sum(db.case((Customer.churn_prediction == 1, 1), else_=0)).label('churned')
    ).group_by('month').order_by('month').all()

    monthly_trends = []
    for row in monthly_data:
        monthly_trends.append({
            'month': row.month or 'Unknown',
            'total': row.total,
            'churned': int(row.churned or 0)
        })

    # Contract type distribution
    contract_dist = db.session.query(
        Customer.contract_type,
        func.count(Customer.id)
    ).group_by(Customer.contract_type).all()

    contract_distribution = {ct: count for ct, count in contract_dist}

    # Internet service distribution
    internet_dist = db.session.query(
        Customer.internet_service,
        func.count(Customer.id)
    ).group_by(Customer.internet_service).all()

    internet_distribution = {ist: count for ist, count in internet_dist}

    return jsonify({
        'total_customers': total_customers,
        'churn_count': churn_count,
        'active_count': active_count,
        'retention_rate': retention_rate,
        'monthly_trends': monthly_trends,
        'contract_distribution': contract_distribution,
        'internet_distribution': internet_distribution
    }), 200
