import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BadgeCheck, ChevronLeft, Fingerprint, House, MapPin, Menu, Package, Plane, Recycle, ShoppingBag, Sparkles, UserRound, Wrench, X, Zap } from 'lucide-react'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import './style.css'
import { Filter, Frame, useLocal } from './shared'
import { accessories, airlines, features, hasDemoStock, imageFor, lines, products, sizes, stores } from './data'
import { Account, Care, Checkout, Confirmation, Contact, SmartTag, Sustainability } from './services'

const nav = [['Home','/',House],['Shop','/shop',ShoppingBag],['Stores','/stores',MapPin],['Care','/care',Wrench],['Account','/account',UserRound]]
const Logo = () => <img className="logo" src="/media/logo.png" alt="KAIROS" />
const Arrow = () => <ArrowRight size={18} aria-hidden="true" />
const formatSize = dimensions => dimensions.join(' × ') + ' cm'

function Header({ count }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])
  return <>
    <div className="announcement"><span>✦</span> A BRAND CONCEPT BY APEX FOOTWEAR BANGLADESH <span>✦</span></div>
    <header className="topbar"><div className="shell header-inner">
      <Link to="/" aria-label="KAIROS home"><Logo /></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.slice(0,4).map(([label,to]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        <NavLink to="/customizer">Customize</NavLink>
        <NavLink to="/cabin-fit">Cabin-Fit</NavLink>
      </nav>
      <div className="header-actions">
        <Link to="/account" aria-label="Account" className="desktop-account"><UserRound size={20}/></Link>
        <Link to="/cart" aria-label={'Bag, ' + count + ' items'} className="bag"><ShoppingBag size={21}/><span>{count}</span></Link>
        <button className="menu-button" type="button" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
    </div>
    {open && <nav className="mobile-menu" aria-label="More navigation">{[['Customize','/customizer'],['Cabin-Fit Guide','/cabin-fit'],['Sustainability','/sustainability'],['Smart Tag','/smart-tag'],['Contact & FAQ','/contact']].map(([label,to])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>}
    </header>
    <nav className="bottom-nav" aria-label="Mobile navigation">{nav.map(([label,to,Icon])=><NavLink key={to} to={to} end={to==='/'}><Icon size={20} aria-hidden="true"/>{label}</NavLink>)}</nav>
  </>
}

function Footer() {
  return <footer><div className="shell footer-grid">
    <div><Link to="/" aria-label="KAIROS home"><Logo/></Link><p>For the Moments That Change You.</p></div>
    <div><strong>Explore</strong><Link to="/shop">Shop</Link><Link to="/customizer">Customizer</Link><Link to="/cabin-fit">Cabin-Fit Guide</Link></div>
    <div><strong>Support</strong><Link to="/stores">Find a store</Link><Link to="/care">Care and Circular</Link><Link to="/smart-tag">Register a Smart Tag</Link></div>
    <div><strong>KAIROS</strong><Link to="/sustainability">Sustainability</Link><Link to="/contact">Contact & FAQ</Link><Link to="/account">Account and Loyalty</Link></div>
  </div><div className="shell footer-end">KAIROS · University brand-management project · Demo storefront</div></footer>
}

function ProductCard({ item, collection = false, color, size }) {
  const selection = new URLSearchParams()
  if (color) selection.set("colour", color)
  if (size) selection.set("size", size)
  return <Link className={'product-card ' + item.id} to={'/shop/' + item.id + (selection.size ? '?' + selection : '')}>
    <div className="card-image"><span className="pill">{item.preorder ? 'PRE-ORDER' : collection ? 'COLLECTION' : 'DEMO'}</span>
      <img loading="lazy" src={imageFor(item,color ? item.colors.indexOf(color) : undefined)} alt={item.name + (color ? ' in ' + color : '')}/>
    </div>
    <div className="card-body"><div><h3>{item.name}</h3><p>{collection ? item.tagline : item.price}</p></div><span className="circle"><ArrowUpRight size={18}/></span></div>
  </Link>
}

function Home() {
  const [signed, setSigned] = useState(false)
  return <>
    <section className="hero"><div className="shell hero-inner">
      <div className="hero-copy"><div className="eyebrow"><span>✦</span> DESIGNED FOR THE JOURNEY</div>
        <h1>FOR THE MOMENTS<br/>THAT <em>CHANGE YOU.</em></h1>
        <p>Premium luggage for wherever life takes you next. Designed to go further, and to stay with you longer.</p>
        <div className="button-row"><Link className="button primary" to="/shop">Explore the collection <Arrow/></Link><Link className="button outline" to="/customizer">Customize your case</Link></div>
      </div>
      <div className="hero-product"><div className="hero-orbit"/><img src="/media/odyssey-0.webp" alt="Odyssey Executive navy hard-shell suitcase"/><div className="hero-caption"><span/> ODYSSEY EXECUTIVE </div></div>
    </div></section>
    <section className="benefits" aria-label="Product highlights"><div className="shell benefit-grid">
    {[[Recycle,'ReShell materials','Designed with recycled materials'],[Wrench,'Built to be repaired','Replaceable parts that go the distance'],[Plane,'Cabin-Fit Guide','Check your bag before you fly'],[Fingerprint,'Smarter by design','More control on the move']].map(([Icon,label,sub])=><div className="benefit" key={label}><Icon aria-hidden="true" size={24}/><div><strong>{label}</strong><span>{sub}</span></div></div>)}
    </div></section>
    <section className="shell home-section"><div className="section-heading"><div><div className="eyebrow">✦ THE COLLECTIONS</div><h2>FIND YOUR NEXT CASE.</h2></div><Link className="text-link" to="/shop">View all luggage <Arrow/></Link></div>
    <div className="product-grid">{products.slice(0,3).map(item=><ProductCard item={item} collection key={item.id}/>)}</div></section>
    <section className="shell home-section why"><div className="eyebrow">✦ WHY KAIROS</div><h2>MADE FOR THE LONG HAUL.</h2><div className="product-grid">{[[Recycle,'A shell with a second story','Our ReShell concept uses recycled materials. GRS certification is a target.','/sustainability'],[Wrench,'Keep it going','Quick Swap wheels, replaceable corners and circular care help extend the life of your case.','/care'],[Zap,'Smarter journeys','Explore built-in weighing, fingerprint access and Smart Tag tracking concepts.','/smart-tag']].map(([Icon,title,body,to])=><Link className="panel why-card" to={to} key={to}><Icon/><h3>{title}</h3><p>{body}</p><Arrow/></Link>)}</div></section>
    <section className="shell home-section"><div className="kai-panel"><div><div className="eyebrow">✦ MEET KAI</div><h2>SMALL STAR.<br/>BIG ADVENTURES.</h2><p>Meet your purple travel companion, always ready with a camera and a cape.</p><Link className="button primary" to="/shop/smart-tag">Meet the Smart Tag <Arrow/></Link></div><img loading="lazy" src="/media/kai.webp" alt="Kai, a plush purple four-point star with a camera and a lime-lined cape"/></div></section>
    <section className="shell home-section split">
      <div className="panel"><MapPin className="accent"/><h3>Find KAIROS near you</h3><p>Explore proposed studios and Apex Corners, then check demo stock for Click and collect.</p><Link className="text-link" to="/stores">Find a store <Arrow/></Link></div>
      <form className="panel" onSubmit={event=>{event.preventDefault();setSigned(true)}}><Sparkles className="accent"/><h3>Keep travelling with us</h3><p>Get collection and drop updates. Demo signup.</p><div className="inline-form"><input type="email" placeholder="Your email address" aria-label="Email address" required onChange={()=>setSigned(false)}/><button className="button primary">Sign up</button></div>{signed&&<p className="status" role="status">Signup simulated. No email will be sent.</p>}</form>
    </section>
  </>
}

function Shop() {
  const [line,setLine]=useState(''), [size,setSize]=useState(''), [colour,setColour]=useState(''), [trip,setTrip]=useState('')
  const options = products.filter(item=>!line||item.short===line)
  const filtered = options.filter(item=>(!size||!accessories.some(a=>a.id===item.id))&&(!colour||item.colors.includes(colour))&&(!trip||item.trips.includes(trip)))
  return <Frame kicker="✦ THE KAIROS COLLECTION" title="FIND YOUR NEXT CASE." description="Explore luggage for every kind of journey. Product specs, stock and prices are demo placeholders.">
    <div className="filters panel">
      <Filter label="Line" value={line} onChange={value=>{setLine(value);setColour('')}} options={[...lines.map(item=>item.short),'Accessories']} any="All lines"/>
      <Filter label="Size" value={size} onChange={setSize} options={Object.keys(sizes)} any="All sizes"/>
      <Filter label="Colour" value={colour} onChange={setColour} options={[...new Set(options.flatMap(item=>item.colors))]} any="All colours"/>
      <Filter label="Trip type" value={trip} onChange={setTrip} options={['weekend','business','family','student']} any="All trips"/>
    </div>
    <p className="muted" role="status">{filtered.length} {filtered.length===1?'result':'results'}{size?' · '+size:''}</p>
    {filtered.length ? <div className="product-grid">{filtered.map(item=><ProductCard key={item.id} item={item} color={colour} size={size}/>)}</div> : <div className="panel"><p>No matching products. Try changing your filters.</p><button className="button outline" onClick={()=>{setLine('');setSize('');setColour('');setTrip('')}}>Clear filters</button></div>}
  </Frame>
}

function Swatches({ item, selected, onChange }) {
  return <fieldset className="swatch-set"><legend>Colour · {item.colors[selected]}</legend><div className="swatches">{item.colors.map((color,index)=><button key={color} type="button" aria-label={color} title={color} aria-pressed={selected===index} onClick={()=>onChange(index)} style={{'--swatch':item.tones[index]}} />)}</div></fieldset>
}

function Product({ addItem }) {
  const { id }=useParams()
  const item=products.find(product=>product.id===id)
  const location=useLocation()
  const selection = new URLSearchParams(location.search)
  return item ? <ProductDetail key={id+location.search} item={item} initialColor={selection.get('colour')} initialSize={selection.get('size')} addItem={addItem}/> : <NotFound/>
}

function ProductDetail({item,initialColor,initialSize,addItem}) {
  const [selected,setSelected]=useState(Math.max(0,initialColor ? item.colors.indexOf(initialColor) : item.image??0))
  const [size,setSize]=useState(Object.hasOwn(sizes,initialSize) ? initialSize : 'Cabin'), [view,setView]=useState('case'), [added,setAdded]=useState(false)
  const luggage=lines.some(line=>line.id===item.id)
  return <Frame kicker="✦ KAIROS SHOP" title={item.name} description={item.description}>
    <Link className="text-link back" to="/shop"><ChevronLeft size={18}/> Back to shop</Link>
    <div className="split detail">
      <div><div className={'product-stage '+item.id}><img className={view==='detail'?'closeup':''} src={view==='lineup'?'/media/'+item.id+'.webp':imageFor(item,selected)} alt={view==='lineup'?item.name+' colour lineup':item.name+' in '+item.colors[selected]+(view==='detail'?', shell detail':'')}/></div>
        <div className="button-row gallery" aria-label="Image gallery">{(luggage?['case','detail','lineup']:['case','detail']).map(option=><button type="button" className="button outline" aria-pressed={option===view} key={option} onClick={()=>setView(option)}>{option==='case'?'Full product':option==='detail'?'Close-up':'Colour lineup'}</button>)}</div>
      </div>
      <div className="panel detail-panel">
        <div className="eyebrow">{item.preorder?'NUMBERED DEMO DROP · PRE-ORDER ONLY':'DEMO PRODUCT'}</div><div className="price">{item.price}</div>
        <Swatches item={item} selected={selected} onChange={value=>{setSelected(value);setView('case');setAdded(false)}}/>
        {luggage&&<><Filter label="Size" value={size} onChange={value=>{setSize(value);setAdded(false)}} options={Object.keys(sizes)}/><p className="muted">Demo dimensions · {formatSize(sizes[size])}</p></>}
        {item.preorder && <p>Drop {String(selected+1).padStart(2,'0')} · {item.colors[selected]}</p>}
        <div className="button-row"><button className="button primary" onClick={()=>{addItem(item,selected,luggage?size:'');setAdded(true)}}>{item.preorder?'Add pre-order':'Add to bag'} <ShoppingBag size={18}/></button>{luggage&&<Link className="button outline" to={'/customizer?line='+item.id}>Customize</Link>}</div>
        {added&&<p className="status" role="status">Added to your demo bag. <Link to="/cart">View bag</Link></p>}
        {luggage&&<Link className="text-link" to="/cabin-fit">Check cabin fit <Arrow/></Link>}
      </div>
    </div>
    {luggage&&<section className="feature-section"><h2>DESIGNED INTO THE JOURNEY.</h2><p className="muted">Proposed features for the KAIROS luggage range.</p><div className="feature-grid">{features.map(([name,body])=><div className="panel" key={name}><BadgeCheck className="accent" size={20}/><h3>{name}</h3><p>{body}</p></div>)}</div></section>}
  </Frame>
}

function Customizer({addItem}) {
  const requested=new URLSearchParams(useLocation().search).get('line')
  const [line,setLine]=useState(lines.find(item=>item.id===requested)?.name??lines[0].name)
  const [selected,setSelected]=useState(0), [size,setSize]=useState('Cabin'), [finish,setFinish]=useState('Matte'), [engraving,setEngraving]=useState(''), [added,setAdded]=useState(false)
  const item=products.find(product=>product.name===line)
  return <Frame kicker="✦ KAIROS CUSTOMIZER" title="MAKE IT YOURS." description="Choose a shell colour, try a panel finish and add an engraving in the live demo preview.">
    <div className="split detail">
      <div className={'product-stage custom-stage '+item.id+' '+finish.toLowerCase()}><img src={imageFor(item,selected)} alt={item.name+' in '+item.colors[selected]}/>{engraving.trim()&&<span className="engraving">{engraving.trim()}</span>}<span className="pill preview-label" aria-live="polite">{item.colors[selected]} · {finish}</span></div>
      <form className="panel stack" onSubmit={event=>{event.preventDefault();addItem(item,selected,size,{finish,engraving:engraving.trim()});setAdded(true)}}>
        <Filter label="Collection" value={line} onChange={value=>{setLine(value);setSelected(0);setAdded(false)}} options={lines.map(item=>item.name)}/>
        <Swatches item={item} selected={selected} onChange={value=>{setSelected(value);setAdded(false)}}/>
        <Filter label="Size" value={size} onChange={value=>{setSize(value);setAdded(false)}} options={Object.keys(sizes)}/>
        <Filter label="Panel finish" value={finish} onChange={value=>{setFinish(value);setAdded(false)}} options={['Matte','Satin','Gloss']}/>
        <label>Monogram or name engraving<input value={engraving} maxLength={18} placeholder="Up to 18 characters" onChange={event=>{setEngraving(event.target.value);setAdded(false)}}/></label>
        {item.preorder&&<p className="accent">Muse Drop {String(selected+1).padStart(2,'0')} · Pre-order only</p>}
        <button className="button primary">{item.preorder?'Add demo pre-order':'Add custom case'} <Arrow/></button>
        {added&&<p className="status" role="status">Saved to your demo bag. <Link to="/cart">View bag</Link></p>}
      </form>
    </div>
  </Frame>
}

function CabinFit() {
  const [airline,setAirline]=useState(airlines[0].name), [size,setSize]=useState('Cabin')
  const limit=airlines.find(item=>item.name===airline).limit
  const fits=sizes[size].every((value,index)=>value<=limit[index])
  return <Frame kicker="✦ TRAVEL TOOLS" title="CABIN-FIT GUIDE." description="Compare sample bag dimensions with example airline limits before your next trip.">
    <div className="split"><div className="panel stack"><Filter label="Airline" value={airline} onChange={setAirline} options={airlines.map(item=>item.name)}/><Filter label="Bag size" value={size} onChange={setSize} options={Object.keys(sizes)}/><p className="muted">Airline limits vary by fare and route. Check with your airline before travel. Values here are illustrative demo data.</p></div>
    <div className="panel stack" aria-live="polite"><Plane className="accent" size={34}/><h3>{fits?'Cabin-Fit Verified · Demo':'Exceeds the sample cabin limit'}</h3><p>{airline}</p><div>Bag dimensions · {formatSize(sizes[size])}</div><div>Example airline limit · {formatSize(limit)}</div>{fits&&<BadgeCheck className="accent" aria-label="Demo fit verified"/>}</div></div>
  </Frame>
}

function StoreLocator({addItem,setDelivery}) {
  const [id,setId]=useState(products[0].id), [size,setSize]=useState('Cabin'), [selected,setSelected]=useState(0), [notice,setNotice]=useState('')
  const index=products.findIndex(item=>item.id===id)
  const item=products[index]
  const luggage=lines.some(line=>line.id===id)
  return <Frame kicker="✦ KAIROS IN BANGLADESH" title="FIND YOUR STORE." description="Proposed KAIROS Experience Studios and Apex Corners. Availability and pickup are simulated.">
    <div className="filters panel store-filter"><label>Check stock for<select value={id} onChange={event=>{setId(event.target.value);setSelected(0);setNotice('')}}>{products.map(product=><option value={product.id} key={product.id}>{product.name}</option>)}</select></label>
    {luggage&&<Filter label="Size" value={size} onChange={value=>{setSize(value);setNotice('')}} options={Object.keys(sizes)}/>}
    <Filter label="Colour" value={item.colors[selected]} onChange={value=>{setSelected(item.colors.indexOf(value));setNotice('')}} options={item.colors}/></div>
    <p className="status" role="status">{notice&&<>{notice} <Link to="/cart">View bag</Link></>}</p>
    <div className="product-grid">{stores.map(store=>{
      const inStock=hasDemoStock(store, id, luggage ? size : '', selected)
      return <article className="panel stack" key={store.id}><MapPin className="accent"/><div className="eyebrow">{store.kind}</div><h3>{store.name}</h3><p>{store.area}</p><p className={inStock?'accent':'muted'}>{item.preorder?'Pre-order only':inStock?'In stock · Demo':'Out of stock · Demo'}</p>
      <button className="button outline" disabled={!inStock} onClick={()=>{addItem(item,selected,luggage?size:'');setDelivery({method:'pickup',store:store.id});setNotice('Click and collect selected at '+store.name+'.')}}>Click and collect <Arrow/></button></article>
    })}</div>
  </Frame>
}

function NotFound(){return <Frame kicker="✦ KAIROS" title="PAGE NOT FOUND."><Link className="button primary" to="/">Back to Home <Arrow/></Link></Frame>}

function App() {
  const [cart,setCart]=useLocal('cart',[])
  const [delivery,setDelivery]=useLocal('delivery',{method:'home',store:''})
  const [orders,setOrders]=useLocal('orders',[])
  const location=useLocation()
  useEffect(()=>{window.scrollTo(0,0)},[location.pathname])
  const addItem=(item,selected,size,custom={})=>{
    const entry={productId:item.id,name:item.name,selected,colour:item.colors[selected],size,preorder:!!item.preorder,...custom}
    const key=JSON.stringify(entry)
    setCart(items=>items.some(row=>row.key===key)?items.map(row=>row.key===key?{...row,quantity:row.quantity+1}:row):[...items,{...entry,key,quantity:1}])
  }
  const updateQuantity=(key,quantity)=>setCart(items=>quantity>0?items.map(item=>item.key===key?{...item,quantity}:item):items.filter(item=>item.key!==key))
  const addOrder=order=>{setOrders(items=>[order,...items]);setCart([]);setDelivery({method:'home',store:''})}
  return <><a className="skip" href="#main">Skip to content</a><Header count={cart.reduce((total,item)=>total+item.quantity,0)}/><main id="main" tabIndex="-1"><Routes>
    <Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/shop/:id" element={<Product addItem={addItem}/>}/>
    <Route path="/customizer" element={<Customizer addItem={addItem}/>}/><Route path="/cabin-fit" element={<CabinFit/>}/>
    <Route path="/stores" element={<StoreLocator addItem={addItem} setDelivery={setDelivery}/>}/>
    <Route path="/cart" element={<Checkout mode="cart" cart={cart} updateQuantity={updateQuantity} delivery={delivery}/>}/>
    <Route path="/checkout" element={<Checkout mode="checkout" cart={cart} delivery={delivery} setDelivery={setDelivery} addOrder={addOrder}/>}/>
    <Route path="/confirmation/:id" element={<Confirmation orders={orders}/>}/>
    <Route path="/care" element={<Care/>}/><Route path="/smart-tag" element={<SmartTag/>}/><Route path="/account" element={<Account orders={orders}/>}/>
    <Route path="/sustainability" element={<Sustainability/>}/><Route path="/contact" element={<Contact/>}/><Route path="*" element={<NotFound/>}/>
  </Routes></main><Footer/></>
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>)
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{})
