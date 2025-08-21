from django.http import JsonResponse, HttpResponseForbidden, HttpResponseBadRequest
from django.views.decorators.csrf import csrf_exempt
from django.utils.timezone import now, timedelta
from django.contrib.auth.models import User
from django.conf import settings
import json, jwt

from .models import Note, Annex, AuditPhoto
from .auth import make_token, parse_token, login_user
from .utils import base64_to_file

def _get_user(request):
    auth = request.headers.get('Authorization','')
    if auth.startswith('Bearer '):
        uid = parse_token(auth.split(' ',1)[1])
        if uid:
            try: return User.objects.get(id=uid)
            except User.DoesNotExist: pass
    return None

@csrf_exempt
def login_view(request):
    if request.method != 'POST':
        return HttpResponseBadRequest('POST uniquement')
    data = json.loads(request.body.decode())
    user = login_user(data.get('username',''), data.get('password',''))
    if not user:
        return HttpResponseForbidden('Bad credentials')
    # Déclare besoin 2FA (brancher django-two-factor-auth ici)
    return JsonResponse({'need_2fa': True})

@csrf_exempt
def verify_2fa_view(request):
    if request.method != 'POST':
        return HttpResponseBadRequest('POST uniquement')
    data = json.loads(request.body.decode())
    # TODO: valider OTP via django-two-factor-auth; ici OTP "000000" pour dev
    if data.get('otp_token') != '000000':
        return HttpResponseForbidden('OTP invalide')
    # Pour la démo, prendre le premier utilisateur
    user = User.objects.first()
    return JsonResponse({'token': make_token(user)})

def me(request):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    return JsonResponse({'username': user.username, 'roles': ['user']})

def dashboard(request):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    return JsonResponse({'to_read': 0, 'server_time': now().strftime('%Y-%m-%d %H:%M:%S')})

@csrf_exempt
def draft_create(request):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    if request.method != 'POST':
        return HttpResponseBadRequest('POST uniquement')
    data = json.loads(request.body.decode())
    Note.objects.create(author=user, concerne=data.get('concerne','')[:220],
                        faits=data.get('faits',''), observations=data.get('observations',''),
                        evaluation=data.get('evaluation',''), suggestions=data.get('suggestions',''),
                        status='DRAFT')
    return JsonResponse({'ok': True})

@csrf_exempt
def notes_create(request):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    if request.method != 'POST':
        return HttpResponseBadRequest('POST uniquement')
    data = json.loads(request.body.decode())
    n = Note.objects.create(author=user, concerne=data.get('concerne','')[:220],
                        faits=data.get('faits',''), observations=data.get('observations',''),
                        evaluation=data.get('evaluation',''), suggestions=data.get('suggestions',''),
                        status='SUBMITTED', deadline= now()+timedelta(hours=48))
    return JsonResponse({'id': n.id})

def notes_inbox(request):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    items = list(Note.objects.filter(status='SUBMITTED').values('id','concerne','deadline'))
    return JsonResponse(items, safe=False)

@csrf_exempt
def notes_submit(request, pk):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    if request.method != 'POST': return HttpResponseBadRequest('POST uniquement')
    try:
        n = Note.objects.get(id=pk, author=user)
        n.status = 'SUBMITTED'
        n.deadline = now()+timedelta(hours=48)
        n.save()
        return JsonResponse({'ok': True})
    except Note.DoesNotExist:
        return HttpResponseBadRequest('Note introuvable')

@csrf_exempt
def annex_create(request, pk):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    try:
        n = Note.objects.get(id=pk)
    except Note.DoesNotExist:
        return HttpResponseBadRequest('Note introuvable')
    if request.method == 'POST':
        if request.content_type and request.content_type.startswith('multipart/'):
            f = request.FILES.get('file')
            if not f: return HttpResponseBadRequest('Fichier manquant')
            Annex.objects.create(note=n, file=f)
            return JsonResponse({'ok': True})
        else:
            data = json.loads(request.body.decode())
            Annex.objects.create(note=n, link=data.get('link'))
            return JsonResponse({'ok': True})
    return HttpResponseBadRequest('POST uniquement')

@csrf_exempt
def transition(request, pk):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    if request.method != 'POST': return HttpResponseBadRequest('POST uniquement')
    data = json.loads(request.body.decode())
    state = data.get('state')
    valid = ['ACCEPTE','RENVOYE','SANS_BASE','REJETE','SUSPENDU']
    if state not in valid: return HttpResponseBadRequest('Etat invalide')
    try:
        n = Note.objects.get(id=pk)
        if state == 'RENVOYE':
            n.version += 1
        if state == 'SANS_BASE':
            pass # version inchangée
        n.status = state
        n.save()
        return JsonResponse({'ok': True})
    except Note.DoesNotExist:
        return HttpResponseBadRequest('Note introuvable')

@csrf_exempt
def audit_photo(request):
    user = _get_user(request)
    if not user: return HttpResponseForbidden('auth')
    if request.method != 'POST': return HttpResponseBadRequest('POST uniquement')
    data = json.loads(request.body.decode())
    img_b64 = data.get('image_base64')
    if not img_b64: return HttpResponseBadRequest('image_base64 manquant')
    from .utils import base64_to_file
    f = base64_to_file(img_b64, 'unlock.jpg')
    AuditPhoto.objects.create(user=user, image=f)
    return JsonResponse({'ok': True})
