from django.contrib import admin
from .models import Threat, Dossier, Note, Annex, AuditPhoto
admin.site.register(Threat)
admin.site.register(Dossier)
admin.site.register(Note)
admin.site.register(Annex)
admin.site.register(AuditPhoto)
