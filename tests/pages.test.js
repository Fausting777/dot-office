import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs/promises';

test('Pages authenticates with relay, keeps token in session and clears personal data on disconnect',async()=>{
 const page=await fs.readFile(new URL('../docs/index.html',import.meta.url),'utf8');
 const script=page.match(/<script>([\s\S]*?)<\/script>/)[1];const entries=new Map(),storage=new Map();let called=null,nav=null,cleaned=false;
 class Element{constructor(){this.textContent='';this.value='';this.children=[];this.style={setProperty(){}};this.dataset={};}append(...xs){this.children.push(...xs)}replaceChildren(...xs){this.children=xs}setAttribute(){}addEventListener(){}}
 const document={getElementById(id){if(!entries.has(id))entries.set(id,new Element());return entries.get(id)},querySelectorAll(){return[]},createElement(){return new Element()},createTextNode(t){return t},addEventListener(){},hidden:false};
 const token='r.u_'+'a'.repeat(32)+'.1999999999.'+'f'.repeat(43);
 const snap={asOf:new Date().toISOString(),mode:'idle',focus:'Verified test report',pc:'unknown',team:[],projects:[]};
 const context={document,location:{hash:'#session='+token,pathname:'/dot-office/',search:'',assign(url){nav=url}},history:{replaceState(){cleaned=true}},sessionStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)},URL,URLSearchParams,Response,Intl,Date,setInterval(){},Error,fetch:async(url,opts)=>{called={url,opts};return new Response(JSON.stringify(snap),{headers:{'content-type':'application/json'}})}};
 vm.runInNewContext(script,context);
 await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(cleaned,true);assert.equal(called.opts.headers.authorization,'Bearer '+token);assert.equal(called.opts.credentials,'omit');
 assert.match(called.url,/\/api\/snapshot$/);assert.equal(entries.get('focus').textContent,'Verified test report');
 assert.equal(storage.size,1);
 entries.get('disconnect-office').onclick();assert.equal(entries.get('focus').textContent,'Твой личный офис');assert.equal(storage.size,0);
 entries.get('connect-office').onclick();assert.match(nav,/\/connect$/);
});
