import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react'

type Glass = ComponentType<{logo:string;mark:string;text:string;ending:'logo';theme:'light';height:string;tile:boolean;logoSize:number;logoScale:number;logoColor:string;background:string;loop:boolean;maxDpr:number;style:CSSProperties}>
const sources=import.meta.glob<{LiquidGlassLogo:Glass}>('./licensed-reactdrops/liquid-glass-logo.tsx')
const source=sources['./licensed-reactdrops/liquid-glass-logo.tsx']
/** A decorative account seal only. No wallet data is supplied to the renderer. */
export default function WalletGlassMark(){
 const host=useRef<HTMLSpanElement>(null),[Glass,setGlass]=useState<Glass|null>(null)
 useEffect(()=>{
  const el=host.current;if(!el||!source)return
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');let live=true,inView=false
  const sync=()=>{if(!live)return;if(reduce.matches){setGlass(null);return}
    if(inView)source().then(m=>{if(live&&!reduce.matches)setGlass(()=>m.LiquidGlassLogo)}).catch(()=>{})}
  const io=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){inView=true;io.disconnect();sync()}},{threshold:.1})
  io.observe(el);reduce.addEventListener('change',sync)
  return()=>{live=false;io.disconnect();reduce.removeEventListener('change',sync)}
 },[])
 return <span ref={host} className="wallet-glass-mark" aria-hidden="true" style={{display:'inline-grid',position:'relative',overflow:'hidden',width:'var(--qi-seal-size, 76px)',height:'var(--qi-seal-size, 76px)',placeItems:'center',borderRadius:'22%',background:'#e3e9e1'}}>
  <img src="/brand/mark.svg" alt="" width="47" height="47" style={{width:'61%',height:'61%'}}/>
  {Glass&&<Glass logo="/brand/mark.svg" mark="" text="" ending="logo" theme="light" height="100%" tile={false} logoSize={76} logoScale={.65} logoColor="original" background="#e3e9e1" loop={false} maxDpr={1.5} style={{position:'absolute',inset:0,width:'100%',height:'100%',minHeight:0}}/>}
 </span>
}
