"""
pdf_processor.py — PDF upload handling and text extraction using PyMuPDF (fitz).

PyMuPDF is used instead of pdfplumber/pypdf because:
  - Handles scanned PDFs better
  - Faster extraction
  - No poppler dependency
"""

import os
import uuid
import fitz   # PyMuPDF

UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', 'uploads')
ALLOWED_EXT   = {'pdf'}
MAX_SIZE_MB   = 20


def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXT


def safe_filename(original: str) -> str:
    """Generate a unique safe filename to avoid collisions and path traversal."""
    ext = original.rsplit('.', 1)[-1].lower()
    return f"{uuid.uuid4().hex}.{ext}"


def extract_text(filepath: str) -> dict:
    """
    Extract text from a PDF file.

    Returns:
        {
          'text': str,        # full extracted text
          'page_count': int,
          'error': str|None
        }
    """
    try:
        doc  = fitz.open(filepath)
        pages = []
        for page in doc:
            pages.append(page.get_text())
        doc.close()
        full_text = '\n'.join(pages).strip()
        return {
            'text': full_text,
            'page_count': len(pages),
            'error': None,
        }
    except Exception as e:
        return {'text': '', 'page_count': 0, 'error': str(e)}


def save_upload(file_storage) -> dict:
    """
    Save a werkzeug FileStorage PDF to disk.

    Returns:
        {
          'saved_filename': str,    # UUID-based filename on disk
          'original_name': str,
          'filepath': str,
          'error': str|None
        }
    """
    original = file_storage.filename
    if not allowed_file(original):
        return {'error': 'Only PDF files are allowed', 'saved_filename': None}

    saved  = safe_filename(original)
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    path   = os.path.join(UPLOAD_FOLDER, saved)

    file_storage.save(path)

    # Check size
    size_mb = os.path.getsize(path) / (1024 * 1024)
    if size_mb > MAX_SIZE_MB:
        os.remove(path)
        return {'error': f'File too large ({size_mb:.1f} MB). Max {MAX_SIZE_MB} MB.', 'saved_filename': None}

    return {
        'saved_filename': saved,
        'original_name': original,
        'filepath': path,
        'error': None,
    }


def delete_file(filename: str) -> bool:
    """Delete a PDF file from disk. Returns True if deleted."""
    path = os.path.join(UPLOAD_FOLDER, filename)
    if os.path.exists(path):
        os.remove(path)
        return True
    return False
