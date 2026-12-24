import {WebGLRenderTarget} from 'three'
import {build as suit} from './suit'
import {build as gray} from './gray'
export async function build(kit){
 const {renderer}=kit
 const reflection=new WebGLRenderTarget(512,320)
 const hero=await suit(kit,reflection.texture)
 const space=gray(kit)
 return {resize(){hero.resize()},update(f){
 if(f.t<2.08||f.landing){
 renderer.setRenderTarget(reflection)
 renderer.setClearColor(0x07070b,1)
 renderer.clear()
 renderer.setRenderTarget(null)
 renderer.setClearColor(0,0)
 hero.update(f)
 }else space.update(f)
 },dispose(){reflection.dispose();hero.dispose();space.dispose()}}
}
