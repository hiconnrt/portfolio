import {quad} from '../screen'
import nebula from '../shaders/nebula.glsl?raw'
import {ease} from '../director'
export function build(kit){
 const sky=quad(nebula,{aspect:1,epoch:0,travel:0,heat:0,rise:0,phone:0})
 sky.mesh.renderOrder=-100
 kit.scene.add(sky.mesh)
 const u=sky.uniforms
 return {update(f){
 u.epoch.value=f.time;u.heat.value=f.heat
 u.aspect.value=kit.width/kit.height;u.phone.value=Number(kit.phone)
 u.travel.value=f.t;u.rise.value=ease(2.27,3.42,f.t)
 },dispose(){sky.dispose()}}
}
