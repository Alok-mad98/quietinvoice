import {useEffect,useState} from 'react'
import './payment-details.css'

function TransferFacts(){
 const [facts,set]=useState({amount:'1.25',recipient:''})
 useEffect(()=>{
  const a=document.getElementById('amount') as HTMLInputElement|null, r=document.getElementById('recipient') as HTMLInputElement|null,p=document.getElementById('preview')
  if(!a||!r||!p)return
  const sync=()=>set({amount:a.value.trim(),recipient:r.value.trim()})
  a.addEventListener('input',sync);r.addEventListener('input',sync)
  const observe=new MutationObserver(sync);observe.observe(p,{childList:true,characterData:true,subtree:true});sync()
  return()=>{a.removeEventListener('input',sync);r.removeEventListener('input',sync);observe.disconnect()}
 },[])
 return <dl className="qi-ticket" aria-label="Entered transfer details">
 <div><dt>Amount</dt><dd>{facts.amount?facts.amount+' tUSD8':'Not entered'}</dd></div>
 <div><dt>Recipient</dt><dd>{facts.recipient||'Not entered'}</dd></div>
 <div><dt>Network</dt><dd>Aevum Testnet · 44005</dd></div>
 </dl>
}

export function DeskForm(){return <><nav className="tabs" aria-label="Payment desk"><button id="composeTab" type="button" aria-pressed="true">01 &nbsp; Make a payment</button><button id="reviewTab" type="button" aria-pressed="false">02 &nbsp; Review a receipt</button></nav>
<section id="composePane" className="desk"><div className="card"><div className="sectionline"><span className="eyebrow">PAYMENT FORM</span><span>Test funds only</span></div><h2>New transfer</h2><div className="qi-transfer-strip"><div><span>Settlement asset</span><strong>tUSD8</strong></div><span className="qi-network">Aevum Testnet</span></div><p>Enter the recipient and the amount first. Your wallet will ask before sending test funds.</p>
<div className="grid"><p className="pc-form-group">01 / PUBLIC TRANSFER</p><label className="wide">Recipient wallet <span>public</span><input id="recipient" placeholder="0x…" autoComplete="off" spellCheck={false}/></label><label>Payment amount <span>public</span><input id="amount" inputMode="decimal" defaultValue="1.25" autoComplete="off"/></label><label>Currency<input defaultValue="tUSD8 · 6 decimals" readOnly/></label><p className="pc-form-group">02 / ENCRYPTED WORK ORDER</p><label>Work order <span>private</span><input id="order" defaultValue="FIELD-014" maxLength={100}/></label><label>Payee label <span>private</span><input id="name" defaultValue="Example translator" maxLength={100}/></label><label className="wide">Work details <span>private</span><textarea id="memo" rows={2} maxLength={2500} defaultValue="Translate three fictional water survey forms."></textarea></label></div>
<h3>Choose who can read the work order</h3><p>Paste their public review key, or create a demo key pair on this device. Check a real reviewer’s key with them before use.</p><button id="keygen" type="button">Create demo review keys</button><label>Reviewer public key<textarea id="pub" rows={2} placeholder="Paste the public key" spellCheck={false}></textarea></label>
<button id="copyPub" type="button">Copy public key</button><details className="qi-transfer-disclosure" id="secretDetails"><summary>Show or back up the demo private review key</summary><div className="qi-disclosure-body"><p>Keep this key private. It is lost when you close or reload this page.</p><textarea id="secret" readOnly rows={2} aria-label="Private review key" spellCheck={false}></textarea></div></details>
<div className="actions"><button className="primary" id="prepare">Seal draft &amp; preview</button><button id="sample">Run no-funds example</button></div>
</div><aside className="card summary"><span className="eyebrow">TRANSFER DESK</span><h2>Payment preview</h2><TransferFacts/><p id="preview">Seal a draft first. Nothing has been sent.</p><div className="actions"><button id="pay" className="primary" disabled>Pay with test wallet</button></div><div className="rule"></div><h3>Check settlement</h3><p>If the wallet times out, do not pay again. Check the original transfer first.</p><details className="qi-transfer-disclosure"><summary>What does this check confirm?</summary><div className="qi-disclosure-body"><p>An existing hash can confirm a matching transfer, not its invoice. Only a wallet transfer started here can issue a final receipt.</p></div></details><label>Transaction hash<input id="tx" placeholder="0x…" spellCheck={false} autoComplete="off"/></label><button id="check" disabled>Check an existing transfer</button><div className="rule"></div><h3>Share receipt</h3><p>Share this encrypted file, not your private key. A draft is not proof of payment.</p><textarea id="share" rows={3} aria-label="Encrypted receipt JSON" readOnly></textarea><div className="actions"><button id="copy" disabled>Copy receipt</button><button id="download" disabled>Save JSON</button><button id="inspect" disabled>Review here</button></div></aside></section>
<section className="desk" id="reviewPane" hidden><div className="card"><span className="eyebrow">REVIEW DESK</span><h2>Open one receipt</h2><p>You can check a payment without a review key. To read the work order, paste the private key from the reviewer.</p><label>Encrypted receipt JSON<textarea id="import" rows={4} spellCheck={false}></textarea></label><label>Reviewer private key<textarea id="reviewKey" rows={2} spellCheck={false} autoComplete="off"></textarea></label><div className="actions"><button id="verifyReview">Check public payment</button><button id="decrypt" className="primary">Open private details</button><button id="wrong">Try an unrelated key</button></div></div><aside className="card summary"><span className="eyebrow">EVIDENCE</span><h2>Review result</h2><p id="chainResult">No payment checked.</p><a id="explore" rel="noreferrer noopener" target="_blank" hidden>View transaction on explorer ↗</a><pre id="privateResult">Private details are closed.</pre></aside></section>
<div id="status" role="status" aria-live="polite">Ready. No payment has been sent.</div>
</>}
