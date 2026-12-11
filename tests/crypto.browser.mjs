// Optional real browser smoke. Uses a fresh throwaway browser profile, not the user's browser.
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../web/',import.meta.url));
const profile=await mkdtemp(path.join(tmpdir(),'quietinvoice-headless-'));
const dir=(await realpath(profile));
const app=createServer(async(req,res)=>{
 if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><title>QuietInvoice crypto smoke</title>');return;}
 const allowed={'/crypto.js':'crypto.js','/vendor/ml-kem768.js':'vendor/ml-kem768.js'};
 if(!Object.hasOwn(allowed,req.url)){res.writeHead(404);res.end();return;}
 try{const bytes=await readFile(path.join(root,allowed[req.url]));res.writeHead(200,{'Content-Type':'text/javascript'});res.end(bytes);}catch{res.writeHead(500);res.end();}
});
await new Promise(ok=>app.listen(0,'127.0.0.1',ok));const port=app.address().port;
const browser=process.env.QI_BROWSER||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const p=spawn(browser,['--headless=new','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check','--user-data-dir='+dir,'http://127.0.0.1:'+port+'/'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let ws;const killer=setTimeout(()=>{p.kill()},35000);
try{
 let output='';const endpoint=await new Promise((ok,no)=>{p.on('error',no);p.once('exit',code=>no(Error('Browser exited: '+code)));p.stderr.on('data',buf=>{output+=buf.toString();const match=output.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);if(match)ok(match[1]);});});
 let page;for(let i=0;i<60&&!page;i++){const targets=await(await fetch('http://127.0.0.1:'+endpoint+'/json/list')).json();page=targets.find(t=>t.type==='page'&&t.url.includes('127.0.0.1:'+port));if(!page)await new Promise(ok=>setTimeout(ok,100));}
 if(!page)throw Error('No project test tab');ws=new WebSocket(page.webSocketDebuggerUrl);await once(ws,'open');
 const promise=new Promise((ok,no)=>{ws.addEventListener('message',evt=>{const r=JSON.parse(evt.data);if(r.id===1){if(r.result?.exceptionDetails||r.error)no(Error('Browser crypto failed: '+JSON.stringify(r.result?.exceptionDetails||r.error)));else ok(r.result.result.value);}});});
 ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{awaitPromise:true,returnByValue:true,expression:`(async()=>{const m=await import('/crypto.js');const r=await m.generateKeys(),other=await m.generateKeys();const e=await m.seal(r.publicKey,{line:'Train fare',amount:'5.00'});const obj=await m.open(r.privateKey,JSON.parse(JSON.stringify(e)));let wrongKeyRejected=false;try{await m.open(other.privateKey,e)}catch{wrongKeyRejected=true}return {secureContext:isSecureContext,roundTrip:obj.line==='Train fare',wrongKeyRejected,externalRequests:performance.getEntriesByType('resource').filter(x=>!x.name.startsWith(location.origin+'/')).length}})()`}}));
 const result=await promise;console.log(result);if(!result.secureContext||!result.roundTrip||!result.wrongKeyRejected||result.externalRequests!==0)process.exitCode=1;
}finally{if(ws)ws.close();const stopped=p.exitCode!==null?Promise.resolve():once(p,'exit').catch(()=>{});p.kill();await stopped;clearTimeout(killer);app.closeAllConnections();app.close();const tmp=await realpath(tmpdir());if(path.dirname(dir)===tmp&&path.basename(dir).startsWith('quietinvoice-headless-'))await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250}).catch(()=>{});}
