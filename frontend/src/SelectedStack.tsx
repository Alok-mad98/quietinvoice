import {useEffect,useRef} from 'react'
import './selected-stack.css'
const cards=[['01','Invoice','PRIVATE COPY','Subject and terms'],['02','Payment','PUBLIC RECORD','Stablecoin transfer'],['03','Receipt','REFERENCE COPY','Settlement evidence']]
export default function SelectedStack(){
 const plate=useRef<HTMLElement>(null)
 useEffect(()=>{const el=plate.current;if(!el||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){el.classList.add('qs-stack-seen');observer.disconnect()}},{threshold:.35});observer.observe(el);return()=>observer.disconnect()},[])
 return <figure ref={plate} className="qs-stack" aria-label="Three illustrated documents: private invoice, public payment record, and settlement receipt.">
 <figcaption><span>DESK STUDY / 03</span><em>Selected forms</em><span>ILLUSTRATION</span></figcaption>
 <div className="qs-stack-scene" aria-hidden="true"><small>FIG. 02 / PAYMENT</small><div className="qs-stack-window"><div className="qs-stack-papers">{cards.map(([n,title,label,sub])=><div className="qs-paper" key={n}><div><b>QI / {n}</b><span>{label}</span></div><strong>{title}</strong><i/><p>{sub}</p></div>)}</div></div><small>PLATE SERIES / 02 OF 03</small></div></figure>
}