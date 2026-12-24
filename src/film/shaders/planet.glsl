uniform sampler2D surfaceMap,clouds,cities;
uniform vec3 sunlight,air;
uniform float kind,relief;
varying vec2 coord;
varying vec3 n,v;
// Color textures are decoded from sRGB by the GPU. The compositing passes
// operate on display values, so encode once after lighting.
void main(){
 vec3 normal=normalize(n);
 vec3 eye=normalize(v);
 vec3 base=texture2D(surfaceMap,coord).rgb;
 if(relief>0.){
   float h=dot(base,vec3(.299,.587,.114));
   vec3 a=dFdx(v), b=dFdy(v);
   vec3 da=cross(b,normal),db=cross(normal,a);
   float det=dot(a,da);
   vec3 gradient=sign(det)*(dFdx(h)*da+dFdy(h)*db);
   normal=normalize(max(abs(det),1.e-9)*normal+gradient*relief);
 }
 float d=dot(normal,sunlight);
 float day=smoothstep(-.12,.28,d);
 vec3 light=vec3(1.,.946,.872);
 vec3 color=base*(max(d,0.)*light*1.36+.005);
 if(kind<.5){
   float c=texture2D(clouds,coord).r;
   vec3 bright=mix(base*1.5,vec3(1.24),c*.86)*light*max(d,0.)*2.1;
   vec3 dark=pow(texture2D(cities,coord).rgb,vec3(1.25))*vec3(3.4,2.7,1.9)*(1.-c*.6);
   float twilight=(d-.05)*9.;
   color=mix(dark,bright,day)+vec3(.175,.065,.02)*exp(-twilight*twilight);
 }else{
   color*=mix(.38,1.,day);
 }
 float edge=pow(1.-clamp(dot(normalize(n),eye),0.,1.),3.4);
 color+=air*edge*smoothstep(-.2,.7,d);
 color=(color*(2.51*color+.03))/(color*(2.43*color+.59)+.14);
 gl_FragColor=sRGBTransferOETF(vec4(color,1.));
}
