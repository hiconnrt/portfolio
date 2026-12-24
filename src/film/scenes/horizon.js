import {Vector2,WebGLRenderTarget} from 'three'
import {SplitText} from 'gsap/SplitText'
import {quad} from '../screen'
import lens from '../shaders/horizon.glsl?raw'
import flood from '../shaders/light.glsl?raw'
import {ease} from '../director'
import {$} from '../../ui'
export function build(kit){
 const {renderer,camera}=kit
 const title=$('#chess h2'),split=SplitText.create(title,{type:'words,chars'})
 const universe=new WebGLRenderTarget(1,1)
 const hole=new WebGLRenderTarget(1,1,{depthBuffer:false})
 const rays=quad(lens,{universe:universe.texture,epoch:0,radius:.01,aspect:1,angle:.14,center:new Vector2(),medium:0,fall:0})
 const output=quad(flood,{image:hole.texture,flash:0,aspect:1,fall:0,hold:0})
 const u=rays.uniforms,o=output.uniforms
 let previous=-1
 return {update(f,draw){
 if(previous!==f.gravity){
 const g=f.gravity
 title.style.fontVariationSettings='"wdth" '+(125-50*g)+', "wght" '+(800-600*g)
 split.chars.forEach((el,i)=>{const a=i/split.chars.length
 el.style.transform='translate('+g*g*(45+90*a)+'%,'+(a-.5)*g*66+'%) skewY('+(-g*a*24)+'deg) scaleX('+(1+g*a)+')'})
 previous=g
 }
 const {width,height,phone}=kit
 const aspect=width/height
 const approach=ease(11.6,12.89,f.t)
 const medium=kit.quality!=='High'
 const target=renderer.getRenderTarget()
 const scale=f.t<11.6?1:medium?.43:.55
 const w=target?.width||Math.round(width*scale),h=target?.height||Math.round(height*scale)
 universe.setSize(w,h);hole.setSize(w,h)
 renderer.setRenderTarget(universe);draw()
 u.epoch.value=f.time;u.medium.value=Number(medium)
 u.aspect.value=o.aspect.value=aspect
 u.radius.value=.008+.019*f.heat+approach*(phone?.132:.176)+f.fall*f.fall*1.25*Math.max(aspect,1)
 u.angle.value=.24-.058*approach-.142*f.fall
 const transit=ease(2.42,3.32,f.t)*(1.-ease(9.45,11.5,f.t))
 u.center.value.set(.62+transit*(phone?-.49:-.13)+(phone?-.12:.08)*approach,.67+.13*transit-(phone?-.036:.17)*approach).lerp(new Vector2(.5,.5),f.fall)
 renderer.setRenderTarget(hole)
 if(!f.black&&!f.landing)renderer.render(rays.mesh,camera)
 renderer.setRenderTarget(target)
 o.flash.value=f.flash;o.hold.value=Number(f.black)
 renderer.render(output.mesh,camera)
 },dispose(){split.revert();title.removeAttribute('style');rays.dispose();output.dispose();universe.dispose();hole.dispose()}}
}
