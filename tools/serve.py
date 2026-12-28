import http.server,functools,os
class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        if any(p.startswith('.') for p in self.translate_path(self.path).replace(os.getcwd(),'').replace('\\','/').split('/') if p): self.send_error(404);return None
        return super().send_head()
    def end_headers(self): self.send_header('Cache-Control','no-store');super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(H,directory=os.getcwd())).serve_forever()
