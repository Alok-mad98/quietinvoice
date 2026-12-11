import {Component, Suspense, createContext, lazy, useCallback, useContext, useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';

export type WalletProvider = {request(args:{method:string;params?:unknown[]}):Promise<unknown>};
type Candidate = {address:string; kind:string; get:()=>Promise<WalletProvider>};
type Bridge = {ready:boolean; authenticated:boolean; wallets:Candidate[]; login:()=>void; logout:()=>Promise<void>};
type Session = {
  getProvider:()=>Promise<WalletProvider>; address:string|null; addresses:string[];
  pick:(address:string)=>void; status:string; busy:boolean; configured:boolean; google:boolean|null; mode:'browser'|'privy';
  start:()=>void; direct:()=>Promise<void>; disconnect:()=>void;
};
const Context=createContext<Session|null>(null);
export function usePaymentWallet(){const s=useContext(Context);if(!s)throw Error('Wallet session unavailable.');return s;}
const aevum={id:44005,name:'QDay Aevum Testnet',nativeCurrency:{name:'Test QDAY',symbol:'tQDAY',decimals:18},rpcUrls:{default:{http:['https://rpc-test.qday.info']}},blockExplorers:{default:{name:'QDay Explorer',url:'https://explorer-test.qday.info'}},testnet:true} as const;
const isAddress=(v:unknown):v is string=>typeof v==='string'&&/^0x[0-9a-fA-F]{40}$/.test(v);
const short=(v:string)=>v.slice(0,6)+'…'+v.slice(-4);
function injected(){return (window as Window & {ethereum?:WalletProvider & {on?:(e:string,l:(x:unknown)=>void)=>void;removeListener?:(e:string,l:(x:unknown)=>void)=>void}}).ethereum;}
class LoginBoundary extends Component<{children:ReactNode;failed:()=>void},{error:boolean}>{state={error:false};static getDerivedStateFromError(){return {error:true};}componentDidCatch(){this.props.failed();}render(){return this.state.error?null:this.props.children;}}
const SdkBridge=lazy(async()=>{
  const sdk=await import('@privy-io/react-auth');
  function Hooks({sync}:{sync:(s:Bridge)=>void}){
    const {ready,authenticated,login,logout}=sdk.usePrivy();
    const {ready:walletsReady,wallets}=sdk.useWallets();
    useEffect(()=>{sync({ready:ready&&(!authenticated||walletsReady),authenticated,
      wallets:wallets.filter(w=>isAddress(w.address)).map(w=>({address:w.address,kind:w.walletClientType,get:async()=>{
        await w.switchChain(aevum.id);const provider=await w.getEthereumProvider();return provider as unknown as WalletProvider;
      }})),login:()=>login(),logout});},[ready,authenticated,walletsReady,wallets,login,logout,sync]);
    return null;
  }
  return {default:({id,methods,sync}:{id:string;methods:('google'|'wallet')[];sync:(s:Bridge)=>void})=><sdk.PrivyProvider appId={id} config={{loginMethods:methods,supportedChains:[aevum],defaultChain:aevum,appearance:{walletChainType:'ethereum-only'},embeddedWallets:{ethereum:{createOnLogin:'users-without-wallets'},showWalletUIs:true}}}><Hooks sync={sync}/></sdk.PrivyProvider>};
});
export function WalletSessionProvider({children}:{children:ReactNode}){
  const [id,setId]=useState(''),[methods,setMethods]=useState<('google'|'wallet')[]|null>(null),[mode,setMode]=useState<'browser'|'privy'>('browser'),[mount,setMount]=useState(false),[epoch,bump]=useState(0);
  const [status,setStatus]=useState('Connect only when you are ready to pay.'),[busy,setBusy]=useState(false),[directAddress,setDirectAddress]=useState<string|null>(null),[selected,select]=useState(''),[addresses,setAddresses]=useState<string[]>([]);
  const bridge=useRef<Bridge|null>(null),wantLogin=useRef(false);
  useEffect(()=>{const a=new AbortController();fetch('/api/config',{cache:'no-store',signal:a.signal}).then(r=>r.ok?r.json():null).then(v=>{if(v?.chainId===44005&&typeof v.privyAppId==='string'&&/^[a-zA-Z0-9_-]{10,80}$/.test(v.privyAppId))setId(v.privyAppId);}).catch(()=>{});return()=>a.abort();},[]);
  const sync=useCallback((s:Bridge)=>{
    bridge.current=s;
    const listing=s.authenticated?s.wallets.map(w=>w.address):[];
    setAddresses(old=>old.join(',')===listing.join(',')?old:listing);
    if(!s.ready)return;
    setBusy(false);
    if(s.authenticated){
      select(old=>listing.includes(old)?old:(listing.length===1?listing[0]:''));
      setStatus(listing.length?'Signed in with Privy. Check your payer wallet before sending.':'Signed in. Waiting for a wallet. No payment can be sent yet.');
    }else{
      select('');
      if(wantLogin.current){wantLogin.current=false;s.login();}
      setStatus('Continue in the Privy sign-in dialog.');
    }
  },[]);
  const start=async()=>{if(!id||busy)return;setBusy(true);setStatus('Checking available sign-in methods…');
    try{let enabled=methods;if(!enabled){
      const r=await fetch('https://auth.privy.io/api/v1/apps/'+encodeURIComponent(id),{headers:{'privy-app-id':id},referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});
      if(!r.ok)throw Error('Privy is unavailable for this site.');const cfg=await r.json();enabled=[];
      if(cfg.google_oauth===true)enabled.push('google');if(cfg.wallet_auth===true)enabled.push('wallet');
      if(!enabled.length)throw Error('Enable a sign-in method in the Privy dashboard.');setMethods(enabled);
    }
    setMode('privy');setDirectAddress(null);setStatus('Opening Privy sign-in…');if(bridge.current?.ready){setBusy(false);bridge.current.login();}else{wantLogin.current=true;setMount(true);}
    }catch{setBusy(false);setStatus('Privy sign-in is unavailable here. You can still connect a browser wallet.');}};
  const direct=async()=>{if(mode==='privy'&&bridge.current?.authenticated){setStatus('Sign out of Privy before changing the payer wallet.');return;}
    try{const provider=injected();if(!provider)throw Error('Use a browser with an Ethereum wallet extension.');const result=await provider.request({method:'eth_requestAccounts'});if(!Array.isArray(result)||!isAddress(result[0]))throw Error('Wallet did not return an address.');
      setMount(false);bridge.current=null;wantLogin.current=false;setMode('browser');setDirectAddress(result[0]);setAddresses([]);select('');setBusy(false);setStatus('Browser wallet connected.');}
    catch{setStatus('Browser wallet not connected. Install or unlock a wallet and try again.');}
  };
  useEffect(()=>{const e=injected();if(!e||mode!=='browser')return;const changed=(x:unknown)=>{if(directAddress){setDirectAddress(Array.isArray(x)&&isAddress(x[0])?x[0]:null);setStatus('Wallet account changed. Review it before paying.');}};e.on?.('accountsChanged',changed);return()=>e.removeListener?.('accountsChanged',changed);},[mode,directAddress]);
  const getProvider=useCallback(async()=>{
    if(mode==='privy'){const s=bridge.current;if(!s?.ready||!s.authenticated)throw Error('Sign in with Privy before paying.');const w=s.wallets.find(w=>w.address===selected);if(!w)throw Error('Select a payer wallet before paying.');const p=await w.get();
      const accounts=await p.request({method:'eth_accounts'});if(!Array.isArray(accounts)||!isAddress(accounts[0])||accounts[0].toLowerCase()!==w.address.toLowerCase())throw Error('Wallet account changed. Recheck your payer wallet.');return p;}
    const p=injected();if(!p)throw Error('Open a wallet browser or use the Google/wallet sign-in option.');return p;
  },[mode,selected]);
  const disconnect=()=>{if(mode==='privy'&&bridge.current?.authenticated){void bridge.current.logout().then(()=>{setDirectAddress(null);select('');setAddresses([]);setStatus('Signed out.');}).catch(()=>setStatus('Could not sign out. Try again.'));}else{setDirectAddress(null);setStatus('Wallet selection cleared. Use your wallet settings to revoke site access.');}};
  const address=mode==='privy'?selected||null:directAddress;
  const failed=useCallback(()=>{setBusy(false);setMount(false);bump(n=>n+1);wantLogin.current=false;bridge.current=null;setStatus('Privy could not start. Try again or choose a browser wallet.');},[]);
  return <Context.Provider value={{getProvider,address,addresses,pick:select,status,busy,configured:!!id,google:methods?methods.includes('google'):null,mode,start,direct,disconnect}}>{children}{mount&&id&&methods?<LoginBoundary key={epoch} failed={failed}><Suspense fallback={null}><SdkBridge id={id} methods={methods} sync={sync}/></Suspense></LoginBoundary>:null}</Context.Provider>;
}
export function WalletAccess(){const s=usePaymentWallet();return <div className="wallet-access" aria-label="Payer wallet">
  {s.address?<><span title={s.address}>Payer {short(s.address)}</span> <button type="button" onClick={s.disconnect}>Disconnect</button></>:<>
    {s.configured&&<button type="button" disabled={s.busy} onClick={s.start}>{s.busy?'Loading sign-in…':s.google===false?'Sign in with wallet':'Sign in with Privy'}</button>}
    <button type="button" onClick={()=>void s.direct()}>Connect browser wallet</button>
  </>}
  {s.mode==='privy'&&s.addresses.length>1&&<label>Payer wallet <select value={s.address??''} onChange={e=>s.pick(e.target.value)}><option value="">Choose an address</option>{s.addresses.map(a=><option key={a} value={a}>{a}</option>)}</select></label>}
  <small role="status">{!s.configured&&!s.address?'Google sign-in is not configured here. ':s.google===false?'Google sign-in is disabled in this Privy app. ':''}{s.status}</small>
</div>;}
