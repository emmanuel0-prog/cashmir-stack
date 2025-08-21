from django.db import models
from django.contrib.auth.models import User

class Threat(models.Model):
    name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

class Dossier(models.Model):
    title = models.CharField(max_length=255)
    threat = models.ForeignKey(Threat, on_delete=models.CASCADE, related_name='dossiers')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    closed = models.BooleanField(default=False)

class Note(models.Model):
    STATUS_CHOICES = [
        ('DRAFT','Draft'),
        ('SUBMITTED','Soumise'),
        ('ACCEPTE','Accepté'),
        ('RENVOYE','Renvoyé'),
        ('SANS_BASE','Sans Base'),
        ('REJETE','Rejeté'),
        ('SUSPENDU','Suspendu'),
        ('CLOTURE','Clôturée'),
    ]
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    dossier = models.ForeignKey(Dossier, on_delete=models.SET_NULL, null=True, blank=True)
    concerne = models.CharField(max_length=220)
    faits = models.TextField()
    observations = models.TextField()
    evaluation = models.TextField()
    suggestions = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    version = models.IntegerField(default=1)
    deadline = models.DateTimeField(null=True, blank=True)
    schema = models.IntegerField(default=1) # schéma 1..9
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Annex(models.Model):
    note = models.ForeignKey(Note, on_delete=models.CASCADE, related_name='annexes')
    file = models.FileField(upload_to='annexes/', null=True, blank=True)
    link = models.URLField(null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

class AuditPhoto(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    image = models.ImageField(upload_to='audit/')
    created_at = models.DateTimeField(auto_now_add=True)
