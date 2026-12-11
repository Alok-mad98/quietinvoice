import './selected-stack.css'
const cards=[['01','Invoice','PRIVATE COPY','Subject and terms'],['02','Payment','PUBLIC RECORD','Stablecoin transfer'],['03','Receipt','REFERENCE COPY','Settlement evidence']]
export default function SelectedStack(){
 return <figure className="qs-stack" aria-label="Three illustrated documents: private invoice, public payment record, and settlement receipt.">
 <figcaption><span>DESK STUDY / 03</span><em>Selected forms</em><span>ILLUSTRATION</span></figcaption>
 <div className="qs-stack-scene" aria-hidden="true"><small>FIG. 01—03</small><div className="qs-stack-papers">{cards.map(([n,title,label,sub])=><div className="qs-paper" key={n}><div><b>QI / {n}</b><span>{label}</span></div><strong>{title}</strong><i/><p>{sub}</p></div>)}</div><small>PLATE SERIES</small></div></figure>
}