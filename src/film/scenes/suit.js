import {Vector2,Vector3,Vector4,TextureLoader} from 'three'
import {quad,texture} from '../screen'
import visor from '../shaders/visor.glsl?raw'
import {glass,suit,face,ready,localTune} from '../../astronaut/layers'
import {trail,particles} from '../../astronaut/trail'
import {$} from '../../ui'
import {ease} from '../director'
export async function build(kit,sky){
 const config=await ready
 const untune=localTune?(await import('../../astronaut/tune')).tune(config):null
 const wipe=trail(kit),mark=particles()
 const mask=await new TextureLoader().loadAsync(suit.currentSrc.replace('suit','visor-mask'))
 const [body,shine,head]=await Promise.all([suit,glass,face].map(async img=>{
 const original=new Image();original.src=img.currentSrc;await original.decode()
 return texture(original)
 }))
 const screen=quad(visor,{suit:body,glass:shine,face:head,mask,trail:wipe.texture,word:mark,sky,
 lamp:0,clearance:0,dive:0,through:0,epoch:0,landing:0,mouse:new Vector2(),size:new Vector2(),anchor:new Vector2(),offset:new Vector2(),
 fit:new Vector4(),grade:new Vector3(),hasFace:Number(face.naturalWidth>1),ratio:face.naturalWidth/face.naturalHeight})
 const u=screen.uniforms,word=$('.word'),labels=$('.labels'),field=$('.field')
 let base,anchor
 return {resize(){
 const rect=suit.getBoundingClientRect()
 base=new Vector2(rect.width/kit.width,rect.height/kit.height)
 anchor=new Vector2((rect.left+rect.width*552/1080)/kit.width,1-(rect.top+rect.height*302/720)/kit.height)
 },update(f){
 const z=wipe.update(f,u)
 const rest=f.landing?0:1-ease(0,.85,f.t)
 const scale=f.landing?1+.28*(1-f.arrival):1+z+.65*f.zoom+f.zoom**6*Math.max(3,5/base.x)
 const c=config
 u.fit.value.set(c.x,c.y,c.scale,c.rotation*Math.PI/180)
 u.grade.value.set(c.brightness,c.contrast,c.warmth)
 u.epoch.value=f.time
 u.size.value.copy(base).multiplyScalar(scale)
 u.anchor.value.copy(anchor).lerp(new Vector2(.5,.5),f.landing?0:f.zoom).addScaledVector(f.pointer,.015*rest)
 u.mouse.value.copy(f.pointer);u.offset.value.copy(f.pointer)
 u.dive.value=f.landing?0:ease(.54,1.55,f.t)
 u.through.value=f.landing?0:f.through
 word.style.transform='translate('+(-f.pointer.x*10)+'px,'+(f.pointer.y*7)+'px) scale('+(1+(f.landing?0:f.zoom)*2)+')'
 word.style.visibility=f.landing||f.t<1.4?'visible':'hidden'
 field.style.transform='translate('+f.pointer.x*24+'px,'+(-f.pointer.y*18)+'px) scale('+(1+(f.landing?0:f.zoom)*.5)+')'
 labels.style.transform='translate('+(-f.pointer.x*16)+'px,'+(f.pointer.y*12)+'px)'
 labels.style.opacity=rest
 kit.renderer.render(screen.mesh,kit.camera)
 },dispose(){
 untune?.();word.removeAttribute('style');labels.removeAttribute('style');field.removeAttribute('style')
 for(const k of ['suit','face','glass','trail','mask','word'])u[k].value.dispose()
 screen.dispose()
 }}
}
