uniform sampler2D universe;
uniform float visibility,epoch,aspect,radius,angle,fall,medium;
uniform vec2 center;
// Radiance at a ray's crossing of the equatorial plane.
vec4 disc(vec3 x){
 float r=length(x.xz);
 float a=atan(x.x,x.z);
 float drift=epoch*2.4*pow(3./r,1.5);
 vec2 stream=vec2(r*5.3,sin(a+drift)*1.6);
 float f=fbm(stream+vec2(noise(vec2(r*3.,sin(a+drift)))*4.,0.));
 float streak=.48*f+.34*noise(vec2(r*18.,cos(a+drift)))+.18*noise(vec2(r*37.,sin(a+drift)*6.));
 float speed=1.+.58*x.x/r;
 float taper=smoothstep(3.,3.28,r)*(1.-smoothstep(8.,12.,r));
 float flux=pow(3.35/r,1.68)*(.48+2.35*streak*streak)*speed*taper;
 vec3 c=mix(vec3(.431,.357,.306),vec3(.702,.612,.545),smoothstep(.05,.39,flux));
 c=mix(c,vec3(.875,.808,.757),smoothstep(.28,.68,flux));
 c=mix(c,flare,smoothstep(.42,.89,flux));
 c*=min(1.25,flux*2.35);
 return vec4(c,smoothstep(.028,.38,flux));
}
void main(){
 // Evaluate each ray at its pixel center, independent of triangle interpolation.
 vec2 uv=gl_FragCoord.xy/vec2(textureSize(universe,0));
 vec2 p=(uv-center)*vec2(aspect,1.);
 vec2 screen=mat2(.9563,-.2924,.2924,.9563)*p;
 vec3 base=texelFetch(universe,ivec2(gl_FragCoord.xy),0).rgb;
 float radial=length(p)/radius;
 if(radial>7.){gl_FragColor=vec4(base,1.);return;}
 vec3 up=vec3(0.,cos(angle),-sin(angle));
 vec3 axis=vec3(0.,sin(angle),cos(angle));
 vec3 pos=axis*22.;
 vec3 dir=normalize((screen.x*vec3(1.,0.,0.)+screen.y*up)*(.119/radius)-axis);
 vec3 h=cross(pos,dir);
 float h2=dot(h,h);
 vec3 rgb=vec3(0.);
 float alpha=0.;
 bool captured=false;
 for(int i=0;i<96;i++){
  if(medium>.5&&i>=48)break;
  float rr=dot(pos,pos);
  float r=sqrt(rr);
  if(rr<1.){captured=true;break;}
  if(r>23.||alpha>.995)break;
  float stepSize=r*mix(.098,.189,medium);
  vec3 before=pos;
  vec3 bend=-1.5*h2*pos/(rr*rr*r);
  pos+=(dir+.5*bend*stepSize)*stepSize;
  dir+=bend*stepSize;
  if(before.y*pos.y<=0.){
   vec3 hit=mix(before,pos,before.y/(before.y-pos.y));
   float orbit=length(hit.xz);
   if(orbit>3.&&orbit<12.){
    vec4 emission=disc(hit);
    if(before.y<0.)emission.rgb*=.48;
    if(hit.z>0.)emission.rgb*=1.27;
    rgb+=(1.-alpha)*emission.rgb;
    alpha+=(1.-alpha)*emission.a;
   }
  }
 }
 if(!captured){
  vec2 bent=clamp(uv+vec2(dir.x,dir.y)*.24,.002,.998);
  vec3 stars=texture2D(universe,bent).rgb;
  float dust=fbm(vec2(atan(p.y,p.x)*1.6,radial*5.));
  float distanceToRim=(radial-1.4)*1.3;
  stars+=vec3(.115,.112,.14)*dust*exp(-distanceToRim*distanceToRim);
  rgb+=stars*(1.-alpha);
 }
 float weight=1.-smoothstep(3.3,6.9,radial);
 gl_FragColor=vec4(mix(base,rgb,weight*visibility),1.);
}
