import test from 'node:test';
import assert from 'node:assert/strict';
import {example,verify} from '../scripts/agent-verify.mjs';
const fake=(status,fields={})=>async(url,opts)=>{
  if(url.endsWith('/api/config'))return Response.json({chainId:44005,token:example.token,decimals:6});
  if(status==='verified')return Response.json({...example,blockNumber:'5382228',verified:true,status,...fields});
  return Response.json({verified:false,status,...fields},{status:status==='unavailable'?503:200});
};
test('an external response cannot redirect a payment lookup or disclose sealed data',async()=>{
  const calls=[];
  const input={payment:{...example,callback:'https://not-used.invalid',untrustedMemo:'private'},envelope:{ciphertext:'secret ciphertext'},reviewerKey:'sensitive'};
  const out=await verify(input,async(url,opts)=>{calls.push([url,opts]);return fake('verified')(url,opts)});
  assert.equal(out.verified,true);
  assert.deepEqual(calls.map(([url])=>url),['http://127.0.0.1:8789/api/config','http://127.0.0.1:8789/api/verify']);
  for(const [,opts] of calls) assert.equal(opts.redirect,'error');
  assert.deepEqual(Object.keys(JSON.parse(calls[1][1].body)).sort(),['amountRaw','recipient','sender','txHash']);
  assert.doesNotMatch(JSON.stringify([out,calls]),/secret ciphertext|sensitive|private|not-used/);
});
test('wrong chain, token, address and noncanonical amount never cause a request',async()=>{
  for(const change of [{chainId:1},{token:'tUSD8'},{recipient:'0x'+'0'.repeat(40)},{amountRaw:'1e4'},{amountRaw:10000},{amountRaw:'010000'},{amountRaw:(1n<<256n).toString()},{txHash:null}]){
    let calls=0;const r=await verify({...example,...change},async()=>{calls++;throw Error()});assert.equal(r.status,'invalid');assert.equal(calls,0);
  }
});
test('only the exact response is accepted; optional sender must match when given',async()=>{
  for(const bad of [{amountRaw:'10001'},{sender:example.recipient},{blockNumber:5382228},{txHash:'0x'+'1'.repeat(64)},{recipient:example.sender},{verified:false}]){
    assert.equal((await verify(example,fake('verified',bad))).verified,false);
  }
  const {sender,...without}=example;assert.equal((await verify(without,fake('verified'))).verified,true);
});
test('pending, mismatch, unavailable and bad service inputs stay unverified',async()=>{
  for(const st of ['pending','mismatch','unavailable','invalid']){const r=await verify(example,fake(st));assert.equal(r.status,st);assert.equal(r.verified,false)}
  assert.equal((await verify(example,async()=>{throw Error()})).status,'unavailable');
  assert.equal((await verify(example,async()=>Response.json({chainId:1,token:example.token,decimals:6}))).status,'unavailable');
});

test('cloud mode is explicit, pinned, and keeps only public fields; redirects stay disabled',async()=>{
  const urls=[];
  const out=await verify({payment:example,envelope:{details:'never-send'},endpoint:'https://not-used.invalid'},async(url,opts)=>{
    urls.push(url);assert.equal(opts.redirect,'error');assert.doesNotMatch(opts.body||'',/never-send|endpoint|envelope/);
    return fake('verified')(url,opts);
  },true);
  assert.equal(out.verified,true);
  assert.deepEqual(urls,['https://quietinvoice-qday.pages.dev/api/config','https://quietinvoice-qday.pages.dev/api/verify']);
});