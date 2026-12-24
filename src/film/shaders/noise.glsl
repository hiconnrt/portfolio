const mat2 m=mat2(.8,.6,-.6,.8);
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float fbm(vec2 p){
 float f=.5*noise(p);p=m*p*2.02;
 f+=.25*noise(p);p=m*p*2.03;f+=.125*noise(p);p=m*p*2.01;
 return (f+.0625*noise(p))/.9375;
}
const vec3 ember=vec3(.941,.659,.408),flare=vec3(.988,.98,.976),space=vec3(.027,.027,.043);
