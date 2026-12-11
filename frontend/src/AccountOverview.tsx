import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from './ShadcnCard'
import WalletGlassMark from './WalletGlassMark'
import './wallet-glass.css'

type Props = {
 address: string
 addresses: readonly string[]
 onPick: (address: string) => void
 onPay: () => void
 onReview: () => void
}
const shorten = (address: string) => address.slice(0, 7) + '…' + address.slice(-5)

export function AccountOverview({address, addresses, onPick, onPay, onReview}: Props) {
 const [copyState, setCopyState] = useState('')
 useEffect(()=>{setCopyState('')},[address])
 async function copyAddress(){
  if(!address)return
  try{await navigator.clipboard.writeText(address);setCopyState('Address copied.')}
  catch{setCopyState('Copy unavailable. Select the full address to copy it.')}
 }
 return <div className="qa-overview">
  <section className="qa-glass-field" aria-label="Wallet account">
   <svg className="qa-contour" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor">{Array.from({length:16},(_,i)=><path key={i} d={`M-25 ${115+i*15} Q 171 ${-70+i*15} 348 ${126+i*13} T 665 ${149+i*13}`}/>)}</g>
   </svg>
   <Card className="qa-account">
    <CardHeader>
     <CardTitle><h2>Payment wallet</h2></CardTitle>
     <CardDescription><span className="qa-network"><i/>Aevum Testnet</span></CardDescription>
     <CardAction className="qa-glass-mark"><WalletGlassMark/></CardAction>
    </CardHeader>
    <CardContent>
     <span className="qa-field-label">Payer address</span>
     {address?<div className="qa-address"><code>{address}</code><button type="button" onClick={()=>void copyAddress()} aria-label="Copy payer address"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg><span>Copy</span></button></div>:<p className="qa-no-wallet">No payer wallet selected</p>}
     {addresses.length>1&&<label className="qa-selector">Payer wallet<select value={address} onChange={e=>onPick(e.target.value)}><option value="">Choose a wallet</option>{addresses.map(a=><option key={a} value={a}>{shorten(a)}</option>)}</select></label>}
     <p className="qa-copy-state" role="status">{copyState}</p>
    </CardContent>
    <CardFooter><strong>tUSD8</strong><span>Test asset only</span><span className="qa-chain">Chain 44005</span></CardFooter>
   </Card>
  </section>
  <Card className="qa-action-card">
   <CardHeader><CardTitle><h2>Payments</h2></CardTitle><CardDescription>Send test funds or check a transfer.</CardDescription></CardHeader>
   <CardContent className="qa-actions">
    <button type="button" onClick={onPay}><span className="qa-symbol" aria-hidden="true">↗</span><span><b>New payment</b><small>Send test tUSD8</small></span><span className="qa-arrow" aria-hidden="true">›</span></button>
    <button type="button" onClick={onReview}><span className="qa-symbol" aria-hidden="true">▤</span><span><b>Review receipt</b><small>Verify payment or open notes</small></span><span className="qa-arrow" aria-hidden="true">›</span></button>
   </CardContent>
   <CardFooter>Nothing moves until you confirm in your wallet.</CardFooter>
  </Card>
 </div>
}
