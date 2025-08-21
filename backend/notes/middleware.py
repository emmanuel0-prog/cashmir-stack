from django.http import HttpResponseForbidden
from django.conf import settings
import ipaddress

def _ip_in_cidr(ip, cidr):
    try:
        return ipaddress.ip_address(ip) in ipaddress.ip_network(cidr, strict=False)
    except Exception:
        return False

class IPAllowlistMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
    def __call__(self, request):
        allowed = settings.ALLOWED_IPS
        if allowed:
            ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR','')).split(',')[0].strip()
            ok = any((_ip_in_cidr(ip, cidr) or ip == cidr) for cidr in allowed)
            if not ok:
                return HttpResponseForbidden('IP non autorisée (VPN requis)')
        return self.get_response(request)
