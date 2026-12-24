varying vec3 surface,normalEye,view;
uniform float epoch,kind,turn;
void main(){
 vec3 n=normalize(normalEye),eye=normalize(view);
 float r=1.-clamp(dot(n,eye),0.,1.);
 vec3 l=normalize(vec3(.78,.63,-.27+.26*step(1.,kind)));
 float lit=dot(n,l);
 vec3 p=normalize(surface);
 vec2 xy=vec2(atan(p.x,p.z)+turn+epoch*.023,asin(p.y));
 float rock=fbm(xy*5.+fbm(xy*9.)*.9);
 float fine=fbm(xy*60.+rock*9.);
 float band=fbm(vec2(xy.x*1.8,xy.y*28.+rock*4.));
 float high=rock*.3+.48*band+.22*fine;
 vec3 soil=vec3(.65,.54,.49)*high;
 if(kind==1.)soil=vec3(.36,.37,.44)*(.5*rock+fine);
 if(kind==2.)soil=vec3(.66,.69,.74)*(.24+1.2*band);
 if(kind==3.)soil=vec3(.87,.83,.79)*(.64+.6*high);
 float shade=smoothstep(-.23,.92,lit+high*.18);
 vec3 col=space+soil*(shade+.073);
 float edge=pow(r,4.)*.72+pow(r,14.);
 col+=mix(ember,flare,shade)*edge*(.28+shade*.74);
 if(kind>3.5)col=space+pow(r,9.)*max(0.,lit)*flare;
 gl_FragColor=vec4(col,1.);
}
