uniform sampler2D suit,glass,face,trail,word,sky,mask;
uniform vec2 mouse,size,anchor,offset;
uniform vec4 fit;
uniform vec3 grade;
uniform float lamp,gate,clearance,dive,through,hasFace,ratio,epoch,landing;
varying vec2 vUv;
void main(){
 vec2 q=(vUv-anchor)/size+vec2(552./1080.,418./720.);
 vec2 p=(q-vec2(552./1080.,418./720.))*vec2(1080./143.,720./132.);
 float d=length(p);
 vec4 shell=texture2D(suit,q,dive*3.5);
 if(any(greaterThan(abs(q-.5),vec2(.5))))shell.a=0.;
 float a=texture2D(mask,q).a;
 if(a<.002&&through<.001){gl_FragColor=vec4(shell.rgb*shell.a,shell.a);return;}
 vec2 uv=.5+.5*p;
 float wobble=.068*(fbm(p*27.+epoch*.32)-.5);
 float value=texture2D(trail,uv).r;
 float field=max(value-.165,clearance*1.65-d-.18)+wobble;
 float wipe=smoothstep(-.055,.055,field)*gate;
 float rim=exp(-abs(field)*41.)*gate;
 float edge=exp(-abs(d-.945)*24.);
 vec2 v=p*.5-offset*.022-fit.xy*vec2(1.,-1.);
 v=mat2(cos(fit.w),sin(fit.w),-sin(fit.w),cos(fit.w))*v;
 v=v*vec2(1.,ratio*.925)/fit.z+.5;
 vec4 head=texture2D(face,v);
 vec3 skin=(head.rgb-.5)*grade.y+.5;
 skin*=grade.x*vec3(1.+grade.z,1.,1.-grade.z);
 vec3 interior=space+.048*(1.-d)+.12*edge;
 float silhouette=1.-smoothstep(.92,1.,length((p-vec2(0.,-.12))*vec2(1.43,1.05)));
 interior=mix(interior,space+.05*(p.y+.3),silhouette*.98);
 interior+=ember*lamp*(.18*exp(-length(p-vec2(.46,.64))*2.)+.1*edge);
 if(hasFace>.5)interior=mix(interior,skin,head.a);
 else{
 vec2 w=p*vec2(.71,1.88)+.5+mouse*.02;
 float dots=texture2D(word,w).a;
 interior+=dots*mix(ember,flare,.83)*1.5;
 }
 interior*=1.-smoothstep(.64,1.07,d);
 vec3 photo=texture2D(glass,q+vec2(.012*wipe,0.)).rgb;
 vec2 reflected=mix(.5+p*(.39+.065*d*d)+mouse*.06,vUv,smoothstep(.15,1.,dive)*.84+.16*through);
 vec3 scene=texture2D(sky,reflected+.08*p*sin(through*3.14159)).rgb;
 vec3 closed=photo+scene*.36+ember*lamp*.23*exp(-length(p-vec2(.46,.64))*3.);
 vec3 inside=mix(closed,interior,wipe)+ember*rim;
 inside=mix(inside,scene,dive);
 inside+=ember*(.7*exp(-abs(d-1.)*90.)+.12*edge)*dive;
 gl_FragColor=mix(vec4(shell.rgb,shell.a),vec4(inside,1.),max(a,through));
}
