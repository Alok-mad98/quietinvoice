import {useEffect,useRef,useState} from 'react'
import './selected-stack.css'

const sheets=[
 {title:'Invoice',label:'PRIVATE COPY',detail:'Line items and terms',code:'ISS / 01',caption:'What the client receives',copy:'The invoice describes the work. Its details do not belong on a public ledger.'},
 {title:'Payment',label:'PUBLIC RECORD',detail:'Stablecoin transfer',code:'SET / 02',caption:'What the network sees',copy:'The testnet records the transfer. Wallet addresses and the amount remain public.'},
 {title:'Receipt',label:'REFERENCE COPY',detail:'Settlement evidence',code:'VER / 03',caption:'What you can verify',copy:'Use the public transfer to check settlement. Keep the private work order separate.'}
]

export default function SelectedStack(){
 const plate=useRef<HTMLElement>(null), track=useRef<HTMLDivElement>(null), manual=useRef<number|null>(null)
 const [active,setActive]=useState(1)
 useEffect(()=>{
  const el=plate.current,rail=track.current;if(!el||!rail)return
  const motion=matchMedia('(prefers-reduced-motion: reduce)');let frame=0
  const draw=()=>{frame=0;if(motion.matches)return
   if(manual.current!==null){if(Math.abs(scrollY-manual.current)<90)return;manual.current=null}
   const rect=el.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return
   const midpoint=rect.top+rect.height*.5
   const pos=Math.max(0,Math.min(2,1+(innerHeight*.52-midpoint)/Math.max(145,innerHeight*.22)))
   rail.style.setProperty('--position',pos.toFixed(3));setActive(Math.round(pos))
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)}
  schedule();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);motion.addEventListener('change',schedule)
  return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);motion.removeEventListener('change',schedule);cancelAnimationFrame(frame)}
 },[])
 function show(i:number){manual.current=scrollY;track.current?.style.setProperty('--position',String(i));setActive(i)}
 return <figure className="qi-film" ref={plate} aria-label="Invoice, payment and receipt: illustrated document index">
  <figcaption><span>FIELD OFFICE &nbsp;/&nbsp; DOCUMENT INDEX</span><span>STUDY 02 &nbsp;·&nbsp; INTERACTIVE</span></figcaption>
  <h3 className="qi-film-script">Selected <em>forms.</em></h3>
  <div className="qi-film-stage"><aside className="qi-film-left"><b>FIG. 0{active+1}</b><span>{sheets[active].caption}</span></aside>
   <div className="qi-film-window" aria-hidden="true"><div className="qi-film-rail" ref={track}>
    {sheets.map((s,i)=><div key={s.code} className="qi-film-sleeve"><div className={'qi-film-paper qi-film-paper-'+i} data-selected={active===i}><header><b>{s.code}</b><span>QI</span></header><strong>{s.title}</strong><div className="qi-film-specimen"/><footer>{s.label}</footer></div></div>)}
   </div><div className="qi-film-reticle"><i/><i/><i/><i/></div></div>
   <aside className="qi-film-right"><b>PLATE 0{active+1} / 03</b><span>{sheets[active].detail}</span></aside></div>
  <div className="qi-film-controls" role="group" aria-label="Choose a document">{sheets.map((s,i)=><button type="button" key={s.code} aria-pressed={active===i} onClick={()=>show(i)}><small>0{i+1}</small> {s.title}</button>)}</div>
  <p className="qi-film-caption">{sheets[active].copy}</p>
 </figure>
}
