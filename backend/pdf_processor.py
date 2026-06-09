"""
pdf_processor.py — PDF upload handling and text extraction using PyMuPDF (fitz).
UPLOAD_FOLDER is read lazily (inside functions) so load_dotenv() in app.py runs first.
"""

import os
import uuid
import fitz   # PyMuPDF

ALLOWED_EXT = {'pdf'}
MAX_SIZE_MB = 20


def get_upload_folder():
    """Read UPLOAD_FOLDER at call time, not at import time."""
    folder = os.getenv('UPLOAD_FOLDER', 'uploads')
    os.makedirs(folder, exist_ok=True)
    return folder


def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXT


def safe_filename(original: str) -> str:
    ext = original.rsplit('.', 1)[-1].lower()
    return f"{uuid.uuid4().hex}.{ext}"


def extract_text(filepath: str) -> dict:
    try:
        doc   = fitz.open(filepath)
        pages = [page.get_text() for page in doc]
        doc.close()
        return {
            'text':       '\n'.join(pages).strip(),
            'page_count': len(pages),
            'error':      None,
        }
    except Exception as e:
        return {'text': '', 'page_count': 0, 'error': str(e)}


def save_upload(file_storage) -> dict:
    original = file_storage.filename
    if not original or not allowed_file(original):
        return {'error': 'Only PDF files are allowed', 'saved_filename': None, 'filepath': None, 'original_name': None}

    folder = get_upload_folder()
    saved  = safe_filename(original)
    path   = os.path.join(folder, saved)
    file_storage.save(path)

    size_mb = os.path.getsize(path) / (1024 * 1024)
    if size_mb > MAX_SIZE_MB:
        os.remove(path)
        return {'error': f'File too large ({size_mb:.1f} MB). Max {MAX_SIZE_MB} MB.',
                'saved_filename': None, 'filepath': None, 'original_name': None}

    return {
        'saved_filename': saved,
        'original_name':  original,
        'filepath':       path,
        'error':          None,
    }


def delete_file(filename: str) -> bool:
    path = os.path.join(get_upload_folder(), filename)
    if os.path.exists(path):
        os.remove(path)
        return True
    return False
