import React, { useEffect, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, Text, TextInput, View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { airlines, hasDemoStock, imageFor, lines, price, products, sizes, stores } from './catalog';

const background = '#15111e';
const lime = '#c5f45b';
const tabs = ['Home', 'Shop', 'Tools', 'Bag'];
const sizesList = Object.keys(sizes);
const initial = { cart: [], orders: [], pickup: '', tags: [], account: '', warranties: {} };
const storageKey = 'kairos.storefront';
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

function Button({ label, onPress, secondary, disabled }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }}
    disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, secondary && s.outline, (pressed || disabled) && s.dim]}>
    <Text style={[s.buttonLabel, secondary && s.text]}>{label}</Text>
  </Pressable>;
}

function Options({ label, options, value, onChange }) {
  return <View style={s.group}>
    <Text style={s.label}>{label}</Text>
    <View style={s.row}>{options.map(option =>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: value === option }}
        key={option} style={[s.chip, value === option && s.selected]} onPress={() => onChange(option)}>
        <Text style={[s.text, value === option && s.accent]}>{option}</Text>
      </Pressable>)}</View>
  </View>;
}

function Heading({ title, description }) {
  return <View style={s.group}>
    <Text accessibilityRole="header" style={s.heading}>{title}</Text>
    {description && <Text style={s.muted}>{description}</Text>}
  </View>;
}

function ProductImage({ item, color, finish, engraving }) {
  return <View style={[s.stage, finish === 'Satin' && s.satin, finish === 'Gloss' && s.gloss]}>
    <Image accessibilityLabel={item.name} style={s.productImage} contentFit="contain" source={imageFor(item, color)} />
    {!!engraving && <Text style={s.engraving}>{engraving}</Text>}
  </View>;
}

function Shop({ open }) {
  const [trip, setTrip] = useState('All');
  return <>
    <Heading title="Shop KAIROS" description="Luggage and accessories for your next trip." />
    <Options label="Trip type" options={['All', 'Weekend', 'Business', 'Family', 'Student']} value={trip} onChange={setTrip} />
    {products.filter(item => trip === 'All' || item.trips.includes(trip.toLowerCase())).map(item =>
      <Pressable accessibilityRole="button" key={item.id} style={s.card} onPress={() => open('Product', { id: item.id })}>
        <ProductImage item={item} />
        <Text style={s.title}>{item.name}</Text>
        <Text style={s.muted}>{item.tagline ?? item.description}</Text>
        <Text style={s.accent}>{item.price}{item.preorder ? ' · Pre-order' : ''}</Text>
      </Pressable>)}
  </>;
}

function Product({ id, custom, open, addItem }) {
  const [itemId, setItemId] = useState(id ?? lines[0].id);
  const item = products.find(product => product.id === itemId);
  const luggage = lines.some(line => line.id === itemId);
  const [color, setColor] = useState(item.image ?? 0);
  const [size, setSize] = useState('Cabin');
  const [finish, setFinish] = useState('Matte');
  const [engraving, setEngraving] = useState('');
  const [added, setAdded] = useState(false);
  return <>
    <Heading title={custom ? 'Make it yours' : item.name} description={item.description} />
    <ProductImage item={item} color={color} finish={custom && finish} engraving={custom && engraving.trim()} />
    {custom && <Options label="Collection" options={lines.map(line => line.name)} value={item.name}
      onChange={name => { setItemId(lines.find(line => line.name === name).id); setColor(0); setAdded(false); }} />}
    <Options label="Colour" options={item.colors} value={item.colors[color]}
      onChange={name => { setColor(item.colors.indexOf(name)); setAdded(false); }} />
    {luggage && <>
      <Options label="Size" options={sizesList} value={size} onChange={value => { setSize(value); setAdded(false); }} />
      <Text style={s.muted}>{sizes[size].join(' × ')} cm</Text>
    </>}
    {custom && <>
      <Options label="Panel finish" options={['Matte', 'Satin', 'Gloss']} value={finish}
        onChange={value => { setFinish(value); setAdded(false); }} />
      <Field label="Engraving" value={engraving} maxLength={18} placeholder="Up to 18 characters"
        onChangeText={value => { setEngraving(value); setAdded(false); }} />
    </>}
    <Text style={s.accent}>{item.price}{item.preorder ? ' · Pre-order' : ''}</Text>
    <Button label={item.preorder ? 'Add demo pre-order' : 'Add to bag'} onPress={() => {
      addItem(item, color, luggage ? size : '', custom ? { finish, engraving: engraving.trim() } : {});
      setAdded(true);
    }} />
    {added && <Button label="Added · View bag" secondary onPress={() => open('Bag')} />}
    {luggage && !custom && <Button label="Customize this case" secondary onPress={() => open('Customize', { id })} />}
  </>;
}

function Field({ label, ...props }) {
  return <View style={s.group}>
    <Text style={s.label}>{label}</Text>
    <TextInput accessibilityLabel={label} placeholderTextColor="#aaa2b7" style={s.input} {...props} />
  </View>;
}

function CabinFit() {
  const [airline, setAirline] = useState(airlines[0].name);
  const [size, setSize] = useState('Cabin');
  const limit = airlines.find(item => item.name === airline).limit;
  const fits = sizes[size].every((value, index) => value <= limit[index]);
  return <>
    <Heading title="Cabin-fit guide" description="Compare bag dimensions with sample airline limits." />
    <Options label="Airline" options={airlines.map(item => item.name)} value={airline} onChange={setAirline} />
    <Options label="Bag size" options={sizesList} value={size} onChange={setSize} />
    <View accessibilityLiveRegion="polite" style={s.card}>
      <Text style={s.title}>{fits ? 'Fits the sample limit' : 'Exceeds the sample limit'}</Text>
      <Text style={s.muted}>Bag · {sizes[size].join(' × ')} cm</Text>
      <Text style={s.muted}>Example limit · {limit.join(' × ')} cm</Text>
      <Text style={s.muted}>Check your airline’s current allowance before travel.</Text>
    </View>
  </>;
}

function Stores({ addItem, open }) {
  const [name, setName] = useState(products[0].name);
  const item = products.find(product => product.name === name);
  const luggage = lines.some(line => line.id === item.id);
  const [color, setColor] = useState(0);
  const [size, setSize] = useState('Cabin');
  return <>
    <Heading title="Store locator" description="Explore proposed KAIROS locations and demo availability." />
    <Options label="Product" options={products.map(product => product.name)} value={name}
      onChange={value => { setName(value); setColor(0); }} />
    <Options label="Colour" options={item.colors} value={item.colors[color]} onChange={value => setColor(item.colors.indexOf(value))} />
    {luggage && <Options label="Size" options={sizesList} value={size} onChange={setSize} />}
    {stores.map(store => {
      const available = hasDemoStock(store, item.id, luggage ? size : '', color);
      return <View key={store.id} style={s.card}>
        <Text style={s.title}>{store.name}</Text>
        <Text style={s.muted}>{store.area}</Text>
        <Text style={s.accent}>{item.preorder ? 'Pre-order only' : available ? 'In stock · Demo' : 'Out of stock · Demo'}</Text>
        <Button label="Click and collect" disabled={!available} secondary onPress={() => {
          addItem(item, color, luggage ? size : '', {}, store.id);
          open('Bag');
        }} />
      </View>;
    })}
  </>;
}

function Bag({ cart, changeQuantity, open }) {
  return <>
    <Heading title="Your bag" description={cart.length ? 'Review your cases and accessories.' : 'Your bag is empty.'} />
    {cart.map(row => <View key={row.key} style={s.card}>
      <Text style={s.title}>{row.name}</Text>
      <Text style={s.muted}>{[row.size, row.colour, row.finish, row.engraving, row.preorder && 'Pre-order'].filter(Boolean).join(' · ')}</Text>
      <Text style={s.accent}>{products.find(item => item.id === row.productId)?.price ?? price}</Text>
      <View style={s.row}>
        <Button label="−" secondary onPress={() => changeQuantity(row.key, -1)} />
        <Text style={s.label}>{row.quantity}</Text>
        <Button label="+" secondary onPress={() => changeQuantity(row.key, 1)} />
        <Button label="Remove" secondary onPress={() => changeQuantity(row.key, -row.quantity)} />
      </View>
    </View>)}
    <Button label={cart.length ? 'Continue to demo checkout' : 'Explore the shop'}
      onPress={() => open(cart.length ? 'Checkout' : 'Shop')} />
  </>;
}

function Checkout({ cart, pickup, placeOrder }) {
  const [method, setMethod] = useState(pickup ? 'Click and collect' : 'Home delivery');
  const [storeName, setStoreName] = useState((stores.find(store => store.id === pickup) ?? stores[0]).name);
  const [region, setRegion] = useState('Dhaka');
  const [payment, setPayment] = useState('BKash');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const collect = method === 'Click and collect';
  const location = stores.find(store => store.name === storeName);
  const unavailable = collect && cart.some(row => !row.preorder && !hasDemoStock(location, row.productId, row.size, row.selected));
  const estimate = collect ? 'Pickup time simulated' : region === 'Dhaka' ? '24 to 48 hours' : '3 to 5 working days';
  const valid = !!name.trim() && validEmail(email) && (collect || !!address.trim());
  return <>
    <Heading title="Demo checkout" description="Use sample contact details. Orders and payment choices are simulated." />
    <Field label="Name" value={name} onChangeText={setName} placeholder="Demo Traveller" />
    <Field label="Email" value={email} onChangeText={setEmail} placeholder="traveller@example.com" keyboardType="email-address" autoCapitalize="none" />
    <Options label="Fulfilment" options={['Home delivery', 'Click and collect']} value={method} onChange={setMethod} />
    {collect ?
      <Options label="Pickup location" options={stores.map(store => store.name)} value={storeName} onChange={setStoreName} /> :
      <>
        <Options label="Delivery region" options={['Dhaka', 'Outside Dhaka']} value={region} onChange={setRegion} />
        <Field label="Demo address" value={address} onChangeText={setAddress} placeholder="Sample delivery address" />
      </>}
    <Options label="Demo payment method" options={['BKash', 'Nagad', 'Card', 'Cash on Delivery']} value={payment} onChange={setPayment} />
    <Text style={s.accent}>{estimate} · Demo estimate</Text>
    {unavailable && <Text style={s.muted}>Some items are unavailable at this location. Choose another store or home delivery.</Text>}
    {cart.some(row => row.preorder) && <Text style={s.muted}>Muse pre-orders are fulfilled when the demo drop opens.</Text>}
    <Text style={s.label}>Demo total · {price}</Text>
    <Button label="Place demo order" disabled={!cart.length || !valid || unavailable}
      onPress={() => placeOrder({ method, destination: collect ? storeName : region, payment, estimate })} />
  </>;
}

function SmartTag({ tags, update }) {
  const [tag, setTag] = useState('');
  const [bag, setBag] = useState('');
  const [notice, setNotice] = useState('');
  const serial = tag.trim().toUpperCase();
  const bagSerial = bag.trim().toUpperCase();
  return <>
    <Heading title="Register your Smart Tag" description="Pair sample serial numbers on this device." />
    <ProductImage item={products.find(item => item.id === 'smart-tag')} />
    <Field label="Smart Tag serial" value={tag} onChangeText={setTag} maxLength={40} />
    <Field label="Bag serial" value={bag} onChangeText={setBag} maxLength={40} />
    <Button label="Register demo tag" disabled={!serial || !bagSerial} onPress={() => {
      if (tags.some(row => row.tag === serial || row.bag === bagSerial)) {
        setNotice('This tag or bag serial is already registered.');
        return;
      }
      update({ tags: [...tags, { tag: serial, bag: bagSerial }] });
      setNotice('Demo tag registered.');
      setTag('');
      setBag('');
    }} />
    <Text accessibilityLiveRegion="polite" style={s.accent}>{notice}</Text>
    {tags.map(row => <Text key={row.tag} style={s.text}>{row.tag} · {row.bag}</Text>)}
  </>;
}

function Account({ data, update, open }) {
  const [email, setEmail] = useState('');
  const [serial, setSerial] = useState('');
  const [notice, setNotice] = useState('');
  const registered = Object.hasOwn(data.warranties, data.account) ? data.warranties[data.account] : [];
  const bag = serial.trim().toUpperCase();
  return <>
    <Heading title="Account and loyalty" description="Register demo warranties and view order history on this device." />
    {data.account ? <>
      <Text style={s.label}>{data.account} · {data.orders.length * 100} demo points</Text>
      <Button label="Order history" secondary onPress={() => open('Order history')} />
      <Field label="Bag serial" value={serial} onChangeText={setSerial} maxLength={40} />
      <Button label="Register demo warranty" disabled={!bag} onPress={() => {
        if (registered.includes(bag)) {
          setNotice('This bag already has a demo warranty.');
          return;
        }
        update({ warranties: { ...data.warranties, [data.account]: [...registered, bag] } });
        setNotice('Demo warranty registered.');
        setSerial('');
      }} />
      {!!notice && <Text accessibilityLiveRegion="polite" style={s.accent}>{notice}</Text>}
      {registered.map(item => <Text key={item} style={s.muted}>{item}</Text>)}
      <Button label="Sign out" secondary onPress={() => {
        update({ account: '' });
        setNotice('');
        setSerial('');
        setEmail('');
      }} />
    </> : <>
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <Button label="Demo sign in" disabled={!validEmail(email)} onPress={() => update({ account: email.trim().toLowerCase() })} />
    </>}
  </>;
}

function Care() {
  const services = ['Repair', 'Replacement parts', 'Shell trade-in'];
  const conditions = ['Light wear', 'Heavy wear', 'Cracked shell'];
  const parts = ['Quick Swap wheel', 'Corner protection'];
  const [service, setService] = useState(services[0]);
  const [studio, setStudio] = useState(stores[0].name);
  const [collection, setCollection] = useState(lines[0].name);
  const [size, setSize] = useState('Cabin');
  const [date, setDate] = useState('');
  const [issue, setIssue] = useState('');
  const [part, setPart] = useState(parts[0]);
  const [quantity, setQuantity] = useState('1');
  const [condition, setCondition] = useState(conditions[0]);
  const [area, setArea] = useState('');
  const [notice, setNotice] = useState('');
  const day = new Date(date + 'T00:00:00Z');
  const validDate = !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === date;
  const today = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return <>
    <Heading title="Care and circular" description="Explore demo repairs, parts and shell trade-in." />
    <Options label="Service" options={services} value={service} onChange={value => { setService(value); setNotice(''); }} />
    {service === 'Repair' && <>
      <Options label="Studio" options={stores.slice(0, 2).map(item => item.name)} value={studio} onChange={setStudio} />
      <Field label="Preferred date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" maxLength={10} />
      <Field label="What needs repair?" value={issue} onChangeText={setIssue} multiline />
      <Button label="Book demo appointment" disabled={!validDate || date < today || !issue.trim()}
        onPress={() => setNotice('Demo appointment requested at ' + studio + ' for ' + date + '.')} />
    </>}
    {service === 'Replacement parts' && <>
      <Options label="Part" options={parts} value={part} onChange={setPart} />
      <Options label="Collection" options={lines.map(item => item.name)} value={collection} onChange={setCollection} />
      <Field label="Quantity" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" maxLength={1} />
      <Text style={s.muted}>{price} · Demo parts pricing</Text>
      <Button label="Place demo parts order" disabled={!/^[1-8]$/.test(quantity)}
        onPress={() => setNotice('Demo order placed for ' + quantity + ' × ' + part + ' for ' + collection + '.')} />
    </>}
    {service === 'Shell trade-in' && <>
      <Options label="Size" options={sizesList} value={size} onChange={setSize} />
      <Options label="Shell condition" options={conditions} value={condition} onChange={setCondition} />
      <Field label="Collection area" value={area} onChangeText={setArea} placeholder="Gulshan" />
      <Button label="Estimate credit" disabled={!area.trim()}
        onPress={() => setNotice('Illustrative credit · BDT ' + [750, 500, 250][conditions.indexOf(condition)] + ', subject to assessment.')} />
    </>}
    {!!notice && <Text accessibilityLiveRegion="polite" style={s.accent}>{notice}</Text>}
  </>;
}

function Contact() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  return <>
    <Heading title="Contact and FAQ" />
    <View style={s.card}>
      <Text style={s.title}>Can I buy KAIROS luggage here?</Text>
      <Text style={s.muted}>This is a university brand-management demo with placeholder prices and simulated orders.</Text>
      <Text style={s.title}>How long does delivery take?</Text>
      <Text style={s.muted}>The demo estimate is 24 to 48 hours within Dhaka and 3 to 5 working days outside Dhaka.</Text>
      <Text style={s.title}>Are the airline limits official?</Text>
      <Text style={s.muted}>The guide uses sample limits. Confirm allowance with your airline before travelling.</Text>
    </View>
    <Field label="Your email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
    <Field label="Message" value={message} onChangeText={setMessage} multiline />
    <Button label="Submit demo message" disabled={!validEmail(email) || !message.trim()} onPress={() => {
      setEmail('');
      setMessage('');
      setSubmitted(true);
    }} />
    {submitted && <Text accessibilityLiveRegion="polite" style={s.accent}>Message submission simulated.</Text>}
  </>;
}

const toolLinks = ['Customize', 'Cabin fit', 'Stores', 'Care', 'Smart Tag', 'Account', 'Sustainability', 'Contact'];

function Storefront() {
  const [stack, setStack] = useState([{ name: 'Home' }]);
  const [data, setData] = useState(initial);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const route = stack[stack.length - 1];
  const activeTab = [...stack].reverse().find(item => tabs.includes(item.name))?.name ?? 'Home';
  const count = data.cart.reduce((total, item) => total + item.quantity, 0);
  const back = () => setStack(previous => previous.length > 1 ? previous.slice(0, -1) : previous);
  const open = (name, params) => setStack(previous => tabs.includes(name)
    ? [{ name: 'Home' }, ...(name === 'Home' ? [] : [{ name }])]
    : [...previous, { name, ...params }]);

  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then(value => { if (value) setData({ ...initial, ...JSON.parse(value) }); })
      .catch(() => setStorageError(true))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready && !storageError) {
      AsyncStorage.setItem(storageKey, JSON.stringify(data)).catch(() => setStorageError(true));
    }
  }, [data, ready, storageError]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length === 1) return false;
      back();
      return true;
    });
    return () => subscription.remove();
  }, [stack.length]);

  function addItem(item, selected, size, customization, pickup) {
    const entry = { productId: item.id, name: item.name, selected, colour: item.colors[selected], size, preorder: !!item.preorder, ...customization };
    const key = JSON.stringify(entry);
    setData(previous => ({
      ...previous,
      pickup: pickup ?? previous.pickup,
      cart: previous.cart.some(row => row.key === key)
        ? previous.cart.map(row => row.key === key ? { ...row, quantity: row.quantity + 1 } : row)
        : [...previous.cart, { ...entry, key, quantity: 1 }],
    }));
  }

  function changeQuantity(key, delta) {
    setData(previous => ({ ...previous, cart: previous.cart
      .map(row => row.key === key ? { ...row, quantity: row.quantity + delta } : row)
      .filter(row => row.quantity > 0) }));
  }

  function placeOrder(details) {
    const id = Date.now().toString(36).toUpperCase();
    setData(previous => previous.cart.length ? {
      ...previous, cart: [], pickup: '',
      orders: [{ id, items: previous.cart, ...details }, ...previous.orders],
    } : previous);
    setStack([{ name: 'Home' }, { name: 'Bag' }, { name: 'Confirmation', id }]);
  }

  const update = patch => setData(previous => ({ ...previous, ...patch }));

  function screen() {
    switch (route.name) {
      case 'Home': return <>
        <View style={s.hero}>
          <Image source={require('./assets/terminal.webp')} style={s.heroImage} contentFit="cover" />
          <View style={s.heroBody}>
            <Text style={s.accent}>KAIROS LUGGAGE</Text>
            <Text accessibilityRole="header" style={s.heroTitle}>For the moments that change you.</Text>
            <Button label="Explore the shop" onPress={() => open('Shop')} />
          </View>
        </View>
        <Heading title="The collections" />
        {lines.map(item => <Pressable accessibilityRole="button" key={item.id} style={s.card}
          onPress={() => open('Product', { id: item.id })}>
          <ProductImage item={item} />
          <Text style={s.title}>{item.name}</Text>
          <Text style={s.muted}>{item.tagline}</Text>
        </Pressable>)}
      </>;
      case 'Shop': return <Shop open={open} />;
      case 'Product':
      case 'Customize': return <Product id={route.id} custom={route.name === 'Customize'} addItem={addItem} open={open} />;
      case 'Tools': return <>
        <Heading title="Travel tools" />
        {toolLinks.map(name => <Button key={name} label={name} secondary onPress={() => open(name)} />)}
      </>;
      case 'Cabin fit': return <CabinFit />;
      case 'Stores': return <Stores addItem={addItem} open={open} />;
      case 'Care': return <Care />;
      case 'Smart Tag': return <SmartTag tags={data.tags} update={update} />;
      case 'Account': return <Account data={data} update={update} open={open} />;
      case 'Sustainability': return <>
        <Heading title="Designed to go further" description="KAIROS is exploring how luggage can stay useful for more journeys." />
        <View style={s.card}>
          <Text style={s.title}>The ReShell story</Text>
          <Text style={s.muted}>A proposed recycled shell gives material a second use. Global Recycled Standard certification is a project goal.</Text>
          <Text style={s.title}>Shell take-back programme</Text>
          <Text style={s.muted}>The proposed programme would collect used shells and assess them for reuse or recycling.</Text>
          <Button label="Estimate trade-in credit" secondary onPress={() => open('Care')} />
        </View>
      </>;
      case 'Contact': return <Contact />;
      case 'Bag': return <Bag cart={data.cart} changeQuantity={changeQuantity} open={open} />;
      case 'Checkout': return <Checkout cart={data.cart} pickup={data.pickup} placeOrder={placeOrder} />;
      case 'Confirmation': {
        const order = data.orders.find(item => item.id === route.id);
        return <>
          <Heading title={order ? 'Demo order confirmed' : 'Order unavailable'} description={order?.id} />
          {order && <Text style={s.muted}>{order.destination} · {order.estimate}</Text>}
          <Button label="Order history" onPress={() => open('Order history')} />
        </>;
      }
      case 'Order history': return <>
        <Heading title="Order history" description={data.orders.length ? 'Demo orders saved on this device.' : 'Your demo orders will appear here.'} />
        {data.orders.map(order => <View key={order.id} style={s.card}>
          <Text style={s.title}>{order.id}</Text>
          {order.items.map(item => <Text key={item.key} style={s.text}>{item.name} × {item.quantity}</Text>)}
          <Text style={s.muted}>{order.method} · {order.destination}</Text>
          <Text style={s.muted}>{order.payment} · Demo</Text>
        </View>)}
      </>;
    }
  }

  return <SafeAreaView style={s.app}>
    <StatusBar barStyle="light-content" />
    <View style={s.header}>
      {stack.length > 1 && <Pressable accessibilityRole="button" accessibilityLabel="Go back" style={s.headerControl} onPress={back}>
        <Text style={s.title}>‹</Text>
      </Pressable>}
      <Image accessibilityLabel="KAIROS" source={require('./assets/logo.png')} style={s.brand} contentFit="contain" tintColor="#f4f1fa" />
    </View>
    {storageError && <Text style={s.notice}>Device storage is unavailable. Changes may be lost when the app closes.</Text>}
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView key={route.name + (route.id ?? '')} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        {ready ? screen() : <Text style={s.muted}>Loading KAIROS…</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
    <View style={s.nav}>{tabs.map(tab =>
      <Pressable key={tab} accessibilityRole="tab" accessibilityState={{ selected: activeTab === tab }}
        style={s.navButton} onPress={() => open(tab)}>
        <Text style={[s.label, activeTab === tab && s.accent]}>{tab}{tab === 'Bag' && count ? ' · ' + count : ''}</Text>
      </Pressable>)}</View>
  </SafeAreaView>;
}

export default function App() {
  return <SafeAreaProvider><Storefront /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: background },
  flex: { flex: 1 },
  header: { minHeight: 56, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: '#393244' },
  headerControl: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  brand: { width: 108, height: 30 },
  content: { padding: 18, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  hero: { minHeight: 345, borderRadius: 18, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#34204e' },
  heroImage: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.52 },
  heroBody: { padding: 22, gap: 16, backgroundColor: '#15111eb3' },
  heroTitle: { color: '#fff', fontWeight: '900', fontSize: 42, lineHeight: 44 },
  heading: { color: '#f4f1fa', fontWeight: '900', fontSize: 34 },
  title: { color: '#f4f1fa', fontWeight: '800', fontSize: 20 },
  text: { color: '#f4f1fa', fontSize: 15 },
  muted: { color: '#c6bfd2', fontSize: 15, lineHeight: 22 },
  accent: { color: lime, fontWeight: '700' },
  label: { color: '#f4f1fa', fontWeight: '700', fontSize: 14 },
  notice: { color: lime, paddingHorizontal: 18, paddingVertical: 8 },
  card: { backgroundColor: '#231c30', borderColor: '#393244', borderWidth: 1, borderRadius: 16, padding: 14, gap: 9 },
  stage: { backgroundColor: '#35234d', borderRadius: 12, overflow: 'hidden' },
  satin: { backgroundColor: '#473063' },
  gloss: { backgroundColor: '#674993' },
  productImage: { width: '100%', height: 220 },
  engraving: { position: 'absolute', bottom: 12, alignSelf: 'center', color: '#fff', backgroundColor: '#15111e', padding: 6, borderRadius: 6 },
  group: { gap: 7 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  chip: { minHeight: 44, justifyContent: 'center', borderRadius: 20, borderWidth: 1, borderColor: '#514762', paddingHorizontal: 13 },
  selected: { borderColor: lime, backgroundColor: '#2f3826' },
  button: { backgroundColor: lime, borderRadius: 10, borderWidth: 1, borderColor: lime, minHeight: 46, paddingHorizontal: 15, paddingVertical: 10, justifyContent: 'center', alignItems: 'center' },
  buttonLabel: { color: background, fontWeight: '800', fontSize: 15 },
  outline: { backgroundColor: '#241d30', borderColor: '#514762' },
  dim: { opacity: 0.55 },
  input: { borderColor: '#514762', borderWidth: 1, borderRadius: 10, color: '#f4f1fa', fontSize: 16, padding: 12, backgroundColor: '#231c30' },
  nav: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#393244', backgroundColor: '#1b1526' },
  navButton: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
});
