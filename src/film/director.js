import { $, all } from '../ui'
export const scenes=[
 ['top',0,1.5,'Start',0],['about',1.5,3,'About',2.54],
 ['work',3,9,'Work',3.7],['skills',9,10.5,'Skills',9.75],
 ['experience',10.5,12.5,'Experience',10.84],['chess',12.5,14.5,'Chess and boxing',13.04],
 ['contact',14.5,15.5,'Contact',15.5]
].map(([id,start,end,label,stop])=>({id,start,end,label,stop}))
export const length=scenes.at(-1).end
const aliases={builds:'work',education:'about',programs:'experience',credentials:'experience',milestones:'experience'}
export const target=id=>scenes.find(s=>s.id===(aliases[id]||id))?.stop
export const clamp=x=>Math.min(1,Math.max(0,x))
export function range(a,b,t){return clamp((t-a)/(b-a))}
export function ease(a,b,t){const x=range(a,b,t);return x*x*(3-2*x)}
export function frame(progress){
 const t=progress*length
 const orbit=(t-2.94)/1.2, project=Math.max(0,Math.min(4,Math.floor(orbit))), part=orbit-project
 const flight=(t-10.5)*1.5,station=Math.max(0,Math.min(2,Math.floor(flight)))
 return {t,progress,orbit,project,part,step:range(.22,.78,part),flight,station,
 zoom:ease(0,1.99,t),dive:ease(1.12,2.05,t),through:ease(1.67,2.08,t),
 pull:ease(8.75,9.5,t),gather:ease(8.9,9.42,t),heat:ease(10.25,12.85,t),
 gravity:ease(13.21,13.89,t),fall:ease(13.35,13.97,t),flash:ease(14.17,14.55,t),
 landing:t>=14.17,day:t<1.13||t>=14.36,black:t>=13.97&&t<14.17,
 arrival:ease(14.42,14.98,t)}
}
export function interfaceAt(go){
 const arc=document.createElement('nav')
 arc.className='track';arc.setAttribute('aria-label','Scenes')
 arc.innerHTML='<svg viewBox="0 0 32 300" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0 Q48 150 6 300"/><path d="M6 0 Q48 150 6 300" pathLength="1"/></svg>'
 const dots=scenes.map(({id,label,stop},i)=>{
 const a=document.createElement('a'),s=i/(scenes.length-1)
 a.href='#'+id;a.title=a.ariaLabel=label;a.style.top=s*100+'%';a.style.left=(6+84*s*(1-s))+'px'
 arc.append(a);return a})
 document.body.append(arc)
 const line=arc.querySelector('path+path'),root=document.documentElement
 const views=[$('#suit'),$('#about'),...all('.proj'),$('#skills'),...all('.prog'),$('#chess'),$('#contact')]
 const panels=[$('#work'),$('#experience')]
 function set(el,v){
 const hide=v<=0
 if(el.inert!==hide)el.inert=hide
 el.style.visibility=hide?'hidden':'visible'
 if(!hide)el.style.setProperty('--reveal',v)
 }
 function navigate(e){
 const a=e.target.closest('a[href^="#"]')
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const at=target(a.hash.slice(1));if(at==null)return
 e.preventDefault()
 go(at,()=>{if(a.classList.contains('skip'))$('.proj__open').focus({preventScroll:true})})
 }
 document.addEventListener('click',navigate)
 return {
 update(f){
 const {t,orbit,flight,day}=f
 root.classList.toggle('dark',!day)
 root.style.setProperty('--return',t<14.55?1:ease(14.55,14.97,t))
 root.classList.toggle('eclipse',t>13.77&&t<14.84)
 const scene=scenes.findIndex(s=>t<s.end),i=scene<0?6:scene
 const s=scenes[i]
 line.style.strokeDashoffset=1-(i+range(s.start,s.end,t))/6
 dots.forEach((a,n)=>{if(n===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})
 const show=(a,b,c,d,x=t)=>Math.min(ease(a,b,x),1-ease(c,d,x))
 const sequence=[1-ease(.18,.91,t),show(1.88,2,2.77,2.94),...[0,1,2,3,4].map(i=>show(.015,.14,.86,.985,orbit-i)),
 show(8.96,9.28,10.25,10.52),...[0,1,2].map(i=>show(0,.16,.84,1,flight-i)),show(12.39,12.7,13.51,13.79),f.arrival]
 views.forEach((el,n)=>set(el,sequence[n]*(1-ease(.01,.25,f.opening))))
 panels[0].inert=t<3||t>=9;panels[1].inert=t<10.5||t>=12.5
 },
 dispose(){arc.remove();document.removeEventListener('click',navigate)
 for(const el of [...views,...panels]){el.inert=false;el.style.removeProperty('visibility')}
 root.classList.remove('dark','eclipse')}
 }
}
