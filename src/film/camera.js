import {Vector3,CatmullRomCurve3} from 'three'
import {ease,clamp} from './director'
export const centers=[[0,0,0],[5,.8,-8],[1,-.8,-16],[6,.6,-24],[2,0,-32]].map(p=>new Vector3(...p))
export function path(camera,aspect,phone){
 const distance=phone?Math.max(6.7,3.55/aspect):4.15
 const shift=phone?new Vector3(0,-distance*.174,0):new Vector3(-aspect*.175*distance,-.04,0)
 const points=centers.map(c=>c.clone().add(shift))
 points.unshift(new Vector3(-5,-1,10))
 points.push(new Vector3(2,0,-23),new Vector3(3,1,-40),new Vector3(1,0,-66))
 const look=new CatmullRomCurve3(points)
 const route=new CatmullRomCurve3(points.map((p,i)=>p.clone().add(new Vector3(i===0?-.5:0,i===0?.4:0,i===5?distance*1.1:i===6?20:distance))))
 const aim=new Vector3()
 camera.aspect=aspect;camera.updateProjectionMatrix()
 return f=>{
 const u=clamp(f.part)
 const stop=f.project+1
 const offset=u<.5?-.5+.49*ease(0,.15,u)+.01*u*2:.01*(u-.5)*2+.49*ease(.85,1,u)
 let k=stop+offset
 if(f.orbit<0)k=.5*ease(1.9,3.1,f.t)
 if(f.orbit>4.8)k=5.018+.982*ease(8.764,9.7,f.t)+2*ease(9.7,13.8,f.t)
 k=clamp(k/(points.length-1))
 route.getPoint(k,camera.position)
 look.getPoint(k,aim)
 camera.position.x+=f.pointer.x*.035
 camera.position.y+=f.pointer.y*.035
 camera.position.lerp(centers[f.project],f.opening)
 if(f.opening)aim.lerp(centers[f.project],f.opening)
 camera.lookAt(aim)
 camera.updateMatrixWorld()
 }
}
