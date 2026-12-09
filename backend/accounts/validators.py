import os

from rest_framework.exceptions import ValidationError

ALLOWED = (".pdf", ".doc", ".docx")
MAX_BYTES = 5 * 1024 * 1024


def check_resume(f):
    """Accept only PDF/Word files up to 5 MB."""
    ext = os.path.splitext(f.name)[1].lower()
    if ext not in ALLOWED:
        raise ValidationError("Resume must be a PDF, DOC or DOCX file.")
    if f.size > MAX_BYTES:
        raise ValidationError("Resume file is too large (maximum 5 MB).")
