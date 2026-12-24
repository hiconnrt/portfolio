import {WebGLRenderTarget} from 'three'
import {build as suit} from './suit'
import {build as visor} from './visor'
import {build as orbit} from './orbit'
export async function build(kit){
 const {renderer,camera,scene}=kit
 const reflection=new WebGLRenderTarget(512,320)
 const hero=await suit(kit,reflection.texture)
 const sky=visor(kit),worlds=orbit(kit)
 const space=()=>renderer.render(scene,camera)
 return {resize(){hero.resize()},update(f){
 sky.update(f);worlds.update(f)
 const inside=f.t<2.08||f.landing
 if(inside){
 const w=Math.round(460+(kit.width*renderer.getPixelRatio()-460)*(f.landing?0:Math.round(f.dive*10)/10))
 const h=Math.round(kit.height*w/kit.width)
 reflection.setSize(w,h)
 renderer.setRenderTarget(reflection)
 }
 renderer.setClearColor(0,0)
 space()
 if(inside){
 renderer.setRenderTarget(null)
 hero.update(f)
 }
 },dispose(){reflection.dispose();hero.dispose();sky.dispose();worlds.dispose()}}
}
