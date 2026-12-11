import {useEffect,useRef,useState} from 'react'
import './landing-intro.css'

/** The mark is the first beat. The name follows; the paper opens onto the live hero. */
export default function LandingIntro({onFinish}:{onFinish:()=>void}){
 const callback=useRef(onFinish), done=useRef(false)
 const [opening,setOpening]=useState(false)
 callback.current=onFinish
 function finish(){if(!done.current){done.current=true;callback.current()}}
 useEffect(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  if(reduce.matches){finish();return}
  const open=window.setTimeout(()=>setOpening(true),1940), stop=window.setTimeout(finish,2690)
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'||e.key==='Tab')finish()}
  const motion=()=>{if(reduce.matches)finish()}
  window.addEventListener('keydown',key,true); reduce.addEventListener('change',motion)
  return()=>{clearTimeout(open);clearTimeout(stop);window.removeEventListener('keydown',key,true);reduce.removeEventListener('change',motion)}
 },[])
 return <div className="qi-intro" data-opening={opening} aria-label="QuietInvoice opening">
  <div className="qi-cinema-gate qi-cinema-gate-a" aria-hidden="true"/><div className="qi-cinema-gate qi-cinema-gate-b" aria-hidden="true"/>
  <div className="qi-cinema-frame" aria-hidden="true"><span>QI / DOCUMENT OFFICE</span><span>IDENTITY STUDY <b>01</b></span></div>
  <div className="qi-intro-lock" aria-hidden="true">
    <svg viewBox="0 0 64 64" fill="none"><path fill="currentColor" fillRule="evenodd" d="M9 9h32l14 14v21L43 56H22L9 43zm12 12v17l7 7h10l6-6V28l-8-7z"/><path className="qi-cinema-seal" d="m34 34 23 15-2 10-23-17z" fill="#ef6945"/></svg>
    <div className="qi-cinema-mask"><span>QuietInvoice</span></div>
  </div>
  <div className="qi-cinema-colophon" aria-hidden="true"><i/> PRIVATE BILLING &nbsp; / &nbsp; PUBLIC PROOF</div>
  <button type="button" onClick={finish} className="qi-intro-skip">Skip intro <span aria-hidden="true">↗</span></button>
 </div>
}
