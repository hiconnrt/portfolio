varying vec2 vUv;
uniform float aspect,epoch,travel,rise,heat,phone;
uniform sampler2D sky;
void main(){
 vec2 xy=(vUv-.5)*vec2(aspect,1.);
 vec2 st=xy+vec2(travel*.055,.12*sin(travel*.6));
 vec2 uv=st*vec2(.29,.58)+vec2(.41,.54);
 vec3 star=sRGBTransferOETF(texture2D(sky,uv)).rgb;
 float quiet=smoothstep(2.6,3.,travel)*(1.-smoothstep(10.3,10.9,travel));
 vec3 col=mix(space,vec3(.003),quiet)+max(star-.046,0.)*(.84-.54*smoothstep(8.87,9.47,travel));
 if(quiet>=1.){gl_FragColor=vec4(col,1.);return;}
 float swirl=phone>.5?noise(st*4.1+.003*epoch)*.62+.27:fbm(st*4.1+.003*epoch)*1.16;
 float haze=fbm(st*2.1+swirl);
 col+=vec3(.145,.133,.16)*pow(haze,3.)*(1.-quiet);
 col+=heat*vec3(.28,.117,.048)*exp(-length(xy-vec2(aspect*.54,.14))*2.2);
 vec2 sun=xy-vec2(.23*aspect,.21+.065*sin(travel));
 float light=length(sun);
 col+=ember*(.7*exp(-light*95.)+.16*exp(-light*10.)+.01/(.01+abs(sun.y)*10.+abs(sun.x)))*(1.-heat)*(1.-quiet);
 float r=max(.67,aspect*.56);
 vec2 p=vec2(xy.x,xy.y-(r+.13+rise*.69+phone*.16))/r;
 float d=length(p);
 float rim=abs(d-1.);
 float lit=.22+.78*smoothstep(-.95,.7,p.x);
 // The night side of a huge world overhead: plain dark, with a line of sunrise along its edge.
 if(d<1.)col=space+vec3(.40,.35,.32)*lit*exp(-rim*17.)*.42*(1.-quiet);
 col+=vec3(.93,.83,.75)*lit*(1.-quiet)*(.72*exp(-rim*250.)+.25*exp(-rim*46.)+.07*exp(-rim*10.));
 gl_FragColor=vec4(col,1.);
}
