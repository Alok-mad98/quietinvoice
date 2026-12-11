import { useEffect, useRef, useState } from 'react'
import { SectionDivider, EvidenceFigure } from './DesignParts'
import './landing-v4.css'

const sections = [['01','The brief','brief'],['02','Services','services'],['03','Privacy notes','privacy']]
const steps = [
 ['Issue','Write the invoice.','Keep the private invoice separate from the public payment record.'],
 ['Settle','Pay in stablecoins.','Use the workspace to follow the payment from request to testnet settlement.'],
 ['Verify','Keep the evidence.','Check the receipt without putting the full invoice on a public ledger.']
]
function Imprint(){return <span className="qi4-imprint"><img src="/brand/mark.svg" alt=""/>QuietInvoice<span> / QI</span></span>}
export default function LandingV4({loginHref}:{loginHref:string}){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),root=useRef<HTMLDivElement>(null)
 const [opened,setOpened]=useState(false)
 useEffect(()=>{if(!opened)return;const val=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';return()=>{document.documentElement.style.overflow=val}},[opened])
 useEffect(()=>{if(!root.current||!('IntersectionObserver' in window))return;const obs=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('qi4-in');obs.unobserve(entry.target)}},{threshold:.1});root.current.querySelectorAll('.qi4-observe').forEach(n=>obs.observe(n));return()=>obs.disconnect()},[])
 function close(){dialog.current?.close()}
 return <div className="qi4" ref={root}>
 <a className="qi4-skip" href="#brief">Skip to content</a>
 <header className="qi4-head"><a href="#brief" aria-label="QuietInvoice home"><Imprint/></a><span className="qi4-station">FIELD OFFICE / QI—01</span><div><a className="qi4-service-link" href="#services">Services</a><a className="qi4-login" href={loginHref}>Log in ↗</a><button ref={trigger} onClick={()=>{dialog.current?.showModal();setOpened(true)}} aria-expanded={opened} aria-controls="qi4-menu">Menu <i>☰</i></button></div></header>
 <dialog ref={dialog} id="qi4-menu" aria-label="Site navigation" onClose={()=>{setOpened(false);trigger.current?.focus()}}><div className="qi4-menutop"><Imprint/><button autoFocus onClick={close}>Close ×</button></div><nav>{sections.map(([num,title,id])=><a key={id} href={'#'+id} onClick={close}><small>{num}</small>{title}<span>↘</span></a>)}<a href={loginHref}><small>↗</small>Log in<span>→</span></a></nav></dialog>
 <main><section id="brief" className="qi4-hero"><div className="qi4-copy"><p className="qi4-label"><b/> PRIVATE PAYMENT SYSTEMS <span>/ 001</span></p><h1><span>Proof of</span><span>payment.</span><em>Not the details.</em></h1><p className="qi4-dek">Stablecoin invoices for work that stays between you and your client.</p><div className="qi4-links"><a href={loginHref}>Log in to QuietInvoice <span>↗</span></a><a href="#services">Explore services ↓</a></div></div>
 <figure className="qi4-plate" aria-label="Illustration of two receipt layers: a private invoice and a public payment record"><div className="qi4-grid"/><div className="qi4-platehead"><b>FIG. A</b><span>DOCUMENT STUDY</span></div><div className="qi4-sheet qi4-back"><b>01 / PRIVATE</b><i/><i/><i/></div><div className="qi4-sheet qi4-front"><small>QUIETINVOICE • ARCHIVE</small><strong>Receipt<span>.</span></strong><div className="qi4-rule"/><div className="qi4-stamp">QI<br/><b>PROOF</b></div><div className="qi4-bars"/><small>02 / PUBLIC RECORD</small></div><figcaption><span>PLATE 01—02</span>Illustration / not a transaction</figcaption></figure></section>
 <div className="qi4-index"><span>01 / ISSUE</span><b>✳</b><span>02 / SETTLE</span><b>✳</b><span>03 / VERIFY</span></div>
 <section className="qi4-process qi4-observe" id="services"><p className="qi4-label"><b/> 02 / WHAT WE DO</p><h2>Services<em>for private billing.</em></h2><div className="qi4-rows">{steps.map(([name,title,desc],i)=><article key={name}><small>0{i+1} / {name}</small><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
 <section className="qi4-notes qi4-observe" id="privacy"><div><p className="qi4-label"><b/> 03 / PRIVACY NOTES</p><h2>Private is not<br/><em>invisible.</em></h2><p>Invoice privacy and payment privacy are different. A public chain can still show wallet addresses, amounts, and timing. Do not treat a testnet receipt as proof of anonymity.</p></div><div className="qi4-diagram"><EvidenceFigure/></div></section>
 <SectionDivider/><footer><div><img src="/brand/folio.svg" alt="Pip, the folded-paper mascot"/><span><small>DISPATCH FROM PIP / 001</small><strong>Keep your copy.</strong></span></div><a href={loginHref}>Log in ↗</a></footer></main></div>
}