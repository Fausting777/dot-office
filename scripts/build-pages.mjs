import fs from 'node:fs/promises';
import worker from '../worker/index.js';
const page = await (await worker.fetch(new Request('https://example.test/'), {})).text();
const relay = new URL(process.env.DOT_OFFICE_RELAY || 'https://dot-office-connection.peakedcaramel4.chatgpt.site').origin;
if(!relay.startsWith('https://')||!/^https:\/\/[a-z0-9.-]+$/.test(relay))throw Error('Invalid relay origin');
const backendScript = `
const RELAY=${JSON.stringify(relay)},STORAGE='dot-office.view-session.v2';
let viewToken='';const connectBtn=document.getElementById('connect-office'),disconnectBtn=document.getElementById('disconnect-office'),connectNote=document.getElementById('connect-note'),connectPanel=document.getElementById('private-connect'),settingsDisconnect=document.getElementById('settings-disconnect');
const message=s=>{connectNote.textContent=s};
const hash=new URLSearchParams(location.hash.slice(1));const supplied=hash.get('session');
const validToken=t=>typeof t==='string'&&/^r\\.(owner|u_[\\w-]{32})\\.\\d{1,12}\\.[\\w-]{43}$/.test(t);
if(supplied){if(validToken(supplied)){viewToken=supplied;try{sessionStorage.setItem(STORAGE,viewToken)}catch(e){}}history.replaceState(null,'',location.pathname+location.search)}else{try{const t=sessionStorage.getItem(STORAGE);if(validToken(t))viewToken=t}catch(e){}}
function clearView(){viewToken='';try{sessionStorage.removeItem(STORAGE)}catch(e){}data=null;document.getElementById('team').replaceChildren();document.getElementById('projects').replaceChildren();document.getElementById('timeline').replaceChildren();document.getElementById('focus').textContent='Твой личный офис';document.getElementById('mode').textContent='Вход не выполнен';document.getElementById('subtitle').textContent='Войди через ChatGPT, подключи своих агентов и смотри их подтверждённые статусы.';document.getElementById('stamp').textContent='—';document.getElementById('sync').textContent='Ожидание входа';document.getElementById('connection').textContent='○ Нет связи';document.getElementById('pc').textContent='ПК —';document.getElementById('count').textContent='0';first=true;lastRenderStale=null;disconnectBtn.disabled=true;settingsDisconnect.hidden=true;connectPanel.hidden=false;connectBtn.textContent='Войти / подключить агентов'}
connectBtn.onclick=()=>location.assign(RELAY+'/connect');function disconnect(){clearView();message('Ты отключился. Отчёты и ключ просмотра удалены из этой вкладки.')};disconnectBtn.onclick=disconnect;settingsDisconnect.onclick=()=>{setSettings(false);disconnect()};
async function fetchShared(){if(!viewToken)throw Error('Not connected');const r=await fetch(RELAY+'/api/snapshot',{headers:{authorization:'Bearer '+viewToken},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(r.status===401){clearView();message('Сеанс истёк. Войди снова.');throw Error('Sign in required')}return r}
`;
const connectionHTML = '<section class="office" id="private-connect"><h2 style="margin:0;font-size:1.08rem">Твой личный офис</h2><p id="connect-note" role="status">Войди, чтобы подключить агентов.</p><button class="refresh" id="connect-office">Войти / подключить агентов</button><button id="disconnect-office" hidden disabled>Отключить</button></section>';
const html = page
.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src '+relay+'; base-uri \'none\'; form-action \'none\'">')
.replace('<div class="kicker">Личный рабочий штаб</div>','<div class="kicker">Рабочий штаб ИИ · GitHub Pages</div>')
.replace('<section class="office"><div class="section-title"><h2>Агенты',connectionHTML+'<section class="office"><div class="section-title"><h2>Агенты')
.replace("location.assign('https://dot-office-connection.peakedcaramel4.chatgpt.site/connect')","location.assign(RELAY+'/connect')")
.replace("async function refresh(){",backendScript+"\nasync function refresh(){if(!viewToken)return;")
.replace("fetch('/api/snapshot',{cache:'no-store'})","fetchShared()")
.replace("first=false}catch(e)","first=false;disconnectBtn.disabled=false;settingsDisconnect.hidden=false;connectPanel.hidden=true;connectBtn.textContent='Настроить агентов';message('Подключено.')}catch(e)")
.replace("refresh();setInterval(()=>{if(!document.hidden)refresh()},5000);","if(viewToken){disconnectBtn.disabled=false;settingsDisconnect.hidden=false;refresh()}else{clearView()}setInterval(()=>{if(!document.hidden)refresh()},5000);")
.replace('Dot Office · Шаблон рабочего штаба','GitHub Pages · отдельные личные офисы');
await fs.mkdir(new URL('../docs/',import.meta.url),{recursive:true});
await fs.writeFile(new URL('../docs/index.html',import.meta.url),html);
console.log('Built docs/index.html');
