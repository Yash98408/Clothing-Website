import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Search,Heart,ShoppingBag,X,Menu,Plus,Minus,ChevronRight,ChevronLeft} from 'lucide-react'
import {Campaign,Atelier,Runway,useMotion} from './Film'
import products from './products.json'
import './style.css'

const get=handle=>products.find(p=>p.handle===handle)
const money=value=>'₹'+value.toLocaleString('en-IN')
const categories=['All','Dresses','Co-ords','Jumpsuits','Tops','Bottoms']
const featured=['carmine-gown','solene-dress','verda-corset-dress','ira-halter-dress'].map(get)
function useSaved(key){
  const [value,set]=useState(()=>{
    try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}
  })
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}},[key,value])
  return [value,set]
}

function Product({item,heart,add}){
  const [photo,setPhoto]=useState(0)
  const [variant,setVariant]=useState(null)
  const [error,setError]=useState(false)
  const pictures=item.images
  return <div className="product">
    <div className="photos">
      <img key={photo} src={pictures[photo]} alt={item.name+' view '+(photo+1)}/>
      <button aria-label="Previous image" onClick={()=>setPhoto((photo+pictures.length-1)%pictures.length)}><ChevronLeft/></button>
      <button aria-label="Next image" onClick={()=>setPhoto((photo+1)%pictures.length)}><ChevronRight/></button>
    </div>
    <div className="description">
      <div className="row"><h2>{item.name}</h2>{heart(item)}</div>
      <p>{money((variant||item.variants[0]).price)}</p>
      <p className="label">Select size</p>
      <div className="sizes">{item.variants.map(v=><button disabled={!v.available} key={v.id} aria-pressed={variant===v} onClick={()=>{setVariant(v);setError(false)}}>{v.size}</button>)}</div>
      {error&&<p role="alert">Choose a size to add this piece.</p>}
      <button className="primary" onClick={()=>variant?add(item,variant):setError(true)}>Add to bag</button>
      {!!item.details.length&&<details open><summary>Details</summary><ul>{item.details.map((text,i)=><li key={i}>{text}</li>)}</ul></details>}
      <a className="under" href={'https://gaabho.com/products/'+item.handle}>View on Gaabho</a>
    </div>
  </div>
}

function App(){
  useMotion()
  const [saved,setSaved]=useSaved('gaabho.favourites')
  const [bag,setBag]=useSaved('gaabho.bag')
  const [panel,setPanel]=useState('')
  const [selected,select]=useState(null)
  const [category,setCategory]=useState('All')
  const [query,setQuery]=useState('')
  const [dark,setDark]=useState(false)
  const dialog=useRef(null)
  const list=useRef(null)
  const [previous,remember]=useState('')
  const count=bag.reduce((sum,row)=>sum+row.qty,0)
  useEffect(()=>{
    const opening = document.getElementById('home')
    function update(){setDark(scrollY > opening.offsetHeight * .82)}
    update()
    window.addEventListener('scroll',update)
    window.addEventListener('resize',update)
    return ()=>{
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',update)
    }
  },[])
  useEffect(()=>{
    if(panel){
      dialog.current.showModal()
      dialog.current.scrollTop=0
      document.documentElement.style.overflow='hidden'
      if(panel==='search')dialog.current.querySelector('input')?.focus()
    }else{
      dialog.current.close()
      document.documentElement.style.overflow=''
    }
  },[panel])
  function navigate(id){
    setPanel('')
    requestAnimationFrame(()=>document.getElementById(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}))
  }
  function shop(filter='All'){setQuery('');setCategory(filter);setPanel('shop')}
  function choose(item){
    remember(['search','saved','shop'].includes(panel)?panel:'')
    select(item);setPanel('product')
  }
  function adjust(id,by){
    setBag(rows=>rows.map(row=>row.id===id?{...row,qty:row.qty+by}:row).filter(row=>row.qty>0))
  }
  function add(item,v){
    if(bag.some(row=>row.id===v.id))adjust(v.id,1)
    else setBag(rows=>[...rows,{...v,handle:item.handle,qty:1}])
    setPanel('bag')
  }
  function heart(item){
    const active=saved.includes(item.handle)
    return <button className="heart" aria-pressed={active} aria-label={(active?'Unsave ':'Save ')+item.name} onClick={()=>setSaved(active?saved.filter(id=>id!==item.handle):[...saved,item.handle])}><Heart fill={active?'currentColor':'none'} size={20}/></button>
  }
  function card(item){
    return <article className="card" key={item.handle}>
      <button className="item" onClick={()=>choose(item)}>
        <div className="card-images">{item.images.slice(0,2).map((image,i)=><img loading="lazy" key={image} src={image} alt={i?'':item.name}/>)}</div>
        <span>{item.name}</span><small>{money(item.variants[0].price)}</small>
      </button>{heart(item)}
    </article>
  }
  const shown=products.filter(item=>{
    if(panel==='saved')return saved.includes(item.handle)
    if(panel==='search')return (item.name+' '+item.category).toLowerCase().includes(query.trim().toLowerCase())
    return category==='All'||item.category===category
  })
  const browse=['shop','search','saved'].includes(panel)
  return <>
    <header className={dark?'solid':''}>
      <nav><button className="mobile" aria-label="Menu" onClick={()=>setPanel('menu')}><Menu/></button>
        <button onClick={()=>shop()}>Shop</button><button onClick={()=>navigate('atelier')}>Atelier</button><button onClick={()=>navigate('lookbook')}>Lookbook</button>
      </nav>
      <div className="logo-slot">
        <button className="logo" aria-label="Gaabho home" onClick={()=>navigate('home')}>
          <img src="media/logo.svg" alt="Gaabho"/>
        </button>
      </div>
      <div className="tools"><button aria-label="Search" onClick={()=>{setQuery('');setPanel('search')}}><Search/></button>
        <button aria-label="Wishlist" onClick={()=>setPanel('saved')}><Heart fill={saved.length?'currentColor':'none'}/></button>
        <button aria-label={'Bag, '+count+' items'} onClick={()=>setPanel('bag')}><ShoppingBag/>{count>0&&<span>{count}</span>}</button></div>
    </header>
    <main>
      <Campaign open={setPanel} shop={()=>shop()} covered={!!panel}/>
      <section className="edit" id="collection">
        <div className="row reveal"><h2>The <em>dress edit</em></h2><button className="under" onClick={()=>shop('Dresses')}>All dresses</button></div>
        <div className="grid reveal">{featured.map(card)}</div>
      </section>
      <Atelier choose={choose} get={get} covered={!!panel}/>
      <section className="macro"><img src="media/08997.webp" alt="Fiora printed sleeve and a basket of oranges"/><div className="reveal"><h2>Fiora</h2><button className="cream" onClick={()=>choose(get('flora-dress'))}>Discover the dress</button></div></section>
      <Runway get={get} choose={choose} shop={()=>shop()}/>
    </main>
    <footer><video src="media/thread.webm" muted playsInline preload="metadata" aria-label="Gaabho embroidered wordmark" ref={el=>{
      if(!el)return
      const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){el.play().catch(()=>{});observer.disconnect()}})
      observer.observe(el);return ()=>observer.disconnect()
    }}/>
      <div><button onClick={()=>shop()}>Shop all</button><a href="https://gaabho.com/pages/about-us">About Gaabho</a><a href="https://gaabho.com/pages/contact">Contact</a><button onClick={()=>navigate('home')}>Back to top</button></div>
    </footer>
    <dialog ref={dialog} data-lenis-prevent="" className={panel} onCancel={e=>{e.preventDefault();setPanel('')}} aria-label={panel||'Store'} onClick={e=>{if(e.target===dialog.current&&e.clientX<dialog.current.getBoundingClientRect().left)setPanel('')}}>
      <div className="bar">
        {panel==='product'&&previous?<button className="back" onClick={()=>setPanel(previous)}><ChevronLeft/>Back</button>:<h2>{{shop:'Collection',search:'Search',saved:'Wishlist',bag:'Shopping bag',menu:'Gaabho',film:'Gaabho Campaign'}[panel]}</h2>}
        <button aria-label="Close" onClick={()=>setPanel('')}><X/></button>
      </div>
      {panel==='menu'&&<div className="links"><button onClick={()=>shop()}>Shop collection</button><button onClick={()=>navigate('atelier')}>Atelier</button><button onClick={()=>navigate('lookbook')}>Lookbook</button><button onClick={()=>setPanel('saved')}>Wishlist</button></div>}
      {panel==='film'&&<video autoPlay playsInline controls src="media/campaign.mp4"/>}
      {browse&&<div className="browse" ref={list}>
        {panel==='search'&&<input type="search" aria-label="Find a piece" placeholder="Search by name or category" value={query} onChange={e=>setQuery(e.target.value)}/>}
        {panel==='shop'&&<div className="filters">{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
        <div className="grid">{shown.map(card)}</div>
        {!shown.length&&<div className="empty"><p>{panel==='saved'?'Your wishlist is empty.':'No pieces found.'}</p><button className="under" onClick={()=>shop()}>Explore all pieces</button></div>}
      </div>}
      {panel==='product'&&<Product key={selected.handle} item={selected} heart={heart} add={add}/>}
      {panel==='bag'&&<div className="contents">
        {!bag.length?<div className="empty"><p>Your bag is empty.</p><button className="under" onClick={()=>shop()}>Explore the collection</button></div>:<>
          {bag.map(row=><div className="line" key={row.id}>
            <img src={get(row.handle).images[0]} alt=""/>
            <div><p>{get(row.handle).name}</p><small>Size {row.size}</small>
              <div className="quantity"><button aria-label="Decrease quantity" onClick={()=>adjust(row.id,-1)}><Minus size={15}/></button>{row.qty}<button aria-label="Increase quantity" onClick={()=>adjust(row.id,1)}><Plus size={15}/></button></div>
            </div><div>{money(row.qty*row.price)}<button className="under" onClick={()=>adjust(row.id,-row.qty)}>Remove</button></div>
          </div>)}
          <div className="row"><span>Subtotal</span>{money(bag.reduce((sum,row)=>sum+row.qty*row.price,0))}</div>
          <a className="primary" href={'https://gaabho.com/cart/'+bag.map(row=>row.id+':'+row.qty).join(',')}>Continue to Gaabho checkout</a>
          <button className="under" onClick={()=>shop()}>Continue shopping</button>
        </>}
      </div>}
    </dialog>
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
