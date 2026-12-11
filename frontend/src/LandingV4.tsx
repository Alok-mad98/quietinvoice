import { useEffect, useRef, useState } from 'react'
import { SectionDivider, EvidenceFigure } from './DesignParts'
import './landing-v4.css'
import './landing-menu.css'
import LandingIntro from './LandingIntro'
import SelectedStack from './SelectedStack'
import RiftCuts from './RiftCuts'

const sections = [['01','The brief','brief'],['02','Services','services'],['03','Privacy notes','privacy']]
const steps = [
 ['Issue','Write the invoice.','Keep the private invoice separate from the public payment record.'],
 ['Settle','Pay in stablecoins.','Use the workspace to follow the payment from request to testnet settlement.'],
 ['Verify','Keep the evidence.','Check the receipt without putting the full invoice on a public ledger.']
]
function Imprint(){return <span className="qi4-imprint"><img src="/brand/mark.svg" alt=""/><b className="qi4-wordmark">QuietInvoice</b><span> / QI</span></span>}
export default function LandingV4({loginHref}:{loginHref:string}){
  useEffect(()=>{
  const id=location.hash.slice(1);
  if(!sections.some(([, ,section])=>section===id))return;
  const frame=requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:'instant',block:'start'}))
  return()=>cancelAnimationFrame(frame)
 },[])
 const [current,setCurrent]=useState('brief');const [intro,setIntro]=useState(()=>{try{return !location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(new URLSearchParams(location.search).get('intro')==='1'||!sessionStorage.getItem('qi.intro.v1'))}catch{return false}});
 const finishIntro=()=>{try{sessionStorage.setItem('qi.intro.v1','1')}catch{/* storage unavailable */}setIntro(false)};
 useEffect(()=>{if(!intro)return;const m=matchMedia('(prefers-reduced-motion: reduce)');const finish=()=>finishIntro();const motion=()=>{if(m.matches)finish()};window.addEventListener('keydown',finish,{once:true,capture:true});window.addEventListener('hashchange',finish);m.addEventListener('change',motion);return()=>{window.removeEventListener('keydown',finish,true);window.removeEventListener('hashchange',finish);m.removeEventListener('change',motion)}},[intro]);
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),root=useRef<HTMLDivElement>(null)
 const [opened,setOpened]=useState(false), [closing,setClosing]=useState(false);const pending=useRef<string|null>(null),timer=useRef<number|undefined>(undefined);useEffect(()=>()=>window.clearTimeout(timer.current),[])
 useEffect(()=>{if(!opened)return;const val=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';return()=>{document.documentElement.style.overflow=val}},[opened])
 useEffect(()=>{if(!root.current||!('IntersectionObserver' in window))return;const obs=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('qi4-in');obs.unobserve(entry.target)}},{threshold:.1});root.current.querySelectorAll('.qi4-observe').forEach(n=>obs.observe(n));return()=>obs.disconnect()},[])
 function close(section?:string){if(closing)return;pending.current=section||null;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){dialog.current?.close();return}setClosing(true);timer.current=window.setTimeout(()=>dialog.current?.close(),390)}
 return <div className={'qi4 '+(intro?'qi4-intro-pending':'qi4-intro-ready')} ref={root} data-menu={closing?"leaving":opened?"open":"closed"}>
 {intro&&<LandingIntro onFinish={finishIntro}/>}
 <a className="qi4-skip" href="#brief">Skip to content</a>
 <header className="qi4-head"><a href="#brief" aria-label="QuietInvoice home"><Imprint/></a><span className="qi4-station">FIELD OFFICE / QI—01</span><div><a className="qi4-service-link" href="#services">Services</a><a className="qi4-login" href={loginHref}>Log in ↗</a><button ref={trigger} onClick={()=>{setCurrent([...sections].reverse().find(([, ,id])=>(document.getElementById(id)?.getBoundingClientRect().top??Infinity)<=innerHeight*.45)?.[2]||'brief');dialog.current?.showModal();setOpened(true)}} aria-expanded={opened} aria-controls="qi4-menu">Menu <i>☰</i></button></div></header>
 <dialog ref={dialog} id="qi4-menu" aria-label="Site navigation" onCancel={e=>{e.preventDefault();close()}} onClose={()=>{window.clearTimeout(timer.current);setOpened(false);setClosing(false);trigger.current?.focus({preventScroll:true});const id=pending.current;pending.current=null;if(id){requestAnimationFrame(()=>{location.hash=id;const section=document.getElementById(id);section?.focus({preventScroll:true});section?.scrollIntoView({block:"start"})})}}}>
 <div className="qi4-menutop"><Imprint/><button autoFocus onClick={()=>close()}>Close <b aria-hidden="true">×</b></button></div>
 <div className="qi4-menu-body"><figure className="qi4-archive" aria-hidden="true"><small>STUDY / 004</small><span className="qi4-archive-stub"><i>QI / 004</i><b>Filed.</b><span/></span><img src="/brand/folio.svg" alt=""/><figcaption>PIP · DISPATCH OFFICE</figcaption></figure><nav aria-label="Explore QuietInvoice"><p className="qi4-menu-eyebrow">FIELD GUIDE &nbsp;/&nbsp; CONTENTS</p>{sections.map(([num,title,id])=><a key={id} aria-current={current===id?'location':undefined} href={'#'+id} onClick={e=>{e.preventDefault();setCurrent(id);close(id)}}><small>{num}</small>{title}<span aria-hidden="true">↘</span></a>)}<a href={loginHref}><small>04</small>Log in<span aria-hidden="true">↗</span></a></nav></div>
 <p className="qi4-menu-colophon">QUIETINVOICE &nbsp;/&nbsp; PUBLIC INDEX</p></dialog>
 <main><section id="brief" tabIndex={-1} className="qi4-hero"><div className="qi4-copy"><p className="qi4-label"><b/> PRIVATE PAYMENT SYSTEMS <span>/ 001</span></p><h1><span>Proof of</span><span>payment.</span><em>Not the details.</em></h1><p className="qi4-dek">Stablecoin invoices for work that stays between you and your client.</p><div className="qi4-links"><a href={loginHref}>Log in to QuietInvoice <span>↗</span></a><a href="#services">Explore services ↓</a></div></div>
 <figure className="qi4-plate" aria-label="Illustration of two receipt layers: a private invoice and a public payment record"><div className="qi4-grid" aria-hidden="true"/><span className="qi4-glyphs" aria-hidden="true">+ : . . : +<br/>. . : + : .<br/>: + : . . :<br/>+ . : . + .<br/>. : . + . :</span><div className="qi4-platehead"><b>FIG. A</b><span>DOCUMENT STUDY</span></div><div className="qi4-sheet qi4-back"><b>01 / PRIVATE</b><i/><i/><i/></div><div className="qi4-sheet qi4-front"><small>QUIETINVOICE • ARCHIVE</small><strong>Receipt<span>.</span></strong><div className="qi4-rule"/><div className="qi4-stamp">QI<br/><b>PROOF</b></div><div className="qi4-bars"/><small>02 / PUBLIC RECORD</small></div><figcaption><span>PLATE 01—02</span>Illustration / not a transaction</figcaption></figure></section>
 <RiftCuts stage={1}/>
 <section className="qi4-process qi4-observe" id="services" tabIndex={-1}><p className="qi4-label"><b/> 02 / WHAT WE DO</p><h2>Services<em>for private billing.</em></h2><SelectedStack/><div className="qi4-rows">{steps.map(([name,title,desc],i)=><article key={name}><span aria-hidden="true" className="qi4-folio">0{i+1}</span><div className="qi4-service-text"><small>Service 0{i+1} / {name}</small><h3>{title}</h3><p>{desc}</p></div></article>)}</div></section>
 <RiftCuts stage={2}/><section className="qi4-notes qi4-observe" id="privacy" tabIndex={-1}><div><p className="qi4-label"><b/> 03 / PRIVACY NOTES</p><h2>Private is not<br/><em>invisible.</em></h2><p>Invoice privacy and payment privacy are different. A public chain can still show wallet addresses, amounts, and timing. Do not treat a testnet receipt as proof of anonymity.</p></div><div className="qi4-diagram"><EvidenceFigure/></div></section>
 <RiftCuts stage={3}/><SectionDivider/><footer><div><img src="/brand/folio.svg" alt="Pip, the folded-paper mascot"/><span><small>DISPATCH FROM PIP / 001</small><strong>Keep your copy.</strong></span></div><a href={loginHref}>Log in ↗</a></footer></main></div>
}
