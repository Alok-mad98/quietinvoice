import compiled from './quietinvoice_edge.wasm';
const RPC='https://rpc-test.qday.info';
const config={chainId:44005,rpcUrl:RPC,token:'0x456569838f1d43009A91ebA4263147Afd7233483',decimals:6,explorerTxBase:'https://explorer-test.qday.info/tx/',symbol:'tUSD8',network:'Aevum Testnet'};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const invalid=()=>json({verified:false,status:'invalid',message:'Provide only public settlement fields.'},400);
const unavailable=(stage='verification',reason='unavailable')=>json({verified:false,status:'unavailable',stage,reason,message:'Aevum could not confirm this transfer. Do not pay again.'},503);
async function limited(body,max){
 if(!body)throw Error('missing');const r=body.getReader(); let n=0,a=[];
 for(;;){const {value,done}=await r.read();if(done)break;n+=value.byteLength;if(n>max){await r.cancel();throw Error('too large')}a.push(value)}
 let buf=new Uint8Array(n),i=0;for(const v of a){buf.set(v,i);i+=v.length}return JSON.parse(new TextDecoder().decode(buf));
}
function makeRpc(){
 const deadline=Date.now()+14500;let retryLeft=true;
 return async function rpc(method,params){
  for(;;){
   const remaining=deadline-Date.now();if(remaining<=0)throw Error('timeout');
   const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),Math.min(4500,remaining));
   try{
    let r;try{r=await fetch(RPC,{method:'POST',redirect:'manual',headers:{'content-type':'application/json','accept':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:ac.signal})}catch{throw Error(ac.signal.aborted?'timeout':'fetch_failed')}
    if(!r.ok)throw Error('upstream_http_'+r.status);
    const x=await limited(r.body,1048576);
    if(x.jsonrpc!=='2.0'||x.id!==1||'error'in x||!('result'in x))throw Error('rpc');return x.result
   }catch(err){
    const reason=ac.signal.aborted?'timeout':err.message;
    if(!retryLeft||!['timeout','fetch_failed'].includes(reason)||deadline-Date.now()<500)throw Error(reason);
    retryLeft=false
   }finally{clearTimeout(timer)}
  }
 }
}
function rust(obj){
 const inst=new WebAssembly.Instance(compiled,{}),e=inst.exports, data=new TextEncoder().encode(JSON.stringify(obj));
 if(data.byteLength>1200000)throw Error('size');new Uint8Array(e.memory.buffer,e.input_ptr(),data.length).set(data);
 const len=e.classify(data.length);if(!len||len>4096)throw Error('classification');return JSON.parse(new TextDecoder().decode(new Uint8Array(e.memory.buffer,e.output_ptr(),len)))
}
const codes={invalid:400,unavailable:503,pending:202,verified:200,mismatch:200};
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname;
 const appOrigin='https://quietinvoice-app.pages.dev',marketingOrigin='https://quietinvoice-qday.pages.dev';
 const isApp=u.hostname==='quietinvoice-app.pages.dev'||u.hostname.endsWith('.quietinvoice-app.pages.dev');
 if(/^\/legacy(?:[/.]|$)/i.test(p))return Response.redirect(appOrigin+'/login',302);
 if(!isApp&&/^\/(?:app|login|workspace|dashboard)(?:[/.]|$)/i.test(p))return Response.redirect(appOrigin+'/login',302);
 if(!p.startsWith('/api/'))return env.ASSETS.fetch(req);
 if(req.method==='GET'&&p==='/api/config')return json({...config,role:isApp?'app':'marketing',appOrigin,marketingOrigin,...(isApp&&/^[a-zA-Z0-9_-]{12,128}$/.test(env.PRIVY_APP_ID||'')?{privyAppId:env.PRIVY_APP_ID}:{})});
 if(req.method==='GET'&&p==='/api/health')return json({ok:true,service:'quietinvoice',readOnly:true,runtime:'Cloudflare Pages / Rust WASM'});
 if(p!=='/api/verify')return json({error:'Not found'},404);
 if(req.method!=='POST')return json({error:'Use POST'},405);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||'')||(req.headers.get('origin')&&req.headers.get('origin')!==u.origin))return invalid();
 let expected;try{expected=await limited(req.body,2048)}catch{return invalid()}
 const rpc=makeRpc();let stage='input';try{const pre=rust({stage:'input',expected});if(pre.status!=='accepted')return invalid();
 stage='chain';const chain=await rpc('eth_chainId',[]);if(chain!=='0xabe5')return unavailable(stage,'chain_mismatch');
 stage='receipt';const receipt=await rpc('eth_getTransactionReceipt',[expected.txHash]);
 let block=null;if(receipt&&/^0x[0-9a-f]+$/i.test(receipt.blockNumber||'')&&/^0x[0-9a-f]{64}$/i.test(receipt.blockHash||'')){
  stage='canonical_block';const raw=await rpc('eth_getBlockByNumber',[receipt.blockNumber,false]);if(raw)block={number:raw.number,hash:raw.hash}
 }
 stage='rust_verification';const answer=rust({expected,chain,receipt,block});return json(answer,codes[answer.status]||503)
 }catch(e){const msg=String(e?.message||'');const reason=/^upstream_http_\d{3}$/.test(msg)?msg:(['size','rpc','too large','classification','fetch_failed','timeout'].includes(msg)?msg:'transport_or_runtime');return unavailable(stage,reason)}
}};
