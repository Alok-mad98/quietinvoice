// Public, read-only Aevum testnet evidence tool. Node 20+. No wallet or secrets.
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const RPC = "https://rpc-test.qday.info";
const TOKEN = "0x456569838f1d43009A91ebA4263147Afd7233483";
const CHAIN = 44005n;
const [senderArg, recipientArg, txArg] = process.argv.slice(2);
const address = /^0x[0-9a-f]{40}$/i;
const hash = /^0x[0-9a-f]{64}$/i;
if (!address.test(senderArg || "") || !address.test(recipientArg || "") || (txArg && !hash.test(txArg))) {
  console.error("Usage: node scripts/aevum-evidence.mjs SENDER RECIPIENT [PAYMENT_TX_HASH]"); process.exit(2);
}
const sender = senderArg.toLowerCase(), recipient = recipientArg.toLowerCase();
if (sender === recipient) throw new Error("Use distinct payer and payee addresses.");
const rpc = async (method, params) => {
  const res = await fetch(RPC, {method:"POST", headers:{"content-type":"application/json"},
    body:JSON.stringify({jsonrpc:"2.0",id:1,method,params}), signal: AbortSignal.timeout(12000)});
  if (!res.ok) throw new Error("Official RPC returned HTTP " + res.status);
  const obj = await res.json();
  if (obj.error || !Object.hasOwn(obj,"result")) throw new Error("Official RPC did not complete " + method);
  return obj.result;
};
const quantity = (v) => BigInt(v).toString();
const chainId = await rpc("eth_chainId", []);
if (BigInt(chainId)!==CHAIN) throw new Error("Not Aevum; refusing evidence.");
const height = await rpc("eth_blockNumber", []);
const call = (data) => rpc("eth_call",[{to:TOKEN,data},height]);
const [code, decimals, gas, tokenBalance] = await Promise.all([
  rpc("eth_getCode",[TOKEN,height]),call("0x313ce567"),rpc("eth_getBalance",[sender,height]),
  call("0x70a08231"+sender.substring(2).padStart(64,"0"))
]);
if (!code || code === "0x" || BigInt(decimals)!==6n) throw new Error("Official token did not validate.");
const sample = {chainId:Number(CHAIN),token:TOKEN,decimals:6, checkedAt:new Date().toISOString(),
  observedAtBlock:quantity(height),rpc:RPC,sender,recipient,gasRaw:quantity(gas),tusd8Raw:quantity(tokenBalance)};
if (!txArg) { console.log(JSON.stringify(sample,null,2)); process.exit(0); }
const receipt = await rpc("eth_getTransactionReceipt",[txArg]);
if (!receipt || BigInt(receipt.status)!==1n || receipt.transactionHash?.toLowerCase()!==txArg.toLowerCase()
  || receipt.from?.toLowerCase()!==sender || receipt.to?.toLowerCase()!==TOKEN.toLowerCase())
  throw new Error("No successful direct official-token transfer receipt for this payer/hash.");
const block = await rpc("eth_getBlockByNumber",[receipt.blockNumber,false]);
if (!block||block.hash?.toLowerCase()!==receipt.blockHash?.toLowerCase()) throw new Error("Receipt block is not canonical at check.");
const signature="0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const topic=(a)=>"0x"+a.substring(2).padStart(64,"0");
const events = (receipt.logs||[]).filter(l=> !l.removed && l.address?.toLowerCase()===TOKEN.toLowerCase() &&
  Array.isArray(l.topics) && l.topics.length === 3 && l.topics[0].toLowerCase()===signature &&
  l.topics[1].toLowerCase()===topic(sender) && l.topics[2].toLowerCase()===topic(recipient) &&
  /^0x[0-9a-f]{64}$/i.test(l.data) && BigInt(l.data)>0n);
if (events.length!==1) throw new Error("Expected one positive ERC-20 Transfer for these parties.");
const evidence = {type:"verified-testnet-transfer",...sample,txHash:txArg,blockNumber:quantity(receipt.blockNumber),blockHash:receipt.blockHash,
  confirmationsObserved:Number(BigInt(height)-BigInt(receipt.blockNumber)+1n),blockTime:new Date(Number(BigInt(block.timestamp))*1000).toISOString(),
  recipient,sender,amountRaw:quantity(events[0].data),logIndex:quantity(events[0].logIndex),
  explorer:"https://explorer-test.qday.info/tx/"+txArg,
  limits:"Verifies one public testnet transfer. Does not prove who authored the encrypted expense or hide accounts or amount."};
if (txArg.toLowerCase() === "0x1ba35d04f47c1a0f7b9e4a81e8a67a2ad6a07172b429ba790b3fad0e8ddecb2e") { console.log(JSON.stringify({...evidence,type:"external-public-transfer-integration-fixture",isQuietInvoicePayment:false},null,2)); console.log("Pre-existing unrelated public transfer. No project payment evidence file was written."); process.exit(0); }
if (process.argv.includes('--check')) { console.log(JSON.stringify(evidence, null, 2)); process.exit(0); }
const destination = fileURLToPath(new URL("../evidence/aevum-payment.json",import.meta.url));
await writeFile(resolve(destination),JSON.stringify(evidence,null,2)+"\n",{encoding:"utf8",flag:"wx"});
console.log(JSON.stringify(evidence,null,2));