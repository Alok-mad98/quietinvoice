import {createRoot} from 'react-dom/client';
import {lazy,Suspense,useEffect,useState} from 'react';
import LandingV4 from './LandingV4';
const Gate=lazy(()=>import('./AppGate'));
const official='https://quietinvoice-app.pages.dev';
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
type Config={role?:string;appOrigin?:string;privyAppId?:string;chainId?:number};
function Router(){
 const [cfg,set]=useState<Config|null>(null);
 useEffect(()=>{let live=true;fetch('/api/config',{cache:'no-store',signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():{}).then(x=>live&&set(x||{})).catch(()=>live&&set({}));return()=>{live=false}},[]);
 const origin=cfg?.appOrigin===location.origin?location.origin:local?location.origin:official;
 const app=location.origin===official||cfg?.role==='app';const protectedPath=/^\/(login|app|legacy)(\/|$)/.test(location.pathname);
 const move=protectedPath&&!app&&!local&&cfg!==null;
 useEffect(()=>{if(move)location.replace(official+'/login')},[move]);
 if(!protectedPath&&!app)return <LandingV4 loginHref={origin+'/login'}/>;
 if(move||!cfg)return <p role="status">Opening secure sign-in…</p>;
 return <Suspense fallback={<p>Opening secure sign-in…</p>}><Gate appId={cfg.chainId===44005&&typeof cfg.privyAppId==='string'&&/^[a-zA-Z0-9_-]{10,80}$/.test(cfg.privyAppId)?cfg.privyAppId:''}/></Suspense>
}
createRoot(document.getElementById('root')!).render(<Router/>);
