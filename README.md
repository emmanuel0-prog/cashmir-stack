# CASHMIR1.0 / KOLON1.0 — Monorepo (Frontend React+Vite+Tailwind & Backend Django)
 
Ce dépôt contient un socle prêt à déployer correspondant au cahier de charge (Notes, Traitement, Validation, Clôture, Profil; rédaction en 5 blocs, drafts non numérotés, annexes fichiers+liens, états Accepté/Renvoyé/Sans Base/Rejeté/Suspendu, alertes de délai; dashboard verrouillé avec capture photo discrète, 2FA, IP fixes, VPN, VITE_API_URL).

## Structure
```
frontend/      # React + Vite + Tailwind
backend/       # Django + DRF (+ hooks 2FA via django-two-factor-auth)
nginx/         # Exemple de config Nginx (frontend static + backend gunicorn/uvicorn)
infra/         # Scripts et services systemd (optionnel)
.env.example   # Variables d'env racine (Codespaces / docker-compose)
```

## Exigences
- Accès via VPN (côté infra/réseau). Le code applique des contrôles d'IP autorisées (ALLOWLIST) et refuse hors-VPN.
- Auth (user+pass+2FA). Backend expose des endpoints OTP prêts à brancher à `django-two-factor-auth`.
- Frontend consomme l'API via `VITE_API_URL`.

## Lancement local (dev)
```bash
# Frontend
cd frontend
cp .env.example .env
npm i
npm run dev

# Backend
cd ../backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 0.0.0.0:8000
```

## Build & déploiement (Nginx + systemd)
1) Build frontend:
```bash
cd frontend && npm run build
```
2) Collecte statiques backend:
```bash
cd ../backend && python manage.py collectstatic --noinput
```
3) Nginx (exemple dans `nginx/cashmir.conf`):
- Sert `/var/www/cashmir-frontend/dist` en statique
- Reverse proxy vers `http://127.0.0.1:8001` (gunicorn/uvicorn) pour le backend

4) Lancer gunicorn (service exemple dans `infra/cashmir-backend.service`).

## Sécurité / Réseau
- **VPN obligatoire**: ajouter un firewall rule qui expose Nginx seulement sur l'IP fixe attendue et/ou interface VPN.
- **IP Allowlist**: variable `ALLOWED_IPS="10.8.0.0/16,192.168.0.0/24"` côté backend.
- **2FA**: endpoints prévus, activer l'app (TOTP/SMS) avec `django-two-factor-auth` et `django-otp`.

## API rapide
- `POST /api/auth/login/` {username, password} → {token} (JWT simple pour dev)
- `POST /api/auth/2fa/verify/` {otp_token} → {ok}
- `GET /api/me/` → profil
- CRUD `notes`, `drafts`, `annexes`
- Transitions: `POST /api/notes/{id}/transition/` {state}
- Upload: `POST /api/notes/{id}/annexes/` (file or link)
- Audit photo: `POST /api/audit/unlock-photo/` (base64) 

## ENV Racine (.env)
- `VITE_API_URL=https://votre-api.exemple.local`
- `DJANGO_SECRET_KEY=change-me`
- `DJANGO_DEBUG=false`
- `DJANGO_ALLOWED_HOSTS=exemple.local,127.0.0.1,localhost`
- `ALLOWED_IPS=10.8.0.0/16,192.168.0.0/24`
- `JWT_SECRET=change-me`
