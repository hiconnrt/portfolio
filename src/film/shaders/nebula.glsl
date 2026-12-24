varying vec2 vUv;
uniform float aspect,epoch,travel,rise,heat,phone;
float stars(vec2 uv,float cells,float limit){
 vec2 box=uv*cells,cell=floor(box);
 float id=hash(cell);
 vec2 pos=fract(box)-.2-.6*vec2(hash(cell+7.),hash(cell-2.4));
 float r=length(pos)*36.;
 return step(limit,id)*((id-limit)/(1.-limit))*(exp(-r*r)+.09*exp(-r*.18));
}
void main(){
 vec2 xy=(vUv-.5)*vec2(aspect,1.);
 vec2 st=xy+vec2(travel*.055,.12*sin(travel*.6));
 float haze=fbm(st*2.1+fbm(st*4.1+.003*epoch)*1.16);
 float star=stars(st,24.,.93)+.66*stars(st*.97,42.,.86)+.52*stars(st*.89,82.,.88);
 vec3 col=space+vec3(.145,.133,.16)*pow(haze,3.)+star*.92;
 col+=heat*vec3(.28,.117,.048)*exp(-length(xy-vec2(aspect*.54,.14))*2.2);
 vec2 sun=xy-vec2(.23*aspect,.21+.065*sin(travel));
 float light=length(sun);
 col+=ember*(.7*exp(-light*95.)+.16*exp(-light*10.)+.01/(.01+abs(sun.y)*10.+abs(sun.x)))*(1.-heat);
 float r=max(.67,aspect*.56);
 vec2 p=vec2(xy.x,xy.y-(r+.13+rise*.69+phone*.16))/r;
 float d=length(p);
 float rim=abs(d-1.);
 float lit=.22+.78*smoothstep(-.95,.7,p.x);
 if(d<1.){
 vec2 uv=vec2(atan(p.y,p.x),sqrt(1.-d*d))*vec2(28.,15.);
 float rock=fbm(uv*5.+fbm(uv)*3.);
 col=space+vec3(.78,.71,.65)*lit*exp(-rim*13.)*(.17+.84*rock)*(.6+noise(uv*32.));
 }
 col+=vec3(.93,.83,.75)*lit*(.72*exp(-rim*250.)+.25*exp(-rim*46.)+.07*exp(-rim*10.));
 gl_FragColor=vec4(col,1.);
}
