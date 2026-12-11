import {useEffect,useRef,useState} from 'react';
import './receipt-stage.css';

export interface PublicReceipt { chainId: number; txHash: string; amount: string; symbol: string; block: string }
export function ReceiptStage({proof}:{proof: PublicReceipt}) {
  const host=useRef<HTMLDivElement>(null);
  const [drawn,setDrawn]=useState(false);
  const [back,setBack]=useState(false);
  const side=useRef(false);
  const kick=useRef<()=>void>(()=>{});
  const fmtBlock=Number(proof.block).toLocaleString('en-US');
  useEffect(()=>{side.current=back;kick.current()},[back]);
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let ended=false;let teardown=()=>{};let started=false;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    async function start(){
      if(started||ended||!el)return;started=true;
      try{
        const THREE=await import('three');if(ended)return;
        const canvas=document.createElement('canvas');
        const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
        if(!gl)return;
        const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
        renderer.setClearColor(0,0);el.prepend(canvas);
        const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,50);
        camera.position.z=8.1;
        const paper=new THREE.Group();scene.add(paper);
        const front=new THREE.PlaneGeometry(2.68,4.04,40,52), pos=front.getAttribute('position');
        for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);let yy=y;const row=Math.floor(i/41),col=i%41;if(row===0||row===52)yy+=((col%2)*.055)*(row===0?-1:1);
          pos.setXYZ(i,x,yy,.12*Math.sin(y*1.8+x*.6)+.105*x*x-.09*Math.exp(-Math.pow((y+.30)*6,2)));}
        front.computeVertexNormals();
        function face(reverse:boolean){
          const c=document.createElement('canvas');c.width=600;c.height=900;
          const x=c.getContext('2d')!;x.fillStyle='#f3efdf';x.fillRect(0,0,600,900);
          // Quiet, deterministic paper grain. No requests or private receipt data.
          let seed=173;for(let i=0;i<9000;i++){seed=(seed*16807)%2147483647;const cx=seed%600;seed=(seed*16807)%2147483647;x.fillStyle=i%2?'rgba(52,40,24,.038)':'rgba(255,255,255,.33)';x.fillRect(cx,seed%900,1,2)}
          const type=(s:string,y:number,size=22,color='#272922',bold=false)=>{x.fillStyle=color;x.font=(bold?'bold ':'')+size+'px monospace';x.fillText(s,44,y)};
          const rule=(y:number)=>{x.strokeStyle='#8b8b78';x.setLineDash([6,7]);x.beginPath();x.moveTo(44,y);x.lineTo(556,y);x.stroke();x.setLineDash([])};
          type('QUIETINVOICE / AEVUM',88,31,'#272922',true);type(reverse?'02 / PRIVACY BOUNDARY':'01 / SETTLEMENT RECORD',130,19);rule(160);
          if(reverse){type('PRIVATE',270,74,'#cd492d',true);type('Work order',368,36);type('Contractor notes',426,36);rule(476);type('Not in this receipt.',555,30);type('Not on the public chain.',610,24);type('Open only with the',741);type('reviewer key.',779)}
          else{type(proof.amount,287,103,'#272922',true);type(proof.symbol+' / TEST TOKENS',341,26);rule(389);
            type('NETWORK',450,18);type('Aevum / '+proof.chainId,490,31,'#272922',true);
            type('BLOCK',557,18);type(fmtBlock,601,36,'#272922',true);
            type('TX  '+proof.txHash.slice(0,12)+'...'+proof.txHash.slice(-8),660,19);
            x.strokeStyle='#cf482d';x.lineWidth=4;x.strokeRect(44,706,310,67);type('CONFIRMED',753,38,'#be4229',true);}
          rule(820);type('QI  /  TESTNET ONLY',864,18);
          const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx;
        }
        const ftex=face(false),btex=face(true);btex.repeat.x=-1;btex.offset.x=1;
        const fm=new THREE.MeshBasicMaterial({map:ftex,side:THREE.FrontSide}),bm=new THREE.MeshBasicMaterial({map:btex,side:THREE.BackSide});paper.add(new THREE.Mesh(front,fm),new THREE.Mesh(front,bm));
        let px=0,py=0,yaw=0,pitch=0,frame=0;
        function render(){frame=0;if(ended)return;const ty=(side.current?Math.PI:0)+(reduce.matches?0:px*.24-.1);const tx=reduce.matches?0:.07-py*.14;
          yaw=reduce.matches?ty:yaw+(ty-yaw)*.12;pitch=reduce.matches?tx:pitch+(tx-pitch)*.15;paper.rotation.set(pitch,yaw,reduce.matches?0:-.055);renderer.render(scene,camera);
          if(Math.abs(yaw-ty)+Math.abs(pitch-tx)>.002)frame=requestAnimationFrame(render);}
        const wake=()=>{if(!frame&&!ended)frame=requestAnimationFrame(render)};
        const resize=()=>{const w=el!.clientWidth,h=el!.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=Math.max(8.1,5.3/camera.aspect);camera.updateProjectionMatrix();wake()}};
        const point=(e:PointerEvent)=>{if(e.pointerType==='touch'||reduce.matches)return;const r=el!.getBoundingClientRect();px=((e.clientX-r.left)/r.width)*2-1;py=((e.clientY-r.top)/r.height)*2-1;wake()};
        const reset=()=>{px=py=0;wake()};const lost=(e:Event)=>{e.preventDefault();if(!ended)setDrawn(false)};
        const ro=new ResizeObserver(resize);ro.observe(el);
        el.addEventListener('pointermove',point);el.addEventListener('pointerleave',reset);canvas.addEventListener('webglcontextlost',lost);reduce.addEventListener('change',wake);
        kick.current=wake;resize();render();setDrawn(true);
        teardown=()=>{cancelAnimationFrame(frame);ro.disconnect();el!.removeEventListener('pointermove',point);el!.removeEventListener('pointerleave',reset);canvas.removeEventListener('webglcontextlost',lost);reduce.removeEventListener('change',wake);front.dispose();fm.dispose();bm.dispose();ftex.dispose();btex.dispose();renderer.dispose();canvas.remove();kick.current=()=>{}};
      }catch{if(!ended)setDrawn(false)}
    }
    const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();void start()}},{rootMargin:'250px'});obs.observe(el);
    return()=>{ended=true;obs.disconnect();teardown()};
  },[proof.txHash,proof.amount,proof.symbol,proof.chainId,proof.block,fmtBlock]);
  return <figure className="qr-stage"><div className="qr-stage-head"><span>SETTLEMENT / SPECIMEN 01</span><span>44005</span></div>
    <div ref={host} className="qr-viewport" aria-hidden="true" data-renderer={drawn?'three':'paper'}>
      {!drawn&&<div className="qr-fallback"><small>QUIETINVOICE / AEVUM</small><strong>{back?'Private':proof.amount}</strong><span>{back?'Work details stay off-chain.':proof.symbol+' / TEST TOKENS'}</span><hr/><b>{back?'Review key required':'Block '+fmtBlock}</b><small>{back?'This is not a public field.':'CONFIRMED'}</small></div>}
    </div>
    <figcaption><span><b>{proof.amount} {proof.symbol}</b><small>Block {fmtBlock} · {back?'Private fields are not on-chain.':'Confirmed on Aevum Testnet.'}</small></span>
    <button type="button" className="qr-flip" aria-pressed={back} onClick={()=>setBack(!back)}>{back?'Show front':'Turn over'} <span aria-hidden="true">↻</span></button></figcaption></figure>;
}
