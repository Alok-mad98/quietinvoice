import {lazy,Suspense,useEffect,useState} from 'react';
import {WalletSessionProvider,usePaymentWallet} from './privy';
import './style.css';import './refinements.css';import './gate.css';
const Shell=lazy(()=>import('./AppShell'));
function Gate(){const s=usePaymentWallet();const [path,set]=useState(location.pathname);
 useEffect(()=>{const listen=()=>set(location.pathname);addEventListener('popstate',listen);return()=>removeEventListener('popstate',listen)},[]);
 useEffect(()=>{if(!s.ready)return;const target=s.authenticated?'/app':'/login';if(path!==target){history.replaceState(null,'',target);set(target)}},[s.ready,s.authenticated,path]);
 if(s.ready&&s.authenticated&&path==='/app')return <Suspense fallback={<p>Opening payment desk…</p>}><Shell/></Suspense>;
 return <main className="qi-gate"><header><img src="/brand/mark.svg" width="32" height="32" alt=""/> QuietInvoice</header><section><small>WORKSPACE ACCESS / 01</small><h1>Sign in to your desk.</h1><p>Use your own wallet. Signing in does not make a payment.</p><button type="button" disabled={!s.ready||!s.configured} onClick={s.start}>Continue with Privy →</button><p role="status">{s.status}</p></section><footer>AEVUM TESTNET · TEST FUNDS ONLY</footer></main>
}
export default function Entry({appId}:{appId:string}){return <WalletSessionProvider appId={appId}><Gate/></WalletSessionProvider>}
