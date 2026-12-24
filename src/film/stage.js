import { WebGLRenderer,PerspectiveCamera,Scene,Vector2 } from 'three'
import {path} from './camera'
import {frame,interfaceAt,length,target} from './director'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import '../styles/film.css'
import { $,all } from '../ui'
import { build } from './scenes/film'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
export async function start(canvas,context,fallback){
 const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:false})
 const camera=new PerspectiveCamera(45,1,.03,140)
 const scene=new Scene(),root=document.documentElement
 const media=gsap.matchMedia()
 const query=new URLSearchParams(location.search),capture=query.has('capture')
 const pointer=new Vector2(),mouse=new Vector2()
 const ctl=new AbortController(),opts={signal:ctl.signal}
 const stage=$('.stage')
 const kit={renderer,camera,scene,canvas,query,opts,stage,quality:matchMedia('(pointer: coarse)').matches?'Medium':'High'}
 const film=await build(kit)
 let dirty=true,progress=0,move,opening=0,jump,touch,trigger,lenis
 let time=0,last=0,paused=false
 const state={progress:0}
 const max=()=>document.documentElement.scrollHeight-innerHeight
 const go=(at,done)=>{
 jump?.kill()
 const from={y:scrollY},y=Math.round(max()*at/length)
 jump=gsap.to(from,{y,duration:capture?0:.88,ease:'power2.inOut',onUpdate(){if(lenis)lenis.scrollTo(from.y,{immediate:true,force:true});else window.scrollTo(0,from.y)},onComplete(){trigger?.getTween()?.progress?.(1);done?.()}})
 }
 const ui=interfaceAt(go)
 stage.prepend(canvas)
 root.classList.add('film')
 function resize(){
 const width=stage.clientWidth,height=stage.clientHeight
 kit.phone=matchMedia('(max-width:850px),(max-aspect-ratio:1/1)').matches
 kit.width=width;kit.height=height
 renderer.setPixelRatio(Math.min(devicePixelRatio,kit.quality==='High'?1.75:1.5))
 renderer.setSize(width,height,false)
 move=path(camera,width/height,kit.phone)
 film.resize?.()
 dirty=true
 }
 function update(t,ms){
 if(document.hidden||paused)return
 if(capture&&!dirty&&progress===state.progress)return
 dirty=false
 progress=state.progress
 pointer.lerp(mouse,capture?1:1-Math.exp(-ms/160))
 const f=Object.assign(frame(progress),{pointer,opening,time:capture?0:t,ms})
 move(f)
 ui.update(f)
 film.update(f)
 time=t;last=ms
 }
 const tick=t=>lenis?.raf(t*1000)
 media.add({wide:'(min-width:851px)',touch:'(pointer:coarse)',small:'(max-width:850px)',reduce:'(prefers-reduced-motion:reduce)'},ctx=>{
 if(ctx.conditions.reduce){queueMicrotask(fallback);return}
 touch=ctx.conditions.touch
 resize()
 if(!touch){
 lenis=new Lenis({autoRaf:false,lerp:.1,anchors:true})
 lenis.on('scroll',ScrollTrigger.update)
 gsap.ticker.add(tick)
 }
 const animation=gsap.to(state,{progress:1,ease:'none',paused:true})
 trigger=ScrollTrigger.create({trigger:$('#main'),start:0,end:max,animation,scrub:touch&&!capture?.4:true,invalidateOnRefresh:true})
 return ()=>{gsap.ticker.remove(tick);lenis?.destroy();lenis=null}
 })
 const ro=new ResizeObserver(resize);ro.observe(stage)
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!capture)mouse.set(e.clientX/innerWidth-.5,.5-e.clientY/innerHeight)},opts)
 for(const name of ['wheel','touchstart','keydown'])addEventListener(name,()=>jump?.kill(),{...opts,passive:true})
 for(const a of all('.proj__open'))a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return
 e.preventDefault()
 const zoom={value:0}
 sessionStorage.setItem('java-return',JSON.stringify({progress:state.progress,url:location.href}))
 lenis?.stop()
 gsap.to(zoom,{value:.88,duration:.64,ease:'power2.in',onUpdate(){opening=zoom.value;dirty=true},onComplete(){location.assign(a.href)}})
 },opts)
 addEventListener('pageshow',()=>{lenis?.start();opening=0;dirty=true;ScrollTrigger.refresh()},opts)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;fallback()},opts)
 addEventListener('hashchange',()=>{const at=target(location.hash.slice(1));if(at!=null)go(at)},opts)
 ScrollTrigger.refresh()
 let at=target(location.hash.slice(1))
 const back=JSON.parse(sessionStorage.getItem('java-return')||'null')
 if(back?.url===location.href&&performance.getEntriesByType('navigation')[0]?.type==='back_forward')at=back.progress*length
 sessionStorage.removeItem('java-return')
 if(at!=null)window.scrollTo(0,Math.round(max()*at/length))
 ScrollTrigger.update();trigger?.getTween()?.progress?.(1)
 update(0,0)
 gsap.ticker.add(update)
 return ()=>{
 ctl.abort();ro.disconnect();jump?.kill();gsap.ticker.remove(update)
 media.revert();ui.dispose();film.dispose();renderer.dispose();canvas.remove()
 root.classList.remove('film')
 }
}
