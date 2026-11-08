// Disposable component feasibility probe. Synthetic accounts and auto-consent only.
// Not production auth, an MCP implementation, or a live YNAB integration.
import assert from 'node:assert/strict';
import http from 'node:http';
import Provider, { errors } from 'oidc-provider';
import * as oauth from 'oauth4webapi';
import { generateKeyPair, exportJWK, jwtVerify, createLocalJWKSet } from 'jose';
const results=[]; const pass=name=>results.push(name);
let provider;
const server=http.createServer(async(req,res)=>{
 try {
  if(req.url.startsWith('/interaction/')) {
   const d=await provider.interactionDetails(req,res);
   const grant=new provider.Grant({accountId:'synthetic-owner',clientId:d.params.client_id});
   grant.addResourceScope(resource,'ynab:read');
   const grantId=await grant.save();
   await provider.interactionFinished(req,res,{login:{accountId:'synthetic-owner'},consent:{grantId}},{mergeWithLastSubmission:false});
  } else await provider.callback()(req,res);
 } catch {res.writeHead(500);res.end('probe failure');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`, resource=`${origin}/mcp`, callback='http://127.0.0.1:49152/callback';
const {privateKey}=await generateKeyPair('RS256',{extractable:true});
const jwk=await exportJWK(privateKey);Object.assign(jwk,{kid:'synthetic',use:'sig',alg:'RS256'});
provider=new Provider(origin,{
 clients:[
  {client_id:'codex-probe',application_type:'native',redirect_uris:[callback],grant_types:['authorization_code'],response_types:['code'],token_endpoint_auth_method:'none'},
  {client_id:'chatgpt-probe',client_secret:'synthetic-secret',redirect_uris:['https://client.example.test/callback'],grant_types:['authorization_code'],response_types:['code'],token_endpoint_auth_method:'client_secret_post'}
 ],
 jwks:{keys:[jwk]},cookies:{keys:['synthetic-cookie-key-for-local-probe-only']},
 pkce:{required:()=>true},
 features:{devInteractions:{enabled:false},resourceIndicators:{enabled:true,getResourceServerInfo:async(_ctx,r)=>{
  if(r!==resource)throw new errors.InvalidTarget();
  return {scope:'ynab:read',audience:resource,accessTokenFormat:'jwt',jwt:{sign:{alg:'RS256'}},accessTokenTTL:3600};
 }}},
 findAccount:async(_ctx,id)=>({accountId:id,claims:async()=>({sub:id})})
});
const opts={redirect:'manual'};
async function authorize({client='codex-probe',uri=callback,r=resource,pkce=true}={}) {
 const verifier=oauth.generateRandomCodeVerifier();
 const params=new URLSearchParams({client_id:client,redirect_uri:uri,response_type:'code',scope:'ynab:read',resource:r,state:'synthetic-state'});
 if(pkce){params.set('code_challenge',await oauth.calculatePKCECodeChallenge(verifier));params.set('code_challenge_method','S256');}
 let url=`${origin}/auth?${params}`,jar=new Map();
 for(let i=0;i<8;i++){
  const res=await fetch(url,{...opts,headers:{cookie:[...jar].map(([k,v])=>`${k}=${v}`).join('; ')}});
  for(const c of res.headers.getSetCookie()){const pair=c.split(';')[0],index=pair.indexOf('=');jar.set(pair.slice(0,index),pair.slice(index+1));}
  const loc=res.headers.get('location');
  if(!loc)return {status:res.status,body:await res.text(),verifier};
  url=new URL(loc,url).href;
  if(!url.startsWith(origin+'/')) return {params:new URL(url).searchParams,verifier};
 }
 throw new Error('redirect loop');
}
async function exchange(a,{client='codex-probe',uri=callback,secret,r=resource,verifier=a.verifier}={}){
 const body=new URLSearchParams({grant_type:'authorization_code',client_id:client,code:a.params.get('code'),redirect_uri:uri,code_verifier:verifier,resource:r});
 if(secret)body.set('client_secret',secret);
 const response=await fetch(`${origin}/token`,{method:'POST',body});
 return {status:response.status,body:await response.json()};
}
try {
 const discovery=await (await fetch(`${origin}/.well-known/openid-configuration`)).json();
 assert.equal(discovery.issuer,origin);assert(discovery.code_challenge_methods_supported.includes('S256'));assert.equal(discovery.authorization_response_iss_parameter_supported,true);pass('discovery: exact issuer, S256, response issuer advertised');
 const a=await authorize();assert(a.params.has('code'));assert.equal(a.params.get('iss'),origin);assert.equal(a.params.get('state'),'synthetic-state');
 const t=await exchange(a);assert.equal(t.status,200);
 const jwks=await(await fetch(discovery.jwks_uri)).json();
 const v=await jwtVerify(t.body.access_token,createLocalJWKSet(jwks),{issuer:origin,audience:resource,algorithms:['RS256'],typ:'at+jwt'});
 assert.equal(v.payload.sub,'synthetic-owner');assert.equal(v.payload.scope,'ynab:read');pass('native public client: PKCE code exchange yields RS256 at+jwt with exact MCP audience/owner/scope');
 await assert.rejects(jwtVerify(t.body.access_token,createLocalJWKSet(jwks),{issuer:origin,audience:'https://wrong.example/mcp'}));pass('MCP token rejected for wrong audience');
 assert.equal((await exchange(a)).status,400);pass('authorization code replay rejected');
 const b=await authorize();assert.equal((await exchange(b,{verifier:oauth.generateRandomCodeVerifier()})).body.error,'invalid_grant');pass('wrong PKCE verifier rejected');
 const c=await authorize({pkce:false});assert.equal(c.params?.get('error'),'invalid_request');pass('missing PKCE rejected');
 const d=await authorize({r:'https://wrong.example/mcp'});assert.equal(d.params?.get('error'),'invalid_target');pass('unknown resource rejected');
 const e=await authorize({uri:'https://attacker.example/callback'});assert.equal(e.status,400);pass('unregistered callback rejected without redirect');
 const f=await authorize();assert.equal((await exchange(f,{r:'https://wrong.example/mcp'})).body.error,'invalid_target');pass('token resource substitution rejected');
 const g=await authorize({client:'chatgpt-probe',uri:'https://client.example.test/callback'});
 assert.equal((await exchange(g,{client:'chatgpt-probe',uri:'https://client.example.test/callback',secret:'synthetic-secret'})).status,200);pass('confidential web client: code + PKCE + client_secret_post succeeds');
 const h=await authorize({client:'chatgpt-probe',uri:'https://client.example.test/callback'});
 assert.equal((await exchange(h,{client:'chatgpt-probe',uri:'https://client.example.test/callback',secret:'wrong'})).body.error,'invalid_client');pass('incorrect confidential-client credential rejected');
 // YNAB is OAuth, not OIDC: no ID token is required. This stub makes no outbound request.
 const upstream={issuer:'https://app.ynab.com',authorization_endpoint:'https://app.ynab.com/oauth/authorize',token_endpoint:'https://app.ynab.com/oauth/token'};
 const client={client_id:'synthetic-ynab-client'}, redirect='https://bridge.example.test/ynab/callback';
 const auth=oauth.ClientSecretPost('synthetic-ynab-secret'), verifier=oauth.generateRandomCodeVerifier();
 const params=oauth.validateAuthResponse(upstream,client,new URLSearchParams({code:'synthetic-code',state:'expected-state'}),'expected-state');
 assert.throws(()=>oauth.validateAuthResponse(upstream,client,new URLSearchParams({code:'synthetic-code',state:'wrong-state'}),'expected-state'));pass('upstream callback state mismatch rejected');
 const captured=[];
 const fetchStub=async(url,init)=>{
  assert.equal(String(url),upstream.token_endpoint);captured.push(new URLSearchParams(init.body));
  return new Response(JSON.stringify({access_token:'synthetic-upstream-token',token_type:'bearer',expires_in:7200,refresh_token:'synthetic-refresh-token'}),{status:200,headers:{'content-type':'application/json'}});
 };
 const response=await oauth.authorizationCodeGrantRequest(upstream,client,auth,params,redirect,verifier,{[oauth.customFetch]:fetchStub});
 const tokens=await oauth.processAuthorizationCodeResponse(upstream,client,response);
 assert.equal(tokens.refresh_token,'synthetic-refresh-token');assert.equal(captured[0].get('code_verifier'),verifier);assert.equal(captured[0].get('client_secret'),'synthetic-ynab-secret');assert.equal(captured[0].get('redirect_uri'),redirect);pass('YNAB-shaped code response without ID token accepted; secret-post, callback and PKCE serialized');
 const refresh=await oauth.refreshTokenGrantRequest(upstream,client,auth,tokens.refresh_token,{[oauth.customFetch]:fetchStub});
 await oauth.processRefreshTokenResponse(upstream,client,refresh);assert.equal(captured[1].get('grant_type'),'refresh_token');pass('YNAB-shaped refresh exchange serialized and parsed');
 console.log(JSON.stringify({node:process.version,checks:results.length,results,limits:'Synthetic loopback protocol probe only; automatic synthetic login/consent, memory storage. No live YNAB/Auth0, actual Codex/ChatGPT, persistent store, deployment or production security validated.'},null,2));
} finally {server.closeAllConnections();await new Promise(r=>server.close(r));}
