import {useEffect,useRef} from 'react'
import './landing-intro.css'

/** Brand vignette, not a load indicator. The page is already usable underneath. */
export default function LandingIntro({onFinish}:{onFinish:()=>void}){
 const callback=useRef(onFinish),done=useRef(false)
 callback.current=onFinish
 function finish(){if(done.current)return;done.current=true;callback.current()}
 useEffect(()=>{
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
  if(reduce.matches){finish();return}
  const id=window.setTimeout(finish,1310)
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'||e.key==='Tab')finish()}
  const onMotion=()=>{if(reduce.matches)finish()}
  window.addEventListener('keydown',onKey,true);reduce.addEventListener('change',onMotion)
  return()=>{window.clearTimeout(id);window.removeEventListener('keydown',onKey,true);reduce.removeEventListener('change',onMotion)}
 },[])
 return <div className="qi-intro" aria-label="QuietInvoice opening" onAnimationEnd={e=>{if(e.target===e.currentTarget&&e.animationName==='qi-intro-exit')finish()}}>
 <div className="qi-intro-lock" aria-hidden="true"><svg width="46" height="46" viewBox="0 0 48 48" fill="none"><path d="M5 5h30l8 8v27H14l-9-9V5Z" stroke="currentColor" strokeWidth="2.5"/><path d="M34 5v10h9M15 15h12m-12 7h18m-18 7h10" stroke="currentColor" strokeWidth="2.5"/><path d="m26 28 13 12h-9l-7-8z" fill="#f16a40"/></svg><span>QuietInvoice</span></div>
 <button type="button" onClick={finish} className="qi-intro-skip">Skip intro ↗</button></div>
}
