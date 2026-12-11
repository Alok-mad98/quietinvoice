import './services-editorial.css'
const services = [
 {stage:'Issue', title:'An invoice for the client.', copy:'Put the work, terms and notes in the invoice. Keep them off the public ledger.', figure:'PRIVATE INVOICE', mark:'A'},
 {stage:'Settle', title:'A payment for the ledger.', copy:'Settle in test tUSD8. Review the network, amount and recipient before authorizing a transfer.', figure:'TESTNET PAYMENT', mark:'B'},
 {stage:'Verify', title:'Proof for anyone you need.', copy:'Check the public transfer. The work order stays sealed for the recipient.', figure:'PAYMENT RECEIPT', mark:'C'},
]
export default function ServicesEditorial(){
 return <div className="qi-services-deck" aria-label="Three QuietInvoice services">
 {services.map((item,i)=><article className={'qi-service-paper qi-service-paper-'+i} key={item.stage}>
  <div className="qi-service-register" aria-hidden="true"><span>SERVICES&nbsp; /&nbsp; 0{i+1}</span><span>QUIETINVOICE &nbsp;[ {item.mark} ]</span></div>
  <div className="qi-service-scene">
   <div className="qi-service-message"><small>{item.stage}</small><h3>{item.title}</h3><p>{item.copy}</p></div>
   <span className="qi-service-number" aria-hidden="true">0{i+1}</span>
  </div>
  <div className="qi-service-register qi-service-register-end" aria-hidden="true"><span>+&nbsp; FIG. {item.mark}</span><span>{item.figure}</span></div>
 </article>)}
 </div>
}
