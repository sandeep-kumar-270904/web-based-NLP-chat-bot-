"""
ai_providers.py — Gemini → Claude → ChatGPT fallback chain for ANITS backend.

Also handles:
  - gemini_translate(text, target_lang)
  - gemini_detect_lang(text)
  - build_system_prompt(pdf_context)  — injects PDF docs into context
"""

import os
import re
import anthropic
import openai
import google.generativeai as genai

# ── Keys from .env ────────────────────────────────────────────────────────────
GEMINI_KEY    = os.getenv('GEMINI_API_KEY', '')
OPENAI_KEY    = os.getenv('OPENAI_API_KEY', '')
ANTHROPIC_KEY = os.getenv('ANTHROPIC_API_KEY', '')

if GEMINI_KEY:
    genai.configure(api_key=GEMINI_KEY)

# ── System prompt factory ─────────────────────────────────────────────────────
BASE_SYSTEM = """You are ANITS Assistant, a warm and helpful multilingual campus AI for
Anil Neerukonda Institute of Technology and Sciences (ANITS), Visakhapatnam, AP, India.

Key facts:
- Established: 2001-02 | Owner: MEIL (Megha Engineering & Infrastructure Limited)
- Principal: Prof. V Rajyalakshmi | IIC: Dr. P Murugapandiyan
- Location: Sangivalasa, Bheemunipatnam Mandal, Visakhapatnam - 531162
- Email: info@anits.edu.in | Phone: +91-891-2841111 | Website: www.anits.edu.in
- Accreditation: NAAC, NBA | Affiliation: JNTUK
- Departments: CSE, ECE, MECH, CIVIL, EEE, IT, MBA, MCA

Rules:
- Detect the user language and ALWAYS reply in that same language.
- Be warm, concise, and campus-focused.
- Prioritise information from the [College Documents] section if present.
- For uncertain info direct to info@anits.edu.in or +91-891-2841111.
- Never fabricate facts."""


def build_system_prompt(pdf_context: str = '') -> str:
    if pdf_context.strip():
        return BASE_SYSTEM + f"\n\n[College Documents]\n{pdf_context}"
    return BASE_SYSTEM


# ── 1. Gemini ─────────────────────────────────────────────────────────────────
def ask_gemini(messages: list, pdf_context: str = '') -> str:
    if not GEMINI_KEY:
        raise RuntimeError('No Gemini key configured')

    model = genai.GenerativeModel(
        model_name='gemini-1.5-flash',
        system_instruction=build_system_prompt(pdf_context),
        generation_config={'max_output_tokens': 1000, 'temperature': 0.7},
    )
    # Convert to Gemini format
    history = []
    for m in messages[:-1]:
        history.append({
            'role': 'user' if m['role'] == 'user' else 'model',
            'parts': [m['content']],
        })

    chat = model.start_chat(history=history)
    resp = chat.send_message(messages[-1]['content'])
    text = resp.text
    if not text:
        raise RuntimeError('Empty Gemini response')
    return text


# ── 2. Claude ─────────────────────────────────────────────────────────────────
def ask_claude(messages: list, pdf_context: str = '') -> str:
    if not ANTHROPIC_KEY:
        raise RuntimeError('No Anthropic key configured')

    client = anthropic.Anthropic(api_key=ANTHROPIC_KEY)
    resp = client.messages.create(
        model='claude-sonnet-4-20250514',
        max_tokens=1000,
        system=build_system_prompt(pdf_context),
        messages=messages,
    )
    text = resp.content[0].text if resp.content else ''
    if not text:
        raise RuntimeError('Empty Claude response')
    return text


# ── 3. ChatGPT ────────────────────────────────────────────────────────────────
def ask_chatgpt(messages: list, pdf_context: str = '') -> str:
    if not OPENAI_KEY:
        raise RuntimeError('No OpenAI key configured')

    client = openai.OpenAI(api_key=OPENAI_KEY)
    full_messages = [{'role': 'system', 'content': build_system_prompt(pdf_context)}] + messages
    resp = client.chat.completions.create(
        model='gpt-4o-mini',
        max_tokens=1000,
        messages=full_messages,
    )
    text = resp.choices[0].message.content if resp.choices else ''
    if not text:
        raise RuntimeError('Empty ChatGPT response')
    return text


# ── Smart fallback chain ──────────────────────────────────────────────────────
def ask_ai(messages: list, pdf_context: str = '') -> dict:
    """
    Try Gemini → Claude → ChatGPT in order.
    Returns {'reply': str, 'provider': str}
    """
    providers = [
        ('gemini',  ask_gemini),
        ('claude',  ask_claude),
        ('chatgpt', ask_chatgpt),
    ]
    errors = []
    for name, fn in providers:
        try:
            reply = fn(messages, pdf_context)
            return {'reply': reply, 'provider': name}
        except Exception as e:
            errors.append(f'{name}: {e}')
            print(f'[AI] {name} failed: {e}')

    return {
        'reply': (
            'All AI providers are currently unavailable.\n'
            'Please contact:\n'
            '📧 info@anits.edu.in\n'
            '📞 +91-891-2841111'
        ),
        'provider': 'error',
    }


# ── Gemini Translation ────────────────────────────────────────────────────────
LANG_NAMES = {
    'te': 'Telugu', 'hi': 'Hindi', 'ar': 'Arabic',
    'ta': 'Tamil',  'gu': 'Gujarati', 'or': 'Odia',
}


def gemini_translate(text: str, target_lang: str) -> str:
    """Translate text to target_lang using Gemini. Silent fallback to original."""
    if not GEMINI_KEY or target_lang == 'en' or not text.strip():
        return text

    lang_name = LANG_NAMES.get(target_lang, target_lang)
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        resp = model.generate_content(
            f'Translate the following text to {lang_name}. '
            f'Return ONLY the translated text, no explanation, no quotes:\n\n{text}'
        )
        return resp.text or text
    except Exception as e:
        print(f'[translate] Gemini translation failed: {e}')
        return text


# ── Gemini Language Detection ─────────────────────────────────────────────────
def detect_lang(text: str) -> str:
    """
    Detect language using Unicode heuristics first, then Gemini for Latin scripts.
    Returns BCP-47 language code.
    """
    # Fast Unicode heuristics
    if re.search(r'[\u0C00-\u0C7F]', text): return 'te'
    if re.search(r'[\u0900-\u097F]', text): return 'hi'
    if re.search(r'[\u0600-\u06FF]', text): return 'ar'
    if re.search(r'[\u0B80-\u0BFF]', text): return 'ta'
    if re.search(r'[\u0A80-\u0AFF]', text): return 'gu'
    if re.search(r'[\u0B00-\u0B7F]', text): return 'or'

    # Latin-script: ask Gemini (handles Hinglish, romanised Telugu, etc.)
    if not GEMINI_KEY:
        return 'en'
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        resp = model.generate_content(
            f'Detect the language of this text and return ONLY the BCP-47 code '
            f'(en, te, hi, ar, ta, gu). Nothing else:\n\n{text}',
        )
        code = (resp.text or 'en').strip().lower()[:5]
        return code if code else 'en'
    except Exception:
        return 'en'
