import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeys, seal, open } from '../web/crypto.js';
const change=s=>(s[0]==='A'?'B':'A')+s.slice(1);
test('short invoice survives JSON transfer; no fields appear in clear',async()=>{
 const {publicKey,privateKey}=await generateKeys();
 const data={name:'Asha Das',lineItems:['Train to field site'],chainId:44005,amountRaw:'3500000'};const e=await seal(publicKey,data);
 const s=JSON.stringify(e);for(const value of ['Asha Das','Train to field site','3500000']) assert.ok(!s.includes(value));
 assert.deepEqual(await open(privateKey,JSON.parse(s)),data);
});
test('unrelated key cannot open the invoice',async()=>{
 const a=await generateKeys(),b=await generateKeys(); await assert.rejects(open(b.privateKey,await seal(a.publicKey,{demo:1})));
});
test('changed ciphertext, encapsulation, salt, nonce, version or algorithm is rejected',async()=>{
 const a=await generateKeys(),e=await seal(a.publicKey,{demo:1});
 for(const k of ['ct','kem','salt','iv']) await assert.rejects(open(a.privateKey,{...e,[k]:change(e[k])}));
 for(const mod of [{v:2},{domain:'wrong'},{alg:'wrong'},{extra:1},{ct:'='}])await assert.rejects(open(a.privateKey,{...e,...mod}));
});
test('fresh encapsulation for each invoice and fixed protected length',async()=>{
 const a=await generateKeys(); const x=await seal(a.publicKey,{demo:1}),y=await seal(a.publicKey,{demo:'longer string'});
 assert.notEqual(x.kem,y.kem);assert.notEqual(x.iv,y.iv);assert.notEqual(x.ct,y.ct);assert.equal(x.ct.length,y.ct.length);
});
test('invalid public key and oversized invoice rejected',async()=>{
 const a=await generateKeys();await assert.rejects(seal('oops',{a:1}));await assert.rejects(seal(a.publicKey,{notes:'x'.repeat(4093)}));
});
