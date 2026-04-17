import os
import json
import random
from datetime import datetime, timedelta
from flask import Flask, send_from_directory
from flask_cors import CORS
from config import Config
from models import db, Customer


def seed_sample_customers():
    """Seed the database with sample customer data for demo."""
    if Customer.query.count() > 0:
        return

    first_names = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda',
                   'David', 'Elizabeth', 'William', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
                   'Thomas', 'Sarah', 'Christopher', 'Karen', 'Daniel', 'Lisa', 'Matthew', 'Nancy',
                   'Anthony', 'Betty', 'Mark', 'Margaret', 'Steven', 'Sandra']
    last_names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
                  'Rodriguez', 'Martinez', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore']
    contracts = ['Month-to-month', 'One year', 'Two year']
    services = ['DSL', 'Fiber optic', 'No']

    random.seed(42)
    customers = []

    for i in range(30):
        fname = random.choice(first_names)
        lname = random.choice(last_names)
        name = f"{fname} {lname}"
        email = f"{fname.lower()}.{lname.lower()}{i}@email.com"
        tenure = random.randint(1, 72)
        monthly = round(random.uniform(20, 120), 2)
        contract = random.choice(contracts)
        internet = random.choice(services)
        support = random.randint(0, 9)

        # Simple churn logic for demo
        churn = 1 if (tenure < 12 and monthly > 70 and contract == 'Month-to-month') or support > 6 else 0
        prob = round(random.uniform(0.7, 0.95) if churn else random.uniform(0.05, 0.35), 4)

        created = datetime.utcnow() - timedelta(days=random.randint(0, 180))

        customers.append(Customer(
            name=name, email=email, tenure=tenure, monthly_charges=monthly,
            contract_type=contract, internet_service=internet, support_calls=support,
            churn_prediction=churn, prediction_probability=prob, created_at=created
        ))

    db.session.bulk_save_objects(customers)
    db.session.commit()
    print(f"  Seeded {len(customers)} sample customers.")


def create_app():
    app = Flask(__name__, static_folder='static', template_folder='templates')
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    CORS(app)

    # Register blueprints
    from routes.auth import auth_bp
    from routes.customers import customers_bp
    from routes.predict import predict_bp
    from routes.dashboard import dashboard_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(customers_bp)
    app.register_blueprint(predict_bp)
    app.register_blueprint(dashboard_bp)

    # Serve frontend
    @app.route('/')
    def index():
        return send_from_directory('templates', 'index.html')

    # Create tables and seed data
    with app.app_context():
        db.create_all()
        seed_sample_customers()

    return app


if __name__ == '__main__':
    app = create_app()
    port = int(os.environ.get('PORT', 5000))
    print(f"\n  🚀 Churn Prediction Platform running at http://localhost:{port}")
    print(f"  📊 Login: admin / admin123\n")
    app.run(debug=True, host='0.0.0.0', port=port)
