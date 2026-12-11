import {useRef} from 'react';
import './app-parallax.css';
// Two decorative sheets move at different depths. The form and sign-out target stay fixed.
function DispatchMark(){const ref=useRef<HTMLSpanElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;const media=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
 let remove=()=>{};function configure(){remove();if(!el||!media.matches)return;const mark=el;let frame=0,x=0,y=0;
 const draw=()=>{frame=0;const scroll=Math.min(1,Math.max(0,window.scrollY/320));mark.style.setProperty('--qx',x.toFixed(2)+'px');mark.style.setProperty('--qy',(y-scroll*3).toFixed(2)+'px')};
 const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)};const pointer=(e:PointerEvent)=>{x=((e.clientX/Math.max(1,innerWidth))-.5)*10;y=((e.clientY/Math.max(1,innerHeight))-.5)*5;queue()};
 const reset=()=>{x=0;y=0;queue()};window.addEventListener('pointermove',pointer,{passive:true});window.addEventListener('scroll',queue,{passive:true});window.addEventListener('blur',reset);queue();
 remove=()=>{window.removeEventListener('pointermove',pointer);window.removeEventListener('scroll',queue);window.removeEventListener('blur',reset);cancelAnimationFrame(frame);mark.style.removeProperty('--qx');mark.style.removeProperty('--qy')}}configure();media.addEventListener('change',configure);return()=>{remove();media.removeEventListener('change',configure)}},[]);
 return <span className="qi-dispatch" ref={ref} aria-hidden="true"><i/><b/><em/></span>}

import {useEffect,useState} from 'react';import {Workspace} from './Workspace';import {ReceiptStage,type PublicReceipt} from './ReceiptStage';import {usePaymentWallet} from './privy';
export default function AppShell(){const s=usePaymentWallet();const [p,set]=useState<PublicReceipt|null>(null);useEffect(()=>{let live=true;fetch('/proof.json').then(r=>r.ok?r.json():null).then(x=>{if(live&&x?.verified===true&&x.chainId===44005&&/^0x[0-9a-f]{64}$/i.test(x.txHash)&&x.symbol==='tUSD8'&&/^\d+(\.\d{1,6})?$/.test(x.amount)&&/^\d+$/.test(x.block))set(x)}).catch(()=>{});return()=>{live=false}},[]);return <main className="qi-app"><header className="qi-bar"><strong className="qi-desk-identity"><DispatchMark/>QuietInvoice / Workspace</strong><button onClick={s.disconnect}>Sign out</button></header><Workspace/>{p&&<section className="qi-example"><small>PROJECT EXAMPLE / PUBLIC RECORD</small><h2>Sample transfer receipt</h2><ReceiptStage proof={p}/></section>}</main>}
