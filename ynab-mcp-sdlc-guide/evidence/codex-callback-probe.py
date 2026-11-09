"""Observe a synthetic Codex authorization URL; never complete authorization."""
import http.server, threading, subprocess, urllib.parse, json, sys
routes=[]
class Handler(http.server.BaseHTTPRequestHandler):
 def log_message(self,*a): pass
 def do_GET(self):
  path=urllib.parse.urlsplit(self.path).path;routes.append(path)
  if path.startswith('/.well-known/oauth-protected-resource'):
   body={'resource':origin+'/mcp','authorization_servers':[origin],'scopes_supported':['ynab:read','offline_access']};status=200
  elif path in ('/.well-known/oauth-authorization-server','/.well-known/openid-configuration'):
   body={'issuer':origin,'authorization_endpoint':origin+'/auth','token_endpoint':origin+'/token','response_types_supported':['code'],'grant_types_supported':['authorization_code','refresh_token'],'code_challenge_methods_supported':['S256'],'authorization_response_iss_parameter_supported':True,'token_endpoint_auth_methods_supported':['none'],'scopes_supported':['ynab:read','offline_access']};status=200
  else: body={'error':'unauthorized'};status=401
  data=json.dumps(body).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(data)))
  if status==401:self.send_header('WWW-Authenticate',f'Bearer resource_metadata="{origin}/.well-known/oauth-protected-resource/mcp"')
  self.end_headers();self.wfile.write(data)
 def do_POST(self): self.do_GET()
server=http.server.HTTPServer(('127.0.0.1',0),Handler);origin=f'http://127.0.0.1:{server.server_port}'
threading.Thread(target=server.serve_forever,daemon=True).start()
cmd=['codex','-c',f'mcp_servers.release_probe.url="{origin}/mcp"','-c','mcp_servers.release_probe.oauth.client_id="release-probe-native"','mcp','login','release_probe','--no-browser','--scopes','ynab:read,offline_access']
if '--explicit-resource' in sys.argv[1:]:
 cmd[1:1]=['-c',f'mcp_servers.release_probe.oauth_resource="{origin}/mcp"']
if '--saved-callback' in sys.argv[1:]:
 cmd[1:1]=['-c','mcp_servers.release_probe.oauth.callback_url="http://127.0.0.1/callback"']
p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,bufsize=1)
try:
 output,_=p.communicate(timeout=5)
except subprocess.TimeoutExpired:
 p.terminate()
 try:output,_=p.communicate(timeout=3)
 except subprocess.TimeoutExpired:p.kill();output,_=p.communicate()
server.shutdown();server.server_close()
import re
found=None; errors=[line for line in output.splitlines() if line.startswith('Error:')]
for candidate in re.findall(r'http://127[.]0[.]0[.]1:[0-9]+/auth[^\s]*',output):
 q=urllib.parse.parse_qs(urllib.parse.urlsplit(candidate).query)
 found={k:q.get(k) for k in ['client_id','redirect_uri','resource','scope','response_type','code_challenge_method']}
result={'client':subprocess.check_output(['codex','--version'],text=True).strip(),'mode':'local metadata-only, no browser, no callback/code/token','observed':found,'requested_paths':routes,'errors':errors}
print(json.dumps(result,indent=2))
if found is None: raise SystemExit(1)
