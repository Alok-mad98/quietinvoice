import {useEffect,useState} from 'react';
import {Workspace} from './Workspace'
import {AccountOverview} from './AccountOverview'
import {Card,CardHeader,CardTitle,CardContent,CardFooter} from './ShadcnCard';
import {ReceiptStage,type PublicReceipt} from './ReceiptStage';
import {usePaymentWallet} from './privy';
import './app-parallax.css';
import './payment-console.css';

type View='overview'|'payments'|'example';
const sections:Record<View,string>={overview:'Overview',payments:'Payment desk',example:'Example receipt'};
const paths={overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',payments:'M3 8h16M15 4l4 4-4 4M21 16H5m4-4-4 4 4 4',example:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6',send:'M5 19 19 5m-11 0h11v11',read:'M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5',lock:'M6 10h12v10H6zm3 0V7a3 3 0 1 1 6 0v3',exit:'M9 3H4v18h5m-1-9h13m-5-5 5 5-5 5'} as const;
function Icon({n}:{n:keyof typeof paths}){return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[n]}/></svg>}
export default function AppShell(){
 const s=usePaymentWallet();const [p,set]=useState<PublicReceipt|null>(null),[v,setView]=useState<View>('overview');
 useEffect(()=>{let live=true;fetch('/proof.json').then(r=>r.ok?r.json():null).then(x=>{if(live&&x?.verified===true&&x.chainId===44005&&/^0x[0-9a-f]{64}$/i.test(x.txHash)&&x.symbol==='tUSD8'&&/^\d+(\.\d{1,6})?$/.test(x.amount)&&/^\d+$/.test(x.block))set(x)}).catch(()=>{});return()=>{live=false}},[]);
 function go(view:View){setView(view);window.scrollTo({top:0,behavior:'instant'});requestAnimationFrame(()=>document.getElementById('pc-title')?.focus({preventScroll:true}))}
 async function desk(review=false){go('payments');try{await import('./engine.js');document.getElementById(review?'reviewTab':'composeTab')?.click()}catch{/* Workspace reports load errors. */}}
 return <div className="pc-shell qi-app"><aside className="pc-side"><div className="pc-brand"><img src="/brand/mark.svg" alt=""/>QuietInvoice</div><span className="pc-small pc-side-label">PAYMENT WORKSPACE</span><nav aria-label="Workspace navigation">{(Object.keys(sections) as View[]).map(k=><button key={k} aria-current={v===k?'page':undefined} onClick={()=>go(k)}><Icon n={k}/>{sections[k]}</button>)}</nav><div className="pc-side-bottom"><span className="pc-dot"/> Test environment</div></aside>
 <main className="pc-main"><header className="pc-header"><span><strong>QuietInvoice</strong><i>/</i>{sections[v]}</span><button onClick={s.disconnect}><Icon n="exit"/>Sign out</button></header>
 <div className="pc-content"><p className="pc-small pc-brow"><span className="pc-dot"/> AEVUM TESTNET <span>/</span> 44005</p><h1 tabIndex={-1} id="pc-title">{sections[v]}</h1>
 <div hidden={v!=='overview'}><AccountOverview address={s.address} addresses={s.addresses} onPick={s.pick} onPay={()=>void desk()} onReview={()=>void desk(true)}/>
 <div className="pc-cards"><Card className="pc-card"><CardHeader><span className="pc-small">PUBLIC PROOF</span><CardTitle><h2>Example transaction</h2></CardTitle></CardHeader><CardContent><div className="pc-event"><span className="pc-icon"><Icon n="payments"/></span><div><b>Project test transfer</b><small>Example, not your activity</small></div><strong>{p?p.amount+' tUSD8':'Not loaded'}</strong></div></CardContent><CardFooter className="pc-card-actions"><button onClick={()=>go('example')}>View example receipt <span>↗</span></button></CardFooter></Card>
 <Card className="pc-card pc-note"><CardHeader><Icon n="lock"/><CardTitle><h2>What stays private?</h2></CardTitle></CardHeader><CardContent><p>Your work order is encrypted for the reviewer. Wallet addresses and amounts are public.</p></CardContent></Card></div></div>
 <div hidden={v!=='payments'}><Workspace/></div>
 <section className="pc-example" hidden={v!=='example'}><p className="pc-desc">This is a project transfer, not a payment from your account.</p>{p?<ReceiptStage proof={p}/>:<p role="status">The public example receipt is unavailable.</p>}</section>
 </div></main></div>
}
