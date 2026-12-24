"""Test the AI panda with real AI models, on this computer only.

Run:  python tools/real_ai.py     then open http://127.0.0.1:5176/tools/real-ai.html

It asks for a Cloudflare account ID and an API token (Workers AI, Read and Edit). The token stays in the memory of this program:
it is never written to a file, never printed and never sent to the web page. Close the program and it is gone.

To compare with DeepSeek, keep that window open and run in a second one:
      python tools/real_ai.py deepseek     then open http://127.0.0.1:5177/tools/real-ai.html
It asks for a DeepSeek API key (this one costs a little money). The safety AI and the other models still come from the first window.
"""
import getpass
import json
import os
import re
import sys
import threading
import urllib.error
import urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

FIRST = 5176  # the window with the Cloudflare models
DEEPSEEK = sys.argv[1:] == ['deepseek']
PORT = 5177 if DEEPSEEK else FIRST
HERE = f'127.0.0.1:{PORT}'
API = 'https://api.cloudflare.com/client/v4/accounts/{}/ai/'
MAX_BODY = 60_000
DAY = 8000  # stop here: the free plan gives 10,000 neurons a day
# Neurons for a million letters-in and letters-out tokens, read on 2026-12-24. Only these models may be used.
PRICE = {
    '@cf/ibm-granite/granite-4.0-h-micro': (1542, 10158),
    '@cf/google/gemma-4-26b-a4b-it': (9091, 27273),
    '@cf/meta/llama-3.1-8b-instruct-fp8-fast': (4119, 34868),
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast': (26668, 204805),
    '@cf/zai-org/glm-4.7-flash': (5500, 36400),
    '@cf/mistralai/mistral-small-3.1-24b-instruct': (31876, 50488),
    '@cf/meta/llama-guard-3-8b': (44003, 2730),
}
# DeepSeek: US dollars for a million tokens in and out, at its most expensive hours, read on 2026-12-24.
DOLLARS = {'deepseek-flash': (0.30, 1.20), 'deepseek-v4-pro': (1.32, 3.96)} if DEEPSEEK else {}
MOST = 0.25  # dollars: stop here
used = {'neurons': 0.0, 'dollars': 0.0, 'calls': 0}
lock = threading.Lock()


def call(account, token, path, body=None):
    """Asks Cloudflare. Returns (status, answer)."""
    return send(API.format(account) + path, {'Authorization': f'Bearer {token}'}, body)


def deepseek(key, path, body=None):
    return send('https://api.deepseek.com' + path, {'Authorization': f'Bearer {key}'}, body)


def send(url, headers, body):
    """The keys are only ever put in the header of the two functions above."""
    request = urllib.request.Request(url, data=None if body is None else json.dumps(body).encode(), headers={
        **headers, 'Content-Type': 'application/json', 'User-Agent': 'ai-panda-test/1.0'})
    try:
        with urllib.request.urlopen(request, timeout=60) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as err:
        try:
            return err.code, json.load(err)
        except ValueError:
            return err.code, {'errors': [{'message': f'error {err.code}'}]}
    except (OSError, ValueError) as err:
        return 502, {'errors': [{'message': f'no connection: {type(err).__name__}'}]}


def why(answer):
    if isinstance(answer.get('error'), dict):  # DeepSeek
        return str(answer['error'].get('message', 'unknown error'))[:300]
    return '; '.join(str(e.get('message', e)) for e in answer.get('errors') or [{'message': 'unknown error'}])[:300]


class Handler(SimpleHTTPRequestHandler):
    account = token = key = ''
    # Windows can have the wrong type for .js, and browsers refuse modules then
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.woff2': 'font/woff2'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass

    def reply(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.headers.get('Host') != HERE or '/.' in self.path:
            return self.send_error(403)
        if self.path == '/ai-used':
            return self.reply(200, {**used, 'most': DAY})
        return super().do_GET()

    def do_POST(self):  # only for our own test page
        size = self.headers.get('Content-Length', '')
        if self.path != '/ai-run' or self.headers.get('Host') != HERE or self.headers.get('Origin') != f'http://{HERE}' or not size.isdigit() or int(size) > MAX_BODY:
            return self.reply(403, {'error': 'not allowed'})
        ask = json.loads(self.rfile.read(int(size)))
        model = ask.get('model')
        if model in DOLLARS:
            return self.deepseek(model, ask['input'])
        if model not in PRICE:
            return self.reply(400, {'error': 'this model is not on the list'})
        if DEEPSEEK:  # Cloudflare's models: the first window has that key
            status, answer = send(f'http://127.0.0.1:{FIRST}/ai-run', {'Origin': f'http://127.0.0.1:{FIRST}'}, ask)
            return self.reply(status, answer if 'errors' not in answer else {'error': 'the first window (Cloudflare) is not open'})
        if used['neurons'] >= DAY:
            return self.reply(429, {'error': 'the test stopped itself to stay inside the free part of the day'})
        status, answer = call(self.account, self.token, f'run/{model}', ask['input'])
        if status != 200 or not answer.get('success'):
            return self.reply(502, {'error': why(answer), 'status': status})
        result = answer['result']
        usage = (result.get('usage') if isinstance(result, dict) else None) or {}
        into = usage.get('prompt_tokens') or len(json.dumps(ask['input'])) / 3  # a careful guess when the model does not say it
        out = usage.get('completion_tokens') or 150
        cost = (into * PRICE[model][0] + out * PRICE[model][1]) / 1e6
        with lock:
            used['neurons'] += cost
            used['calls'] += 1
        return self.reply(200, {'result': result, 'neurons': round(cost, 2)})

    def deepseek(self, model, ask):
        if used['dollars'] >= MOST:
            return self.reply(429, {'error': f'the test stopped itself at {MOST} dollars'})
        # No thinking first, like the other models. It promises JSON but not our exact shape: the question explains the shape.
        status, answer = deepseek(self.key, '/chat/completions', {
            'model': model, 'messages': ask['messages'], 'max_tokens': ask.get('max_tokens', 300), 'temperature': ask.get('temperature', 0.2),
            'response_format': {'type': 'json_object'}, 'thinking': {'type': 'disabled'}})
        if status != 200:
            return self.reply(502, {'error': why(answer), 'status': status})
        usage = answer.get('usage') or {}
        cost = (usage.get('prompt_tokens', 3000) * DOLLARS[model][0] + usage.get('completion_tokens', 300) * DOLLARS[model][1]) / 1e6
        with lock:
            used['dollars'] += cost
            used['calls'] += 1
        return self.reply(200, {'result': {'choices': answer.get('choices')}, 'dollars': round(cost, 6)})


def ask_for(name, words, shape):
    value = os.environ.get(name, '')
    while True:
        value = value or getpass.getpass(f'{words} (you will not see it while you paste): ')
        value = re.sub(r'\x1b\[20[01]~|[^\x21-\x7e]', '', value)  # marks that some terminals put around pasted text
        if re.fullmatch(shape, value):
            print(f'  OK, got {len(value)} letters.')
            return value
        print('  That does not look right. Copy it again and paste it here.')
        value = ''


def connect_deepseek():
    while True:
        Handler.key = ask_for('DEEPSEEK_API_KEY', 'DeepSeek API key', r'sk-[\w-]{16,200}')
        status, answer = deepseek(Handler.key, '/user/balance')
        if status == 200 and answer.get('is_available'):
            return
        print('\n  The key works, but there is no money left on this DeepSeek account.\n' if status == 200 else f'\n  DeepSeek said no ({status}: {why(answer)}).\n')
        if os.environ.get('DEEPSEEK_API_KEY'):
            sys.exit(1)


def connect_cloudflare():
    while True:
        Handler.account = ask_for('CLOUDFLARE_ACCOUNT_ID', '1. Account ID', r'[0-9a-f]{32}')
        Handler.token = ask_for('CLOUDFLARE_API_TOKEN', '2. API token', r'[\w-]{30,200}')
        status, answer = call(Handler.account, Handler.token, 'models/search?per_page=1')
        if status == 200 and answer.get('success'):
            return
        print(f'\n  Cloudflare said no ({status}: {why(answer)}).\n')
        if os.environ.get('CLOUDFLARE_API_TOKEN'):
            sys.exit(1)


def main():
    print('\nThe AI panda test. Paste with Ctrl+V, then press Enter.\n')
    connect_deepseek() if DEEPSEEK else connect_cloudflare()
    print(f'\nCONNECTED. The test page is http://{HERE}/tools/real-ai.html\nKeep this window open. Press Ctrl+C to stop.\n', flush=True)
    folder = Path(__file__).resolve().parent.parent
    try:
        ThreadingHTTPServer(('127.0.0.1', PORT), partial(Handler, directory=str(folder))).serve_forever()
    except KeyboardInterrupt:
        print('Stopped. The token is forgotten.')


if __name__ == '__main__':
    main()
