import base64, io
from django.core.files.base import ContentFile

def base64_to_file(data_url, filename='image.jpg'):
    if ';base64,' in data_url:
        header, data = data_url.split(';base64,')
    else:
        data = data_url
    return ContentFile(base64.b64decode(data), name=filename)
