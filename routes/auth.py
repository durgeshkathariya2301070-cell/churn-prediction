from flask import Blueprint, request, jsonify
import jwt
import datetime
from config import Config

auth_bp = Blueprint('auth', __name__)

# Hardcoded users for MVP
USERS = {
    'admin': 'admin123',
    'demo': 'demo123'
}


@auth_bp.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    username = data.get('username', '')
    password = data.get('password', '')

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    if username in USERS and USERS[username] == password:
        token = jwt.encode(
            {
                'user': username,
                'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=Config.JWT_EXPIRATION_HOURS)
            },
            Config.SECRET_KEY,
            algorithm='HS256'
        )
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'username': username
        }), 200
    else:
        return jsonify({'error': 'Invalid credentials'}), 401


@auth_bp.route('/api/logout', methods=['POST'])
def logout():
    return jsonify({'message': 'Logged out successfully'}), 200
