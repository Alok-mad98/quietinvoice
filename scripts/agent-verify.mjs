/** QuietInvoice read-only expense-agent adapter. Node 20+, no packages or credentials. */
import {createReadStream} from 'node:fs';
import {pathToFileURL} from 'node:url';

const LOCAL = 'http://127.0.0.1:8789', CLOUD = 'https://quietinvoice-qday.pages.dev';
const CHAIN = 44005, TOKEN = '0x456569838f1d43009a91eba4263147afd7233483';
const HASH = /^0x[0-9a-f]{64}$/i, ADDR = /^0x[0-9a-f]{40}$/i;
const DECIMAL = /^[1-9][0-9]{0,77}$/, MAX_UINT = (1n << 256n)-1n;
const LIMIT = 128 * 1024;
const result = (status, detail = {}) => ({schema:'quietinvoice.agent.v1', scope:'public-settlement-only', verified:status==='verified', status, ...detail});
const addr = v => typeof v==='string' && ADDR.test(v) && !/^0x0{40}$/i.test(v);
const hash = v => typeof v==='string' && HASH.test(v);
const eq = (a,b) => typeof a==='string' && typeof b==='string' && a.toLowerCase()===b.toLowerCase();

export const example = Object.freeze({chainId:CHAIN,token:TOKEN,txHash:'0xebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad',sender:'0xd6581311b847d47cb0d2dca2690a54790788afc4',recipient:'0x91d30d16ab14c9b918285ef2ae056d8e6d2d3173',amountRaw:'10000'});

function project(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const p = Object.hasOwn(input,'payment') ? input.payment : input;
  if (!p || typeof p!=='object' || Array.isArray(p) || p.chainId!==CHAIN || !eq(p.token,TOKEN) ||
      !hash(p.txHash) || !addr(p.recipient) || typeof p.amountRaw!=='string' || !DECIMAL.test(p.amountRaw) ||
      BigInt(p.amountRaw)>MAX_UINT || (p.sender!=null && !addr(p.sender))) return null;
  return {txHash:p.txHash.toLowerCase(),recipient:p.recipient.toLowerCase(),amountRaw:p.amountRaw,...(p.sender==null?{}:{sender:p.sender.toLowerCase()})};
}

export async function verify(input, fetcher=fetch, cloud=false) {
  const ORIGIN = cloud===true ? CLOUD : LOCAL;
  const p=project(input);
  if (!p) return result('invalid');
  const opts={redirect:'error',cache:'no-store',credentials:'omit'};
  try {
    const config=await fetcher(ORIGIN+'/api/config',{...opts,signal:AbortSignal.timeout(6000)});
    if (!config.ok) return result('unavailable');
    const c=await config.json();
    if (!c || c.chainId!==CHAIN || !eq(c.token,TOKEN) || c.decimals!==6) return result('unavailable');
    const resp=await fetcher(ORIGIN+'/api/verify',{...opts,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p),signal:AbortSignal.timeout(18000)});
    const r=await resp.json();
    if (!r || r.status!=='verified') {
      if (r?.verified!==false || !['pending','mismatch','invalid','unavailable'].includes(r?.status)) return result('unavailable');
      return result(r.status);
    }
    if (!resp.ok || r.verified!==true || !eq(r.txHash,p.txHash) || !eq(r.recipient,p.recipient) ||
        r.amountRaw!==p.amountRaw || !addr(r.sender) || (p.sender && !eq(r.sender,p.sender)) ||
        typeof r.blockNumber!=='string' || !/^[1-9][0-9]{0,23}$/.test(r.blockNumber)) return result('unavailable');
    // Construct all output fields locally. Never forward receipt metadata or arbitrary server messages.
    return result('verified',{chainId:CHAIN,token:TOKEN,txHash:p.txHash,amountRaw:p.amountRaw,recipient:p.recipient,sender:r.sender.toLowerCase(),blockNumber:r.blockNumber});
  } catch {return result('unavailable');}
}

async function readInput(stream) {
  const chunks=[]; let size=0;
  for await (const part of stream) {
    const bytes=Buffer.isBuffer(part)?part:Buffer.from(part);
    if ((size+=bytes.length)>LIMIT) throw new Error('large');
    chunks.push(bytes);
  }
  return JSON.parse(Buffer.concat(chunks,size).toString('utf8'));
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  let out;
  try {
    const rawArgs=process.argv.slice(2);
    const cloud=rawArgs.includes('--cloud');
    if(rawArgs.filter(a=>a==='--cloud').length>1) throw Error('args');
    const args=rawArgs.filter(a=>a!=='--cloud');
    if(args.length>1) throw new Error('args');
    if(args[0]==='--help'){console.log('node scripts/agent-verify.mjs [--cloud] [--example | receipt.json | -]\nReads stdin by default. Default verifier is the local Rust server at 127.0.0.1:8789. Pass --cloud to send only public settlement fields to the pinned QuietInvoice Pages verifier. Verifies public settlement only. Exit 0 verified; 2 otherwise.');}
    else {
      if(args[0]?.startsWith('--') && args[0]!=='--example') throw new Error('args');
      const obj=args[0]==='--example'?example:await readInput(!args.length||args[0]==='-'?process.stdin:createReadStream(args[0]));
      out=await verify(obj,fetch,cloud);
    }
  } catch {out=result('invalid');}
  if(out){console.log(JSON.stringify(out));process.exitCode=out.verified?0:2;}
}
