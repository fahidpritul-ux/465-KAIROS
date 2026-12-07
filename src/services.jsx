import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Leaf, Package, Recycle, Wrench } from 'lucide-react'
import { Frame, Filter, useLocal } from './shared'
import { hasDemoStock, imageFor, price, products, stores } from './data'

const sdgs = [
  ['12','Responsible consumption and production','Keep cases on the move through repair, replaceable components and a proposed shell take-back programme.'],
  ['9','Industry, innovation and infrastructure','Explore modular construction and build repair access into proposed Apex Corners.'],
  ['13','Climate action','Explore recycled inputs and longer product lifetimes. Carbon impact has yet to be measured.'],
]

const regions = ['Dhaka','Outside Dhaka']
const payments = ['BKash','Nagad','Card','Cash on Delivery']

function orderEstimate(method, region) {
  return method==='pickup' ? 'Pickup time simulated at confirmation' : region==='Dhaka' ? '24 to 48 hours' : '3 to 5 working days'
}

function Summary({cart}) {
  return <aside className="panel stack summary"><h3>Order summary</h3>
    {cart.map(item=><div className="summary-row" key={item.key}><span>{item.name} × {item.quantity}</span><span>{products.find(product=>product.id===item.productId)?.price ?? price}</span></div>)}
    <div className="summary-row total"><strong>Demo total</strong><strong>{price}</strong></div>
    <p className="muted">Prices are editable placeholders for the project. No money will be collected.</p>
  </aside>
}

export function Checkout({mode,cart,updateQuantity,delivery,setDelivery,addOrder}) {
  const navigate=useNavigate()
  const [region,setRegion]=useState(regions[0]), [payment,setPayment]=useState(payments[0])
  const [method,setMethod]=useState(delivery.method), [store,setStore]=useState(delivery.store||stores[0].id)
  const isCart=mode==='cart'
  const pickup=method==='pickup'
  const pickupLocation=stores.find(item=>item.id===store)
  const unavailable=pickup&&cart.some(item=>!item.preorder&&!hasDemoStock(pickupLocation,item.productId,item.size,item.selected))
  const hasPreorders=cart.some(item=>item.preorder)
  const submit=event=>{
    event.preventDefault()
    if (unavailable) return
    const id=globalThis.crypto?.randomUUID?.().slice(0,8).toUpperCase() || Date.now().toString(36).toUpperCase()
    const order={id,date:new Date().toISOString(),items:cart,method,store:pickup?store:'',region,payment,estimate:orderEstimate(method,region)}
    addOrder(order)
    navigate('/confirmation/'+id)
  }
  return <Frame kicker="✦ DEMO STOREFRONT" title={isCart?'YOUR BAG.':'DEMO CHECKOUT.'} description={isCart?'Review the cases and accessories for your next journey.':'Simulate a KAIROS order. Use sample contact details.'}>
    {!cart.length ? <div className="panel stack"><Package className="accent"/><h3>Your bag is empty</h3><Link className="button primary" to="/shop">Explore the shop <ArrowRight size={18}/></Link></div> :
    <div className="split checkout">
      {isCart ? <div className="stack">{cart.map(item=>{
        const product=products.find(row=>row.id===item.productId)
        return <article className="panel cart-row" key={item.key}>{product&&<img src={imageFor(product,item.selected)} alt={item.name+' in '+item.colour}/>}<div><h3>{item.name}</h3><p>{[item.size,item.colour,item.finish,item.engraving,item.preorder?'Pre-order':''].filter(Boolean).join(' · ')}</p><strong>{product?.price??price}</strong><div className="qty"><button type="button" aria-label={'Decrease quantity for '+item.name} onClick={()=>updateQuantity(item.key,item.quantity-1)}>−</button><span aria-label="Quantity">{item.quantity}</span><button type="button" aria-label={'Increase quantity for '+item.name} onClick={()=>updateQuantity(item.key,item.quantity+1)}>+</button><button type="button" className="remove" onClick={()=>updateQuantity(item.key,0)}>Remove</button></div></div></article>
      })}
      {delivery.method==='pickup'&&<p className="accent">Click and collect · {stores.find(item=>item.id===delivery.store)?.name}</p>}
      <Link className="button primary" to="/checkout">Continue to demo checkout <ArrowRight size={18}/></Link></div> :
      <form className="panel stack" onSubmit={submit}>
        <label>Name<input name="name" autoComplete="name" placeholder="Demo Traveller" required/></label>
        <label>Email<input name="email" type="email" autoComplete="email" placeholder="traveller@example.com" required/></label>
        <label>Fulfilment<select value={method} onChange={event=>{setMethod(event.target.value);setDelivery({method:event.target.value,store})}}><option value="home">Home delivery</option><option value="pickup">Click and collect</option></select></label>
        {pickup ? <label>Pickup location<select value={store} onChange={event=>{setStore(event.target.value);setDelivery({method,store:event.target.value})}}>{stores.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label> :
        <><Filter label="Delivery region" value={region} onChange={setRegion} options={regions}/><label>Demo address<input name="address" placeholder="Sample delivery address" autoComplete="street-address" required/></label></>}
        <p className="accent" role="status">{orderEstimate(method,region)} · Demo estimate</p>
        {unavailable&&<p role="status">One or more items are out of stock at this pickup location. Choose a different location or home delivery.</p>}
        {hasPreorders&&<p>Muse pre-orders are fulfilled when the demo drop opens. The estimate applies to in-stock items.</p>}
        <fieldset><legend>Payment method · Demo</legend><div className="payment-options">{payments.map(option=><label key={option}><input type="radio" name="payment" value={option} checked={option===payment} onChange={()=>setPayment(option)}/>{option}</label>)}</div></fieldset>
        <button className="button primary" disabled={unavailable}>Place demo order <ArrowRight size={18}/></button>
      </form>}
      <Summary cart={cart}/>
    </div>}
  </Frame>
}

export function Confirmation({orders}) {
  const {id}=useParams()
  const order=orders.find(item=>item.id===id)
  return <Frame kicker="✦ KAIROS DEMO" title={order?'YOU’RE ALL SET.':'ORDER UNAVAILABLE.'}>
    <div className="panel stack">{order ? <><BadgeCheck className="accent" size={40}/><h3>Demo order {id} confirmed</h3><p>{order.method==='pickup'?'Click and collect · '+stores.find(item=>item.id===order.store)?.name:'Delivery · '+order.region} · {order.estimate}</p><p>Payment selected · {order.payment} (demo)</p><p>Your confirmation is stored on this device. No payment was processed.</p><Link className="button primary" to="/account">See order history <ArrowRight size={18}/></Link></> : <Link className="button primary" to="/shop">Return to shop</Link>}</div>
  </Frame>
}

export function Care() {
  const [repair,setRepair]=useState(false), [part,setPart]=useState(false), [credit,setCredit]=useState(null)
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka'}).format(new Date())
  return <Frame kicker="✦ CARE AND CIRCULAR" title="KEEP IT GOING." description="Give your case another journey with demo repairs, parts and shell trade-in.">
    <div className="product-grid">
      <form className="panel stack" onSubmit={event=>{event.preventDefault();setRepair(new FormData(event.currentTarget))}} onChange={()=>setRepair(false)}>
        <Wrench className="accent"/><h3>Book a repair</h3><label>Studio<select name="studio">{stores.slice(0,2).map(item=><option key={item.id}>{item.name}</option>)}</select></label>
        <label>Preferred date<input name="date" type="date" min={today} required/></label><label>What needs repair?<textarea name="issue" required placeholder="Tell us about the issue"/></label>
        <button className="button primary">Book demo appointment</button>{repair&&<p className="status" role="status">Demo appointment requested at {repair.get('studio')} for {repair.get('date')}.</p>}
      </form>
      <form className="panel stack" onSubmit={event=>{event.preventDefault();setPart(new FormData(event.currentTarget))}} onChange={()=>setPart(false)}>
        <Package className="accent"/><h3>Order replacement parts</h3><label>Part<select name="part"><option>Quick Swap wheel</option><option>Corner protection</option></select></label>
        <label>Bag line<select>{products.slice(0,3).map(item=><option key={item.id}>{item.name}</option>)}</select></label><label>Quantity<input name="quantity" type="number" min="1" max="8" defaultValue="1" required/></label>
        <p className="muted">{price} · Demo parts pricing</p><button className="button primary">Place demo parts order</button>{part&&<p className="status" role="status">Demo order placed for {part.get('quantity')} × {part.get('part')}.</p>}
      </form>
      <form className="panel stack" onSubmit={event=>{event.preventDefault();setCredit(new FormData(event.currentTarget).get('condition'))}} onChange={()=>setCredit(null)}>
        <Recycle className="accent"/><h3>Trade in an old shell</h3><label>Bag size<select><option>Cabin</option><option>Medium</option><option>Large</option></select></label>
        <label>Shell condition<select name="condition"><option value="750">Light wear</option><option value="500">Heavy wear</option><option value="250">Cracked shell</option></select></label>
        <label>Collection area<input placeholder="Example: Gulshan" required/></label><button className="button primary">Estimate credit</button>
        {credit&&<p className="status" role="status">Illustrative credit · BDT {credit} toward a future purchase, subject to assessment.</p>}
      </form>
    </div>
    <p><a className="text-link" href="https://sdgs.un.org/goals/goal12" target="_blank" rel="noreferrer">Explore UN Sustainable Development Goal 12 <ArrowRight size={18}/></a></p>
  </Frame>
}

export function SmartTag() {
  const [tags,setTags]=useLocal('tags',[]), [message,setMessage]=useState('')
  return <Frame kicker="✦ KAIROS SMART TAG" title="REGISTER YOUR SMART TAG." description="Pair a sample Smart Tag serial with a bag serial. Registration is stored on this device.">
    <div className="split"><div className="product-stage smart-tag"><img src="/media/smart-tag.webp" alt="Purple Kai Smart Tag plush tracker charms"/></div>
    <form className="panel stack" onSubmit={event=>{
      event.preventDefault()
      const form=event.currentTarget
      const data=new FormData(form)
      const tag=data.get('tag').trim().toUpperCase(), bag=data.get('bag').trim().toUpperCase()
      if (!tag||!bag) return setMessage('Enter both serial numbers.')
      if (tags.some(row=>row.tag===tag||row.bag===bag)) return setMessage('This tag or bag serial is already registered on this device.')
      setTags(rows=>[...rows,{tag,bag}]);setMessage('Smart Tag paired with bag '+bag+' in this demo.');form.reset()
    }}>
      <label>Smart Tag serial<input name="tag" required maxLength={40} placeholder="Example: KAI-TAG-001"/></label><label>Bag serial<input name="bag" required maxLength={40} placeholder="Example: KAI-BAG-001"/></label>
      <button className="button primary">Register demo tag</button>{message&&<p className="status" role="status">{message}</p>}
      {tags.length>0&&<div><h3>Registered pairs</h3>{tags.map(pair=><p key={pair.tag}>{pair.tag} · {pair.bag}</p>)}</div>}
    </form></div>
  </Frame>
}

export function Account({orders}) {
  const [email,setEmail]=useLocal('account',''), [warranties,setWarranties]=useLocal('warranties',{}), [message,setMessage]=useState('')
  const registered=warranties[email]??[]
  return <Frame kicker="✦ KAIROS ACCOUNT" title="ACCOUNT AND LOYALTY." description="Demo account, order history and warranty registrations are saved on this device.">
    {!email ? <form className="panel stack narrow" onSubmit={event=>{event.preventDefault();setEmail(new FormData(event.currentTarget).get('email').trim().toLowerCase())}}><h3>Sign in to the demo</h3><label>Email<input name="email" type="email" required placeholder="traveller@example.com"/></label><button className="button primary">Demo sign in <ArrowRight size={18}/></button></form> :
    <><div className="panel account-bar"><div><strong>{email}</strong><p>{orders.length*100} demo loyalty points · 100 points per demo order on this device</p></div><button className="button outline" onClick={()=>{setEmail('');setMessage('')}}>Sign out</button></div>
    <div className="split">
      <section className="panel stack"><h3>Order history</h3>{orders.length===0?<p>No demo orders yet.</p>:orders.map(order=><Link className="order-row" key={order.id} to={'/confirmation/'+order.id}><span>{order.id} · {new Date(order.date).toLocaleDateString('en-BD',{timeZone:'Asia/Dhaka'})}</span><span>{order.items.reduce((sum,item)=>sum+item.quantity,0)} item(s) <ArrowRight size={16}/></span></Link>)}</section>
      <form className="panel stack" onSubmit={event=>{event.preventDefault();const form=event.currentTarget;const serial=new FormData(form).get('serial').trim().toUpperCase();if(!serial)return;if(registered.includes(serial))return setMessage('This serial already has a demo warranty registration.');setWarranties(value=>({...value,[email]:[...registered,serial]}));setMessage('Demo warranty registered for '+serial+'.');form.reset()}}><h3>Warranty registration</h3><label>Bag serial<input name="serial" required maxLength={40} placeholder="Example: KAI-BAG-001"/></label><button className="button primary">Register warranty</button>{message&&<p className="status" role="status">{message}</p>}{registered.length>0&&<p>Registered · {registered.join(', ')}</p>}</form>
    </div></>}
  </Frame>
}

export function Sustainability() {
  return <Frame kicker="✦ SUSTAINABILITY" title="DESIGNED TO GO FURTHER." description="KAIROS is exploring how luggage can stay useful for more journeys.">
    <div className="split"><article className="panel"><Leaf className="accent"/><h3>The ReShell story</h3><p>Our proposed recycled shell gives material a second use. Global Recycled Standard (GRS) certification is targeted and has yet to be obtained.</p></article>
    <article className="panel"><Recycle className="accent"/><h3>Shell take-back programme</h3><p>Our proposed take-back programme would collect used shells at participating locations and assess them for reuse or recycling.</p><Link className="text-link" to="/care">Estimate trade-in credit <ArrowRight size={18}/></Link></article></div>
    <div className="product-grid feature-section">{sdgs.map(([id,title,description])=><article className="panel" key={id}><div className="eyebrow">SDG {id}</div><h3>{title}</h3><p>{description}</p><a className="text-link" href={'https://sdgs.un.org/goals/goal'+id} target="_blank" rel="noreferrer">Read the UN goal <ArrowRight size={18}/></a></article>)}</div>
  </Frame>
}

export function Contact() {
  const [sent,setSent]=useState(false)
  const faqs=[
    ['Can I buy KAIROS luggage here?','This is a university brand-management demo. Prices are placeholders and all orders and payments are simulated.'],
    ['How long does delivery take?','The demo estimate is 24 to 48 hours within Dhaka and 3 to 5 working days outside Dhaka.'],
    ['Where can I collect an order?','Explore the proposed Gulshan and Bashundhara City studios and selected Apex Corners in the Store Locator.'],
    ['Can I repair my case?','The Care and Circular page includes demo repair appointments, replacement wheel and corner orders, and a trade-in estimate.'],
    ['Are the airline limits official?','The Cabin-Fit Guide uses illustrative limits. Confirm size and weight rules with your airline before travelling.'],
  ]
  return <Frame kicker="✦ KAIROS SUPPORT" title="CONTACT & FAQ." description="Questions about your case or your next trip?">
    <div className="split"><section className="panel stack"><h3>Frequently asked questions</h3>{faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>
    <form className="panel stack" onSubmit={event=>{event.preventDefault();event.currentTarget.reset();setSent(true)}} onChange={()=>setSent(false)}><h3>Contact KAIROS</h3><p>Demo contact form.</p><label>Your email<input type="email" placeholder="traveller@example.com" required/></label><label>Message<textarea required placeholder="How can we help?"/></label><button className="button primary">Submit demo message</button>{sent&&<p className="status" role="status">Message submission simulated. No message was sent.</p>}</form></div>
  </Frame>
}
