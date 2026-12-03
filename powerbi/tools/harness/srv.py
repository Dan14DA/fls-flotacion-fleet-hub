# servidor local de pruebas: estatico + POST /save?name=archivo (guarda en tools/data)
import http.server, os, sys, urllib.parse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'tools', 'data')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Access-Control-Allow-Headers', '*'); self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_OPTIONS(self): self.send_response(204); self.end_headers()
    def do_POST(self):
        q = urllib.parse.urlparse(self.path); name = os.path.basename(urllib.parse.parse_qs(q.query).get('name', ['out.json'])[0])
        n = int(self.headers.get('Content-Length', 0)); data = self.rfile.read(n)
        open(os.path.join(OUT, name), 'wb').write(data)
        self.send_response(200); self.end_headers(); self.wfile.write(('ok %d' % n).encode())
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8766), H).serve_forever()
