import datetime, jwt
from django.conf import settings
from django.contrib.auth import authenticate

def make_token(user):
    payload = {'uid': user.id, 'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=8)}
    return jwt.encode(payload, settings.JWT_SECRET, algorithm='HS256')

def parse_token(token):
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=['HS256'])
        return payload.get('uid')
    except Exception:
        return None

def login_user(username, password):
    user = authenticate(username=username, password=password)
    return user
