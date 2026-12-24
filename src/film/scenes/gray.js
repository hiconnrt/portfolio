import {Mesh,MeshBasicMaterial,SphereGeometry} from 'three'
import {centers} from '../camera'
export function build({scene,renderer,camera}){
 const geometry=new SphereGeometry(1,48,32),mat=new MeshBasicMaterial({color:0x4c4e5a})
 for(const c of centers){const body=new Mesh(geometry,mat);body.position.copy(c);scene.add(body)}
 const stand=new Mesh(geometry,mat);scene.add(stand)
 return {update(f){
 renderer.setClearColor(f.day?0xdfe2e6:0x07070b,f.day?0:1)
 stand.position.copy(camera.position);stand.position.z-=4
 stand.visible=f.t<3||f.t>9
 stand.scale.setScalar(f.t<2?1+f.zoom*2:f.t<3?1.8:f.t<12?.6:1+f.fall*2)
 if(f.t>=2&&f.t<3)stand.position.y+=2
 if(f.t>=9&&!f.landing)stand.position.x+=1
 renderer.render(scene,camera)
 },dispose(){geometry.dispose();mat.dispose()}}
}
