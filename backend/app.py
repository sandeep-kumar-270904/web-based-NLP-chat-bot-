"""
app.py — ANITS Campus Assistant Backend
Flask API with:
  - /api/chat          POST  — AI chat (Gemini → Claude → ChatGPT)
  - /api/logs          GET   — Chat logs (admin)
  - /api/stats         GET   — Analytics (admin)
  - /api/pdf/upload    POST  — Upload + extract PDF (admin)
  - /api/pdf/list      GET   — List uploaded PDFs (admin)
  - /api/pdf/<id>      DELETE— Delete a PDF (admin)
  - /api/auth/login    POST  — Admin login → token
  - /api/auth/logout   POST  — Revoke token
  - /api/health        GET   — Health check (public)
"""

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

from database      import init_db, save_chat_log, get_chat_logs, get_chat_stats, \
                          save_pdf_doc, get_pdf_docs, get_all_pdf_texts, \
                          delete_pdf_doc, verify_user
from ai_providers  import ask_ai, gemini_translate, detect_lang
from pdf_processor import save_upload, extract_text, delete_file
from auth          import generate_token, revoke_token, require_auth

# ── App setup ─────────────────────────────────────────────────────────────────
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 25 * 1024 * 1024   # 25 MB max upload

# Allow requests from the React dev server and any deployed origin
CORS(app, resources={r'/api/*': {'origins': '*'}},
     supports_credentials=True)

# Initialise DB on startup
init_db()


# ── Health ────────────────────────────────────────────────────────────────────
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'ANITS Campus API'})


# ── Auth ──────────────────────────────────────────────────────────────────────
@app.route('/api/auth/login', methods=['POST'])
def login():
    data     = request.get_json(silent=True) or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'error': 'username and password required'}), 400

    user = verify_user(username, password)
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401

    token = generate_token(username)
    return jsonify({'token': token, 'username': username, 'role': user['role']})


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    auth = request.headers.get('Authorization', '')
    if auth.startswith('Bearer '):
        revoke_token(auth.split(' ', 1)[1])
    return jsonify({'status': 'logged out'})


# ── Chat ──────────────────────────────────────────────────────────────────────
@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Body:
      { "messages": [{role, content}, ...], "session_id": "optional" }

    Returns:
      { "reply": str, "provider": str, "language": str }
    """
    data       = request.get_json(silent=True) or {}
    messages   = data.get('messages', [])
    session_id = data.get('session_id')

    if not messages or not isinstance(messages, list):
        return jsonify({'error': 'messages array required'}), 400

    # Detect language from the last user message
    last_user = next(
        (m['content'] for m in reversed(messages) if m.get('role') == 'user'), ''
    )
    language = detect_lang(last_user)

    # Inject PDF context into AI system prompt
    pdf_context = get_all_pdf_texts()

    result   = ask_ai(messages, pdf_context)
    reply    = result['reply']
    provider = result['provider']

    # Auto-translate reply if user is not writing in English
    if language != 'en' and provider != 'error':
        reply = gemini_translate(reply, language)

    # Persist to DB
    save_chat_log(
        user_message=last_user,
        bot_reply=reply,
        language=language,
        provider=provider,
        session_id=session_id,
    )

    return jsonify({'reply': reply, 'provider': provider, 'language': language})


# ── Logs & Stats (admin) ──────────────────────────────────────────────────────
@app.route('/api/logs', methods=['GET'])
@require_auth
def logs(current_user):
    limit  = int(request.args.get('limit', 100))
    offset = int(request.args.get('offset', 0))
    return jsonify(get_chat_logs(limit=limit, offset=offset))


@app.route('/api/stats', methods=['GET'])
@require_auth
def stats(current_user):
    return jsonify(get_chat_stats())


# ── PDF management (admin) ────────────────────────────────────────────────────
@app.route('/api/pdf/upload', methods=['POST'])
@require_auth
def upload_pdf(current_user):
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in request'}), 400

    file   = request.files['file']
    result = save_upload(file)

    if result.get('error'):
        return jsonify({'error': result['error']}), 400

    extracted = extract_text(result['filepath'])
    if extracted['error']:
        delete_file(result['saved_filename'])
        return jsonify({'error': f"PDF extraction failed: {extracted['error']}"}), 422

    save_pdf_doc(
        filename      = result['saved_filename'],
        original_name = result['original_name'],
        extracted_text= extracted['text'],
        page_count    = extracted['page_count'],
        uploaded_by   = current_user,
    )

    return jsonify({
        'message':    'PDF uploaded and processed successfully',
        'filename':   result['original_name'],
        'pages':      extracted['page_count'],
        'text_chars': len(extracted['text']),
    }), 201


@app.route('/api/pdf/list', methods=['GET'])
@require_auth
def list_pdfs(current_user):
    return jsonify(get_pdf_docs())


@app.route('/api/pdf/<int:doc_id>', methods=['DELETE'])
@require_auth
def delete_pdf(current_user, doc_id):
    filename = delete_pdf_doc(doc_id)
    if not filename:
        return jsonify({'error': 'Document not found'}), 404
    delete_file(filename)
    return jsonify({'message': 'Document deleted'})


# ── Error handlers ────────────────────────────────────────────────────────────
@app.errorhandler(413)
def too_large(e):
    return jsonify({'error': 'File too large. Maximum size is 25 MB.'}), 413


@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error'}), 500


# ── Run ───────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    port  = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV', 'development') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
