varying vec2 vUv;
uniform sampler2D image;
uniform float aspect,flash,fall,hold,zoom;
uniform vec2 focus;
vec3 sampleLight(vec2 uv){return texture2D(image,zoom==1.?uv:focus+(uv-focus)/zoom).rgb;}
void main(){
 if(hold>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 if(flash>0.){
  float ring=length((vUv-.5)*vec2(aspect,1.))/length(vec2(aspect,1.));
  float radius=flash*.68;
  float wave=abs(ring-radius);
  float pulse=exp(-wave*380.)+.28*exp(-wave*44.);
  vec3 c=mix(vec3(0.),flare,smoothstep(.11,.7,flash)*(1.-smoothstep(radius-.05,radius,ring)))+flare*pulse;
  gl_FragColor=vec4(c,1.);return;
 }
 vec3 c=sampleLight(vUv);
 if(fall<.001){gl_FragColor=vec4(c,1.);return;}
 vec2 pixel=1./vec2(textureSize(image,0));
 vec3 glow=vec3(0.);
 for(int i=0;i<8;i++){
  float a=float(i)*.785398;
  vec2 stepUv=vec2(sin(a),cos(a))*pixel;
  glow+=sampleLight(vUv+3.*stepUv)+sampleLight(vUv+13.*stepUv);
 }
 c+=max(glow/16.-.21,0.)*.22*fall;
 c+=(hash(gl_FragCoord.xy)-.5)*.013*smoothstep(.001,.08,c.r);
 gl_FragColor=vec4(c,1.);
}
