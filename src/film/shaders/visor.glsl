uniform sampler2D suit,glass,face,asleep,trail,sky,mask;
uniform vec2 mouse,size,anchor,offset;
uniform vec4 fit;
uniform vec3 grade;
uniform float open,rest,dive,through,hasFace,ratio,awake,lit;
varying vec2 vUv;
void main(){
 vec2 q=(vUv-anchor)/size+vec2(552./1080.,418./720.);
 vec2 p=(q-vec2(552./1080.,418./720.))*vec2(1080./143.,720./132.);
 float d=length(p);
 vec4 shell=texture2D(suit,q,dive*1.2);
 if(any(greaterThan(abs(q-.5),vec2(.5))))shell.a=0.;
 // Fade the lower crop on tall screens when the shoulders move up.
 float crop=1.-smoothstep(-.15,0.,anchor.y-size.y*418./720.);
 shell.a*=mix(smoothstep(0.,.155,q.y),1.,crop);
 float a=texture2D(mask,q).a;
 if(a<.002&&through<.001){gl_FragColor=vec4(shell.rgb*shell.a,shell.a);return;}
 // The mouse clears the glass where it moves. The edge is a thin line of white light.
 float touched=texture2D(trail,p*.5+.5).r*rest;
 float wipe=max(smoothstep(.17,.42,touched),smoothstep(0.,1.,open*1.3-d*.3))*hasFace;
 float edge=wipe*(1.-wipe)*4.;
 vec2 v=p*.5-offset*.022-fit.xy*vec2(1.,-1.);
 v=mat2(cos(fit.w),sin(fit.w),-sin(fit.w),cos(fit.w))*v;
 v=v*vec2(1.,ratio*.925)/fit.z+.5;
 // Two photos in the same pose. The eyes open once somebody looks in.
 vec4 shut=texture2D(asleep,v),seen=texture2D(face,v);
 vec4 head=mix(vec4(shut.rgb*shut.a,shut.a),vec4(seen.rgb*seen.a,seen.a),awake);
 head.rgb/=max(head.a,.001);
 vec3 skin=((head.rgb-.5)*grade.y+.5)*grade.x*vec3(1.+grade.z,1.,1.-grade.z);
 // Light for the whole picture: it comes in from the left, and the helmet shades the rest.
 skin*=(1.-.45*smoothstep(.2,1.,p.y))*mix(1.06,.4,smoothstep(-.3,.72,p.x))*(1.-.4*(1.-smoothstep(-.95,-.35,p.y)));
 vec3 interior=mix(space+.05*(1.-d),skin,head.a)*(1.-smoothstep(.64,1.07,d));
 vec3 photo=texture2D(glass,q+vec2(.012*wipe,0.)+p*edge*.006).rgb;
 vec2 reflected=mix(.5+p*(.39+.065*d*d)+mouse*.06,vUv,smoothstep(.15,1.,dive)*.84+.16*through);
 vec3 scene=texture2D(sky,reflected+.08*p*sin(through*3.14159)).rgb;
 // The room reflected in the glass dims while the face shows.
 photo*=1.-.8*lit*hasFace*(1.-smoothstep(.8,1.,d))*(1.-dive);
 vec3 closed=photo+scene*mix(.08,.36,smoothstep(0.,.3,dive));
 vec3 inside=mix(closed,interior+photo*mix(.12,.035,head.a),wipe)+flare*edge*edge*.17*smoothstep(1.,.86,d);
 inside=mix(inside,scene,dive);
 inside+=ember*(.7*exp(-abs(d-1.)*90.)+.12*exp(-abs(d-.945)*24.))*dive;
 gl_FragColor=mix(vec4(shell.rgb,shell.a),vec4(inside,1.),max(a,through));
}
