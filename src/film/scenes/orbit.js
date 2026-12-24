import {Group,Mesh,MeshBasicMaterial,ShaderMaterial,SphereGeometry,Vector3,Line,LineBasicMaterial,BufferGeometry,Sprite,SpriteMaterial,CanvasTexture,DoubleSide,PlaneGeometry,TextureLoader} from 'three'
import {pcs,links,says} from '../recording'
import {centers} from '../camera'
import {ease,clamp} from '../director'
import {$} from '../../ui'
import noise from '../shaders/noise.glsl?raw'
import planet from '../shaders/planet.glsl?raw'
import icons from '../icons.svg?raw'

const tau=2*Math.PI,light=0xfcfaf9,warm=0xf0a868
function line(parent,points,color=light,opacity=.4){
 const l=new Line(new BufferGeometry().setFromPoints(points),new LineBasicMaterial({color,transparent:true,opacity}))
 parent.add(l);return l
}
function ball(parent,v,r,color){
 const dot=new Mesh(new SphereGeometry(r,12,8),new MeshBasicMaterial({color}))
 dot.position.copy(v);parent.add(dot);return dot
}
function orbitPoint(r,a,tilt=.26){
 return new Vector3(r*Math.cos(a),tilt*r*Math.sin(a)+.17*r*Math.cos(a),r*Math.sin(a)*.85)
}
function tag(parent,txt,pos,width){
 const c=document.createElement('canvas');c.width=384;c.height=104
 const ctx=c.getContext('2d')
 ctx.fillStyle='#15141c';ctx.beginPath();ctx.roundRect(3,3,378,98,46);ctx.fill()
 ctx.font='640 51px Mona';ctx.textAlign='center';ctx.fillStyle='#fcfaf9';ctx.fillText(txt,192,70)
 const sprite=new Sprite(new SpriteMaterial({map:new CanvasTexture(c),depthWrite:false}))
 sprite.position.copy(pos);sprite.scale.set(width,width*104/384,1)
 parent.add(sprite);return sprite
}
function moon(parent,name){
 const svg=icons.match(new RegExp('<symbol id="i-'+name+'".*?</symbol>'))[0].replace('<symbol','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" color="#0B0B10"').replace('</symbol>','</svg>').replaceAll('var(--ti-knock)','#DFE2E6')
 const map=new TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
 const group=new Group()
 ball(group,new Vector3(),.112,0xdfe2e6)
 const badge=new Sprite(new SpriteMaterial({map,transparent:true}))
 badge.scale.setScalar(.148);badge.position.z=.115;group.add(badge);parent.add(group)
 return group
}
function network(parent){
 const root=new Group();parent.add(root)
 const dots=pcs.map(({x,z,patched})=>{
 const v=new Vector3(.23*x,-.23*z,0)
 v.z=Math.sqrt(Math.max(.05,1.05-v.x*v.x-v.y*v.y))
 v.normalize().multiplyScalar(1.045)
 const node=ball(root,v,patched?.036:.025,light)
 if(patched)ball(root,v.clone().multiplyScalar(1.039),.014,0x15141c)
 return node
 })
 const wires=links.map(([a,b])=>{
 const path=Array.from({length:13},(_,i)=>dots[a].position.clone().lerp(dots[b].position,i/12).normalize().multiplyScalar(1.028))
 return line(root,path,light,.26)
 })
 return s=>{
 const n=Math.round(s*8)
 root.rotation.y=-.27+(s-.5)*.28
 dots.forEach((dot,i)=>dot.material.color.set(pcs[i].hit<=n?warm:light))
 links.forEach(([a,b],i)=>{
 const used=pcs[a].from===b&&pcs[a].hit<=n||pcs[b].from===a&&pcs[b].hit<=n
 wires[i].material.color.set(used?warm:light);wires[i].material.opacity=used?.85:.19
 })
 return says[n]
 }
}
function signal(parent){
 const start=new Vector3(-.55,-.16,.84),server=new Vector3(.57,.85,.72)
 line(parent,[start,server],warm,.7)
 const pulse=ball(parent,start,.039,warm)
 ball(parent,server,.104,light)
 tag(parent,'Server',server.clone().add(new Vector3(.03,.22,0)),.54)
 const clips=new Group();parent.add(clips)
 for(let i=0;i<5;i++)line(clips,Array.from({length:46},(_,k)=>orbitPoint(1.21,(i+.019+k/49)*tau/5)),warm,.97)
 const draft=tag(parent,'AI draft',start.clone().add(new Vector3(.25,-.16,.15)),.6)
 return s=>{
 const q=ease(.16,.52,s)-ease(.59,.92,s)
 pulse.position.copy(start).lerp(server,q)
 clips.rotation.y=s*.64
 draft.visible=s>.87
 return ['30-second clips stay on the phone','Only text and location leave','The server requests a summary','An unverified AI draft returns'][Math.min(3,Math.floor(s*4))]
 }
}
function store(parent){
 const tiles=Array.from({length:19},(_,i)=>{
 const tile=new Mesh(new PlaneGeometry(.145,.185),new MeshBasicMaterial({color:i===0?warm:light,side:DoubleSide}))
 parent.add(tile);return tile
 })
 const label=tag(parent,'Quick View',new Vector3(-.08,-.34,1.4),.78)
 const map=new TextureLoader().load('/assets/projects/bluewire/bluewire-quick-view-640.webp')
 map.colorSpace='srgb'
 return s=>{
 const lift=ease(.49,.96,s)
 tiles.forEach((tile,i)=>{
 tile.position.copy(orbitPoint(1.32,i*tau/19+.36+1.13*s,-.31))
 if(!i){
 tile.position.lerp(new Vector3(-.15,.03,1.29),lift)
 tile.scale.set(1+lift*5,1+lift*2.6,1)
 if(lift>.35!==!!tile.material.map){tile.material.map=lift>.35?map:null;tile.material.color.set(lift>.35?light:warm);tile.material.needsUpdate=true}
 }
 })
 label.visible=s>.79
 return ['Home · New releases','Explore · Pick a section','Products · Select a product','Quick View · See details'][Math.min(3,Math.floor(s*4))]
 }
}
function careers(parent){
 const satellites=['High','Medium','Low','High'].map((rating,i)=>{
 const body=ball(parent,new Vector3(),.11,i===0?warm:light)
 const label=tag(parent,rating,new Vector3(),.6)
 return {body,label}
 })
 return s=>{
 satellites.forEach(({body,label},i)=>{
 const r=ease(.37+i*.055,.57+i*.055,s)
 body.position.copy(orbitPoint(1.27,i*tau/4+s*.5,.59));body.position.z+=.36
 body.scale.setScalar(r);label.visible=s>.73+i*.055
 label.position.copy(body.position).y-=.21
 })
 return ['Example · Greeting','Example · Interest quiz','Example · Four careers','Example · Match ratings'][Math.min(3,Math.floor(s*4))]
 }
}
export function build(kit){
 const group=new Group();kit.scene.add(group)
 const status=document.createElement('div')
 status.className='readout';kit.stage.append(status)
 const worlds=centers.map((center,i)=>{
 const root=new Group();root.position.copy(center);group.add(root)
 const u={kind:{value:i},turn:{value:0},epoch:{value:0}}
 const body=new Mesh(new SphereGeometry(1,80,56),new ShaderMaterial({
 uniforms:u,vertexShader:'varying vec3 surface,normalEye,view;void main(){surface=position;normalEye=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);view=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:noise+planet}))
 root.add(body)
 const rings=new Group();root.add(rings)
 const moons=[['js','node','gemini'],['react','ts','tailwind'],['bootstrap','html5','css3'],[],[]][i].map(name=>moon(root,name))
 if(i!==4)for(let n=0;n<3;n++){
 const r=1.17+n*.135
 line(rings,Array.from({length:145},(_,k)=>orbitPoint(r,k*tau/144,.3-n*.18)),light,.22+n*.09)
 }
 const demo=[signal,network,store,careers,()=>()=>''][i](root)
 return {u,body,root,rings,moons,demo}
 })
 return {update(f){
 let caption=''
 group.visible=f.t<10.1
 worlds.forEach(({u,root,rings,moons,demo},i)=>{
 const s=clamp((f.orbit-i-.22)/.56)
 const active=i===f.project
 const scale=1-ease(8.74,10.1,f.t)
 root.scale.setScalar(scale)
 root.visible=scale>0&&kit.camera.position.z-root.position.z>-.3
 if(!root.visible)return
 u.epoch.value=f.time;u.turn.value=s*1.2
 rings.rotation.z=.12*Math.sin(f.time*.08+i)+s*.13
 moons.forEach((moon,j)=>{
 const angle=j*tau/3+.44+(j%2?-1:1)*(f.time*.08+s*.9)
 moon.position.copy(orbitPoint(1.44,angle,.65))
 moon.lookAt(kit.camera.position)
 })
 const text=demo(s)
 if(active)caption=text
 })
 status.hidden=!caption||f.part<.13||f.part>.87||f.t<3||f.t>8.8||f.opening>.05
 if(status.textContent!==caption)status.textContent=caption
 if(kit.phone&&!status.hidden){
 const panel=document.querySelectorAll('.proj')[f.project]
 status.style.top=Math.min(kit.height*.465,panel.getBoundingClientRect().top-40)+'px'
 }else status.style.top=''
 },dispose(){
 status.remove()
 group.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 group.removeFromParent()
 }}
}
