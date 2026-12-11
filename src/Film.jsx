import React, {useRef, useEffect, useLayoutEffect, useState} from 'react'
import {Play, Pause, Volume2, VolumeX, ChevronLeft, ChevronRight} from 'lucide-react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import * as THREE from 'three'

gsap.registerPlugin(ScrollTrigger)
const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches
// Inline gallery textures so WebGL can load them from the Desktop launcher.
const textures = import.meta.glob('./textures/*.webp', {eager:true,query:'?inline',import:'default'})
const gallery = [
  ['09082','flora-dress'], ['09425','carmine-gown'], ['09862','oceane-slip-dress'],
  ['00309','ira-halter-dress'], ['01432','petalia-jumpsuit'], ['00738','verda-corset-dress'],
  ['00413','gaia-co-ord-set'], ['01046','untitled-nov-1-17-06']
]

// Only the header button moves. Both measuring boxes stay in their normal layout.
function useWordmark() {
  useLayoutEffect(() => {
    const hero = document.querySelector('.opening')
    const origin = hero.querySelector('h1')
    const slot = document.querySelector('.logo-slot')
    const logo = slot.querySelector('.logo')
    const ease = gsap.parseEase('power1.out')
    let dx, dy, ratio, distance

    function positionLogo() {
      const progress = Math.min(1, Math.max(0, window.scrollY / distance))
      const remaining = motionOK ? 1 - ease(progress) : Number(progress < 0.5)
      const scale = 1 + (ratio - 1) * remaining
      logo.style.transform = remaining
        ? `translate3d(${dx * remaining}px, ${dy * remaining}px, 0) scale(${scale})`
        : 'none'
      logo.style.opacity = 1 - 0.23 * remaining
    }

    function measure() {
      const start = origin.getBoundingClientRect()
      const end = slot.getBoundingClientRect()
      dx = start.left + start.width / 2 - end.left - end.width / 2
      dy = start.top + window.scrollY + start.height / 2 - end.top - end.height / 2
      ratio = start.width / end.width
      distance = hero.offsetHeight * 0.64
      positionLogo()
    }

    measure()
    const observer = new ResizeObserver(measure)
    for (const element of [hero, origin.parentElement, slot]) observer.observe(element)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', positionLogo, {passive:true})
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', positionLogo)
    }
  }, [])
}

export function useMotion() {
  useWordmark()
  useEffect(() => {
    if (!motionOK) return
    const scroll = new Lenis({duration:1.15, prevent:node=>node.tagName==='DIALOG'})
    const frame = time=>scroll.raf(time*1000)
    gsap.ticker.add(frame)
    scroll.on('scroll',ScrollTrigger.update)
    const context=gsap.context(()=>{
      const hero = gsap.timeline({scrollTrigger:{trigger:'.opening',start:'top top',end:'bottom top',scrub:true}})
      hero.to('.opening .cinema',{yPercent:24,scale:1.16,ease:'none'},0)
        .to('.heading .label',{y:()=>-innerHeight*.18,opacity:0,duration:.08,ease:'none'},0)
        .to('.heading .actions',{opacity:0,duration:.12,ease:'none'},0)
      gsap.from('.heading .actions > *',{y:20,autoAlpha:0,duration:.8,stagger:.1,ease:'power3.out'})
      gsap.utils.toArray('.reveal').forEach(element=>{
        gsap.from(element,{y:55,autoAlpha:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:element,start:'top 95%',once:true}})
      })
      gsap.fromTo('.macro img',{scale:1.18,yPercent:-7},{scale:1.04,yPercent:1,ease:'none',scrollTrigger:{trigger:'.macro',start:'top bottom',end:'bottom top',scrub:true}})
    })
    return ()=>{context.revert();gsap.ticker.remove(frame);scroll.destroy()}
  },[])
}

export function Campaign({open,shop,covered}){
  const film=useRef(null)
  const [paused,setPaused]=useState(!motionOK)
  const [muted,setMuted]=useState(true)
  const [seen,setSeen]=useState(true)
  const line=useRef(null)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setSeen(entry.isIntersecting))
    observer.observe(film.current)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    if(covered||paused||!seen)film.current.pause()
    else film.current.play().catch(error=>{if(error.name!=='AbortError')setPaused(true)})
  },[covered,paused,seen])
  return <section className="opening" id="home">
    <video ref={film} className="cinema" poster="media/poster.webp" src="media/campaign.mp4" loop playsInline muted={muted}
      onTimeUpdate={event=>{const video=event.currentTarget;line.current.style.transform='scaleX('+(video.currentTime/video.duration||0)+')'}}/>
    <div className="shade"/>
    <div className="heading">
      <p className="label">The new collection</p>
      <h1 aria-label="Gaabho" />
      <div className="actions">
        <button className="cream" onClick={shop}>Shop collection</button>
        <button className="film-link" onClick={()=>open('film')}><Play size={14} fill="currentColor"/>Watch film</button>
      </div>
    </div>
    <div className="player">
      <button aria-label={paused?'Play background':'Pause background'} onClick={()=>setPaused(!paused)}>{paused?<Play size={17}/>:<Pause size={17}/>}</button>
      <div className="meter"><i ref={line}/></div>
      <button aria-label={muted?'Unmute':'Mute'} onClick={()=>setMuted(!muted)}>{muted?<VolumeX size={19}/>:<Volume2 size={19}/>}</button>
    </div>
  </section>
}

const chapters=[
  [0,'carmine-gown','09425'],[12,'petalia-jumpsuit','01432'],
  [26,'solene-dress','00136'],[36,'gaia-co-ord-set','00413']
]
export function Atelier({get,choose,covered}){
  const film=useRef(null)
  const [index,setIndex]=useState(0)
  const [visible,setVisible]=useState(false)
  const [paused,setPaused]=useState(!motionOK)
  const current=get(chapters[index][1])
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.22})
    observer.observe(film.current)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    if(!visible||covered||paused)film.current.pause()
    else film.current.play().catch(error=>{if(error.name!=='AbortError')setPaused(true)})
  },[visible,covered,paused])
  return <section className="atelier" id="atelier">
    <div className="detail-film">
      <video ref={film} playsInline muted loop preload="metadata" src="media/atelier.mp4"
        onTimeUpdate={e=>setIndex(chapters.findLastIndex(([start])=>start<=e.currentTarget.currentTime))}/>
      <button className="film-switch" aria-label={paused?'Play details':'Pause details'} onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</button>
    </div>
    <div className="detail-copy">
      <p className="label">Inside the atelier</p>
      <button className="portrait" onClick={()=>choose(current)}><img key={index} src={'media/'+chapters[index][2]+'.webp'} alt={current.name}/></button>
      <h2 key={current.handle}>{current.name}</h2>
      <button className="under" onClick={()=>choose(current)}>Shop this look</button>
      <div className="segments">{chapters.map(([start,id],i)=><button key={id} aria-label={get(id).name} aria-pressed={index===i} onClick={()=>{film.current.currentTime=start+.05;setIndex(i)}}/>)}</div>
    </div>
  </section>
}

export function Runway({choose,get,shop}){
  const mount=useRef(null)
  const [index,setIndex]=useState(0)
  const [fallback,setFallback]=useState(false)
  const target=useRef(0)
  const start=useRef(null)
  const length=gallery.length
  useEffect(()=>{
    const el=mount.current
    let renderer
    try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})}
    catch {setFallback(true);return}
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
    el.appendChild(renderer.domElement)
    const scene=new THREE.Scene()
    const cam=new THREE.PerspectiveCamera(32,1,.1,40)
    cam.position.z=10
    const loader=new THREE.TextureLoader()
    const geometry=new THREE.PlaneGeometry(2.05,3.07)
    let changed=true,position=0
    const panels=gallery.map(([pic])=>{
      const texture=loader.load(textures['./textures/'+pic+'.webp'],()=>{changed=true})
      texture.colorSpace=THREE.SRGBColorSpace
      const panel=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:texture}))
      scene.add(panel)
      return panel
    })
    const resize=new ResizeObserver(()=>{
      renderer.setSize(el.clientWidth,el.clientHeight)
      cam.aspect=el.clientWidth/el.clientHeight
      cam.updateProjectionMatrix()
      changed=true
    })
    resize.observe(el)
    function draw(){
      if(!changed && Math.abs(position-target.current)<.0005)return
      position=motionOK?position+(target.current-position)*.11:target.current
      setIndex((Math.round(position)%length+length)%length)
      panels.forEach((panel,i)=>{
        const angle=(i-position)*Math.PI*2/length
        const z=Math.cos(angle)
        panel.position.set(4.25*Math.sin(angle),-.1*(1-z),3.85*z)
        panel.rotation.y=Math.sin(angle)*.53
        panel.material.color.setScalar(.49+.51*Math.max(0,z))
      })
      renderer.render(scene,cam)
      changed=false
    }
    gsap.ticker.add(draw)
    return ()=>{gsap.ticker.remove(draw);resize.disconnect();geometry.dispose();panels.forEach(p=>{p.material.map.dispose();p.material.dispose()});renderer.dispose();renderer.domElement.remove()}
  },[])
  function advance(delta){
    target.current=Math.round(target.current)+delta
    if(fallback)setIndex((target.current%length+length)%length)
  }
  const item=get(gallery[index][1])
  return <section className="runway" id="lookbook">
    <h2 className="reveal">The <em>lookbook</em></h2>
    <div className="wheel" ref={mount}
      onPointerDown={e=>{start.current={x:e.clientX,pos:target.current};e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(start.current)target.current=start.current.pos+(start.current.x-e.clientX)/155}}
      onPointerCancel={()=>{start.current=null;advance(0)}}
      onPointerUp={e=>{if(start.current&&Math.abs(e.clientX-start.current.x)<6)choose(item);start.current=null;advance(0)}}>
      {fallback&&<img src={'media/'+gallery[index][0]+'.webp'} alt={item.name}/>}
    </div>
    <div className="wheel-controls"><button aria-label="Previous look" onClick={()=>advance(-1)}><ChevronLeft/></button>
      <button onClick={()=>choose(item)} aria-live="polite">{item.name}</button>
      <button aria-label="Next look" onClick={()=>advance(1)}><ChevronRight/></button></div>
    <button className="cream" onClick={shop}>Shop all looks</button>
  </section>
}
