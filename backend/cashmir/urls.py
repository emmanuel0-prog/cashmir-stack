from django.contrib import admin
from django.urls import path, include
from notes import views as v

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/login/', v.login_view),
    path('api/auth/2fa/verify/', v.verify_2fa_view),
    path('api/me/', v.me),
    path('api/dashboard/', v.dashboard),
    path('api/drafts/', v.draft_create),
    path('api/notes/', v.notes_create),
    path('api/notes/inbox/', v.notes_inbox),
    path('api/notes/<int:pk>/submit/', v.notes_submit),
    path('api/notes/<int:pk>/annexes/', v.annex_create),
    path('api/notes/<int:pk>/transition/', v.transition),
    path('api/audit/unlock-photo/', v.audit_photo),
]