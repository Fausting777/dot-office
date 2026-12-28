import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import worker from '../worker/index.js';

const testHost='https://owner.github.io',backend='https://demo.chatgpt.site',nonce='a'.repeat(32);
test('bridge is disabled by default; when enabled it gates messages by consent, origin, window and nonce',async()=>{
 const off=await worker.fetch(new Request(backend+'/github-bridge'),{});
 assert.equal(off.status,404);
 const res=await worker.fetch(new Request(backend+'/github-bridge?nonce='+nonce),{PAGES_ORIGIN:testHost});
 assert.equal(res.status,200);
 const script=(await res.text()).match(/<script>([\s\S]*?)<\/script>/)[1];
 let posts=[],reads=0,events={},button={},label={};
 const sender={closed:false,postMessage(m,o){posts.push([m,o])}};
 const s={asOf:'2026-01-01T10:00:00Z',team:[],projects:[]};
 vm.runInNewContext(script,{window:{opener:sender,addEventListener(n,f){events[n]=f}},location:{search:'?nonce='+nonce},URLSearchParams,document:{getElementById(id){return id==='accept'?button:label}},fetch:async()=>{reads++;return new Response(JSON.stringify(s),{headers:{'content-type':'application/json'}})}});
 const req={origin:testHost,source:sender,data:{kind:'office-request',nonce}};
 await events.message(req);assert.equal(reads,0);
 button.onclick();assert.equal(posts[0][0].kind,'office-ready');assert.equal(posts[0][1],testHost);
 await events.message({...req,origin:'https://evil.example'});await events.message({...req,source:{}});await events.message({...req,data:{kind:'office-request',nonce:'b'.repeat(32)}});assert.equal(reads,0);
 await events.message(req);assert.equal(reads,1);assert.equal(posts[1][0].snapshot.asOf,s.asOf);assert.equal(posts[1][1],testHost);
});
test('Pages frontend connects only to selected private host and drops snapshots on disconnect',async()=>{
 const page=await fs.readFile(new URL('../docs/index.html',import.meta.url),'utf8');
 const script=page.match(/<script>([\s\S]*?)<\/script>/)[1];const entries=new Map(),events={},messages=[];
 class Element{constructor(){this.textContent='';this.value='';this.children=[];this.style={setProperty(){}};this.dataset={};}append(...xs){this.children.push(...xs)}replaceChildren(...xs){this.children=xs}setAttribute(){}addEventListener(){}}
 const document={getElementById(id){if(!entries.has(id))entries.set(id,new Element());return entries.get(id)},querySelectorAll(){return[]},createElement(){return new Element()},createTextNode(t){return t},addEventListener(){},hidden:false};
 const remote={closed:false,close(){this.closed=true},postMessage(m,o){messages.push([m,o])}};
 const ctx={document,window:{open(url){assert.ok(url.startsWith(backend+'/github-bridge?nonce='));return remote},addEventListener(n,f){events[n]=f}},location:{hash:'#backend='+encodeURIComponent(backend)},URL,URLSearchParams,crypto:webcrypto,Response,Intl,Date,setInterval(){},setTimeout(){},Error};
 vm.runInNewContext(script,ctx);
 assert.equal(entries.get('focus').textContent,'Подключи свой офис');
 entries.get('connect-office').onclick();assert.equal(entries.get('disconnect-office').disabled,false);
 vm.runInNewContext('0',ctx);const trigger=vm.runInContext('nonce',vm.createContext(ctx));
 assert.match(trigger,/^[a-f0-9]{32}$/);
 events.message({source:remote,origin:'https://evil.example',data:{kind:'office-ready',nonce:trigger}});assert.equal(messages.length,0);
 events.message({source:remote,origin:backend,data:{kind:'office-ready',nonce:trigger}});assert.equal(messages.length,1);assert.equal(messages[0][1],backend);
 const snap={asOf:new Date().toISOString(),mode:'idle',focus:'Verified test report',pc:'unknown',team:[],projects:[]};
 events.message({source:remote,origin:backend,data:{kind:'office-snapshot',nonce:trigger,snapshot:snap}});
 await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(entries.get('focus').textContent,'Verified test report');
 entries.get('disconnect-office').onclick();assert.equal(entries.get('focus').textContent,'Подключи свой офис');assert.equal(remote.closed,true);
});
