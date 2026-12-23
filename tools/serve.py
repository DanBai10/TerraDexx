"""Local web server for TerraDex: python tools/serve.py [port]

Like `python -m http.server`, but it tells the browser to check for a newer copy of every file.
Without that, a browser can mix old and new files after an update, and pages come up blank.
"""
import socket
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread


class Handler(SimpleHTTPRequestHandler):
    # Windows can have the wrong type for .js in its registry, and browsers refuse modules then. It does not know .woff2 at all.
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.woff2': 'font/woff2'}

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


class ServerV6(ThreadingHTTPServer):
    address_family = socket.AF_INET6


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
    root = Path(__file__).resolve().parent.parent
    handler = partial(Handler, directory=str(root))
    server = ThreadingHTTPServer(('127.0.0.1', port), handler)  # this computer only
    try:  # "localhost" can also mean the IPv6 address
        Thread(target=ServerV6(('::1', port), handler).serve_forever, daemon=True).start()
    except OSError:
        pass
    print(f'TerraDex: http://localhost:{port}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
