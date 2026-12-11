// QuietInvoice v1: recipient-key encryption for short private expense notes.
// Run in a secure browser context. No storage, telemetry or network access.
import { ml_kem768 } from './vendor/ml-kem768.js';
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', {fatal:true});
const DOMAIN='QDay/QuietInvoice/private-expense';
const SUITE='ML-KEM-768+HKDF-SHA256+AES-256-GCM';
const SIZE=4096;
const FIELDS=['alg','ct','domain','iv','kem','salt','v'];
function b64(x){ let s=''; for(const b of x)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function bytes(value,n){
  if(typeof value!=='string'||value.length!==Math.ceil(n*4/3)||!/^[A-Za-z0-9_-]+$/.test(value))throw Error('Invalid base64url field.');
  const raw=atob(value.replace(/-/g,'+').replace(/_/g,'/'));
  const out=Uint8Array.from(raw,c=>c.charCodeAt(0));if(out.length!==n||b64(out)!==value)throw Error('Noncanonical base64url.');return out;
}
function api(){const c=globalThis.crypto;if(!c?.subtle||!c?.getRandomValues)throw Error('Open this app over HTTPS or localhost.');return c;}
const aad=e=>enc.encode(JSON.stringify([DOMAIN,1,SUITE,e.kem,e.salt,e.iv]));
async function derive(ss,salt){
  const subtle=api().subtle;
  const base=await subtle.importKey('raw',ss,'HKDF',false,['deriveKey']);
  return subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:enc.encode(DOMAIN+'/v1/'+SUITE)},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function generateKeys(){
  api();const kp=ml_kem768.keygen();try{return {publicKey:b64(kp.publicKey),privateKey:b64(kp.secretKey)};}finally{kp.secretKey.fill(0);}
}
export async function seal(publicKey,dataObject){
  const c=api();if(!dataObject||typeof dataObject!=='object'||Array.isArray(dataObject))throw Error('An invoice object is required.');
  const pk=bytes(publicKey,1184), data=enc.encode(JSON.stringify(dataObject));if(data.length>SIZE-4){data.fill(0);throw Error('Private invoice is too large (4092 UTF-8 bytes maximum).');}
  const block=new Uint8Array(SIZE);new DataView(block.buffer).setUint32(0,data.length);block.set(data,4);data.fill(0);
  let ss;
  try{
    const k=ml_kem768.encapsulate(pk);ss=k.sharedSecret;
    const salt=c.getRandomValues(new Uint8Array(32)),iv=c.getRandomValues(new Uint8Array(12));
    const e={domain:DOMAIN,v:1,alg:SUITE,kem:b64(k.cipherText),salt:b64(salt),iv:b64(iv)};
    const key=await derive(ss,salt);
    const ct=await c.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(e),tagLength:128},key,block);
    return {...e,ct:b64(new Uint8Array(ct))};
  }finally{ss?.fill(0);block.fill(0);}
}
export async function open(privateKey,e){
  const c=api();let sk,ss,block;
  try{
    if(!e||typeof e!=='object'||Array.isArray(e)||Object.keys(e).length!==FIELDS.length||!FIELDS.every(k=>Object.hasOwn(e,k))||e.domain!==DOMAIN||e.v!==1||e.alg!==SUITE)throw Error();
    sk=bytes(privateKey,2400);
    const kem=bytes(e.kem,1088),salt=bytes(e.salt,32),iv=bytes(e.iv,12),ct=bytes(e.ct,SIZE+16);
    ss=ml_kem768.decapsulate(kem,sk);const key=await derive(ss,salt);
    block=new Uint8Array(await c.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(e),tagLength:128},key,ct));
    const n=new DataView(block.buffer).getUint32(0);if(n>SIZE-4)throw Error();
    const obj=JSON.parse(dec.decode(block.subarray(4,4+n)));if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error();return obj;
  }catch{throw Error('Cannot open this envelope with this key.');}
  finally{sk?.fill(0);ss?.fill(0);block?.fill(0);}
}
