'use strict';
const shaderHeader='#version 300 es\nprecision highp float;\nprecision highp int;\n';



const optics=`
uniform vec3 eye;
uniform mat3 basis;
uniform vec2 scale;
uniform float clockTime;

const float PI=3.14159265359;
const vec3 sun=vec3(-.783,.235,.576);
`;
const projectionVS=shaderHeader+`
out vec2 uv;
void main(){
 vec2 corner=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 uv=corner;
 gl_Position=vec4(corner*2.-1.,0.,1.);
}
`;
const attributes=`
layout(location=0) in vec3 xyz;
layout(location=1) in vec3 colour;
layout(location=2) in vec3 normal;
layout(location=3) in float kind;
uniform mat4 transform;
uniform vec3 low;
uniform vec3 extent;
`;
const worldVS=shaderHeader+attributes+optics+`
uniform int action;
out vec3 wp;
out vec3 paint;
out vec3 nn;
flat out int matID;
void main(){
 vec3 local=low+extent*xyz;
 vec3 p=(transform*vec4(local,1.)).xyz;
 int k=int(kind+.5);
 if(k==24){
  float drop=clamp(2.71-p.z,0.,1.65);
  p.y+=drop*drop*(.019*cos(2.03*clockTime-2.4*drop+p.x*4.)+.012*sin(1.4*clockTime+.6*drop));
 }
 if(k==19){
  float t=clockTime*1.5+p.y*.31+p.x*.4+p.z*.67;
  p.xy+=vec2(.033*sin(t),.024*cos(.82*t));p.z+=.026*sin(t*1.27);
 }
 if(k>=21&&k<=23){
  p.z+=.042*sin(clockTime*1.42)+.007*local.x*sin(clockTime*1.74);
  if(k==23){
   float f=smoothstep(2.23,5.63,local.x);
   p.x+=f*.14*sin(clockTime*3.5-local.x*3.2);
   p.z+=f*.119*sin(clockTime*3.6-local.x*3.);
  }
 }
 if(k==6){
  float w=min(.114,max(0.,local.z-.48)*.011);
  float wave=clockTime*1.56+.36*p.x+.428*p.y+1.83*sin(p.z*.459)+.61*sin(p.x*.683+clockTime*.612);
  w*=.76+.29*sin(clockTime*.843-.166*p.y);
  p.xy+=w*vec2(sin(wave)+.23*sin(3.88*wave),.58*cos(wave*1.5));
 }
 if(action==4){
  bool store=p.y<19.;
  float h=store?3.68:p.y<22.?3.04:3.19;
  float drop=clamp(h-p.z,0.,1.59);
  float sideways=store?p.y:p.x;
  float wave=.025*sin(2.11*clockTime+sideways*3.1-1.84*drop)+.011*cos(3.56*clockTime+sideways*4.7-1.3*drop);
  p.xy+=(store?vec2(-1.,.15):vec2(.17,-1.))*drop*drop*wave;
 }
 if(k==14)p.xy+=.004*vec2(sin(clockTime*12.+p.y),cos(clockTime*9.+p.x));
 if(action==1 || action==2){
  float q=action==1?0.:1.73;
  float dz=.023*sin(1.757*clockTime+q)+.017*cos(1.021*clockTime+q);
  p.z+=dz*(action==1?1.:1.57);
  p.x+=.021*cos(clockTime*.843+q);
 }
 wp=p;paint=colour;nn=mat3(transform)*normal;matID=k;
 vec3 camera=(p-eye)*basis;
 gl_Position=vec4(camera.xy/scale,camera.z*1.0002-.085,camera.z);
}
`;

const domeFS=shaderHeader+optics+`
in vec2 uv;
out vec4 frag;
float hills(float a,float n,float phase){
 float x=a*n+phase,i=floor(x),u=fract(x)-.5;
 return (.046+.027*cos(i*3.23+phase)+.03*sin(i*1.31))*(1.-2.9*u*u);
}
void main(){
 vec3 v=normalize(basis*vec3((uv*2.-1.)*scale,1.));
 float a=atan(v.x,v.y)/(2.*PI)+.5;
 float h=v.z+.043;
 vec3 c=mix(vec3(.861,.247,.087),vec3(.759,.161,.068),smoothstep(.0,.87,h));
 float r=length(v-normalize(vec3(-.887,.387,.302)));
 float w=max(.00056,fwidth(r));
 c=mix(c,vec3(1.,.747,.266),1.-smoothstep(.034-w*.55,.034+w*.55,r));
 if(h<.148){
  float farRidge=max(hills(a,22.,.23),hills(a,26.,.43));
  float nearRidge=max(hills(a,29.,.123),hills(a,32.,.795));
  c=mix(c,vec3(.245,.263,.176),1.-smoothstep(farRidge,farRidge+.002,h));
  c=mix(c,vec3(.096,.218,.178),1.-smoothstep(.72*nearRidge,.72*nearRidge+.002,h));
  // Tiny fans and stems traced in yellow on the far bank.
  float id=floor(a*293.);
  vec2 q=vec2((fract(a*293.)-.5)*.021,h-.01-.006*sin(id*3.3));
  float e=length(q*vec2(1.19,.97))-.002*cos(5.*atan(q.y,q.x+.000001));
  if((abs(q.x)<.00067&&q.y<0.)||e<.006)c=vec3(.717,.491,.185);
  if(h<.003)c=vec3(.844,.512,.181);
 }
 frag=vec4(c,1.);
}
`;
const seaFS=shaderHeader+optics+`
in vec2 uv;
out vec4 frag;
float wave(vec2 p){
 float strip=floor(p.y);
 vec2 q=vec2(fract(p.x+.5*strip+.054*sin(2.4*strip))-.5,fract(p.y)-.5);
 float y=q.y-.32+2.58*q.x*q.x;
 float w=max(.019,.65*length(fwidth(p)));
 return (1.-smoothstep(.032,.047+w,abs(y)))*(1.-smoothstep(.36,.475,abs(q.x)))*(1.-smoothstep(.25,.66,w));
}
void main(){
 vec3 v=basis*vec3((uv*2.-1.)*scale,1.);
 if(v.z>-.043*length(v)) discard;
 float t=-eye.z/v.z;
 vec2 p=eye.xy+v.xy*t;
 // Angular spacing at the far bank keeps the arcs legible at walking height.
 float angle=atan(v.x,v.y);
 vec2 q=vec2(angle*14.8+.47*eye.y,log(length(p-eye.xy)) * 11.4);
 q.x+=.033*sin(.82*p.y+clockTime*.85)+.058*clockTime;
 q.y+=.032*sin(1.3*p.x+.63*clockTime);
 float a=wave(q),b=wave(q+vec2(.5,.48));
 float glint=smoothstep(.33,.89,sin(2.2*p.y+.8*p.x+clockTime));
 vec3 c=mix(vec3(.055,.083,.21),vec3(.082,.177,.334),.44+.37*sin(q.y*6.283)+.14*cos(q.x*3.1415));
 c=mix(c,vec3(.918,.818,.631),.83*a);
 c=mix(c,vec3(.982,.663,.248),(.37+.54*glint)*b);
 frag=vec4(c,1.);gl_FragDepth=1.0001-.0425/t;
}
`;
// Parallel light from above the water. Each animated figure gets a square
// in the depth texture with a local origin, so the penumbra stays fine at walking distance.
const actorLight=`
const vec2 slope=vec2(.99,1.26);
vec3 projection(vec3 rel){
 return vec3((rel.xy+slope*(rel.z-.87))/1.98,(.86-rel.z)/1.6);
}
`;
const fixedSun=`
vec3 impression(vec3 p){
 return vec3((p.xy+p.z*slope-vec2(16.))/17.,(7.-p.z)/10.);
}
`;
const impressionVS=shaderHeader+attributes+actorLight+fixedSun+`
void main(){
 vec3 p=(transform*vec4(low+extent*xyz,1.)).xyz;
 gl_Position=vec4(impression(p),1.);
}
`;
const shadeVS=shaderHeader+actorLight+`
layout(location=0) in vec3 xyz;
uniform mat4 transform;
uniform vec3 origin;
void main(){
 gl_Position=vec4(projection((transform*vec4(xyz,1.)).xyz-origin),1.);
}
`;
const shadeFS=shaderHeader+`void main(){}`;
const worldFS=shaderHeader+optics+actorLight+fixedSun+`
in vec3 wp;
in vec3 paint;
in vec3 nn;
flat in int matID;
uniform sampler2D sailArt, grain;
uniform vec3 hero;
uniform vec3 figures[6];
uniform highp sampler2DShadow silhouettes;
uniform highp sampler2DShadow harbourShade;
float shadeAt(vec3 point){
 vec3 q=impression(point)*.5+.5;
 if(min(q.x,q.y)<.001||max(q.x,q.y)>.999)return 0.;
 return 1.-texture(harbourShade,vec3(q.xy,q.z-.0017));
}
float castShade(vec3 point,float bias) {
 float density=0.;
 for(int i=0;i<6;i++){
  vec3 rel=point-figures[i];
  if(max(abs(rel.x),abs(rel.y))>3.42 || rel.z>2.1)continue;
  vec3 coord=projection(rel);
  if(max(abs(coord.x),abs(coord.y))>.988)continue;
  vec2 q=(vec2(float(i%3),float(i/3))+.5+coord.xy*.5)/vec2(3.,2.);
  float z=coord.z*.5+.5-bias;
  vec2 d=vec2(.00083,.00037);
  float visibility=texture(silhouettes,vec3(q+d,z))+texture(silhouettes,vec3(q-d,z))
    +texture(silhouettes,vec3(q+vec2(d.y,-d.x),z))+texture(silhouettes,vec3(q+vec2(-d.y,d.x),z));
  density=max(density,1.-.25*visibility);
 }
 return density;
}
out vec4 frag;
const vec3 ink=vec3(.153,.065,.068), cream=vec3(.985,.854,.605),gold=vec3(1.,.721,.229),red=vec3(.797,.16,.073);
float stripe(float v,float w){
 float aa=max(.0001,fwidth(v));
 return (1.-smoothstep(w,w+.59*aa,abs(fract(v+.5)-.5)))*(1.-smoothstep(.25,.72,aa));
}
float petals(vec2 t){
 vec2 p=fract(t)-.5; float r=length(p);
 float a=atan(p.y,p.x+.00001);
 float f=smoothstep(.022,.036,r)*(1.-smoothstep(.124,.172,r-.056*cos(6.*a)));
 return max(f,1.-smoothstep(.024,.054,r))*(1.-smoothstep(.075,.35,length(fwidth(t))));
}
void main(){
 int m=matID;
 if(m>=19){
  if((m==19||m==20)&&hero.x>0.){
   vec3 line=hero+vec3(0.,0.,1.)-eye;
   float f=clamp(dot(wp-eye,line)/max(.0001,dot(line,line)),0.,1.);
   if(length(wp-eye-f*line)<.65&&f<.98)discard;
  }
  vec3 col=paint;
  if(m==21)col=texture(sailArt,paint.rg).rgb;
  frag=vec4(col,1.);return;
 }
 vec3 n=normalize(nn);
 vec3 normal=abs(n);
 float d=distance(eye,wp);
 float l=dot(paint,vec3(.28,.56,.16));
 float light=dot(n,sun);
 float s=.77+.15*smoothstep(-.15,-.06,light)+.10*smoothstep(.43,.47,light);
 vec2 uv=normal.z>.661?wp.xy:(normal.x>normal.y?wp.yz:wp.xz);
 vec3 speck=texture(grain,uv*.67).rgb-.5;
 float stain=texture(grain,uv*.116).g-.5;
 float k=clamp(1.56*l+.068+stain*.15,.0,1.);
 vec3 c=mix(ink,vec3(.98,.678,.237),k);
 if(m==1||m==12){
  c=mix(vec3(.701,.241,.153),vec3(.926,.428,.302),smoothstep(.04,.6,wp.z));
  c+=stain*.09+speck.g*.036;
  if(m==12)c=vec3(.725,.331,.179);
  c*=mix(vec3(1.),vec3(.694,.499,.601),shadeAt(wp));

  float r=8.;
  for(int i=0;i<6;i++)r=min(r,length((wp.xy-figures[i].xy)*vec2(2.85,3.18)));
  c*=.63+.37*smoothstep(.08,1.36,r);
  s=1.;
 }else if(m==2){
  c=mix(vec3(.254,.099,.036),vec3(.958,.666,.277),k);
  c=mix(c,ink,.56*stripe(wp.z*4.8+.073*sin(uv.x*7.),.033));
 }else if(m==3 || m==16){
  c=mix(vec3(.108,.05,.051),vec3(.736,.268,.097),k);
  if(m==16){
   c=mix(vec3(.096,.06,.083),vec3(.411,.172,.049),k);
   c=mix(c,gold,.91*stripe(wp.z*2.25,.049));
   if(wp.z>1.84&&wp.z<2.18)c=mix(c,red,.88);
   c=mix(c,gold,petals(uv*2.25));
  }else{
   c=mix(c,gold*.92,stripe(wp.z*1.6,.012)*.66);
   c+=.027*sin(98.*uv.x+sin(uv.y*6.));
  }
 }else if(m==4){
  c=mix(vec3(.35,.101,.072),vec3(.93,.41,.206),k);
  c+=.075*speck.g;
 }else if(m==5){
  c=mix(vec3(.594,.254,.051),vec3(.993,.728,.266),.18+.8*k);
  float across=abs(n.x)>abs(n.y)?wp.y:wp.x;
  c=mix(c,ink,.45*stripe(across*10.+.097*sin(15.*wp.z),.039));
  c=mix(c,cream,.62*stripe(wp.z*4.7,.039));
 }else if(m==6){
  vec3 lineToPlayer=hero+vec3(0.,0.,1.)-eye;
  float u=clamp(dot(wp-eye,lineToPlayer)/max(.001,dot(lineToPlayer,lineToPlayer)),0.,1.);
  if((d<(hero.x>0.?2.48:1.08) && wp.z>eye.z-1.6)||(hero.x>0.&&length(wp-eye-u*lineToPlayer)<.58))discard;
  c=mix(vec3(.025,.128,.114),vec3(.124,.386,.194),smoothstep(.098,.52,k));
  c=mix(c,vec3(.614,.628,.17),smoothstep(.467,.954,k));
  c=mix(c,vec3(.975,.685,.175),.29*stripe((uv.x+.36*uv.y)*9.,.014));
  s=.9+light*.137;
 }else if(m==7){
  c=mix(vec3(.814,.483,.259),vec3(1.,.894,.679),k);
  if(normal.z<.35){
   float frieze=wp.z-3.07;
   float line=stripe(frieze*1.17+.5,.013)+stripe(frieze*1.17+.448,.008);
   c=mix(c,red,clamp(.82*line+petals(vec2(uv.x*1.9,frieze*1.17+.5)),0.,1.));
  }
 }else if(m==8 || m==14){
  c=mix(vec3(.89,.397,.025),vec3(1.,.894,.424),k);
  if(m==14)c=vec3(1.,.93,.596);
 }else if(m==10||m==17){
  bool scarlet=paint.r>1.43*paint.g&&paint.r>paint.b;
  bool blue=paint.b>paint.r*1.045;
  c=(m==17)?cream:(scarlet?red:blue?vec3(.059,.148,.336):l>.48?cream:vec3(.096,.338,.253));
  c*=.767+.287*k;
  float freq=m==17?.71:3.8;
  vec2 t=uv*freq; t.x+=.5*floor(t.y);
  float f=petals(t)+.7*stripe(uv.y*freq*.5,.019);
  c=mix(c,(m==17||(!blue&&!scarlet&&l>.48))?red:gold,min(1.,f));
 }else if(m==11){
  c=mix(vec3(.29,.071,.043),vec3(.919,.331,.13),k);
  c=mix(c,cream,.863*stripe(wp.z*6.,.026));
 }else if(m==13){
  c=mix(vec3(.247,.257,.338),vec3(.714,.441,.23),.4+.38*sin(uv.x*7.));
 }else if(m==15||m==18){
  // Three pigment values sit over the rounded form. The brightest stripe
  // follows the rim of the silhouette as it turns, like the edge of a gold leaf.
  vec3 V=normalize(eye-wp),L=normalize(vec3(-slope,1.));
  if(dot(n,V)<0.) n=-n;
  float incidence=dot(n,L);
  float shade=castShade(wp,.0028+.002*(1.-abs(incidence)));
  float direct=(1.-shade)*smoothstep(-.18,.08,incidence);
  float bright=(1.-shade)*smoothstep(.45,.66,incidence);
  float ambient=.77+.072*n.z+.057*dot(n,normalize(vec3(.4,-1.,.12)));
  float rim=smoothstep(.68,.96,1.-max(0.,dot(n,V)))*smoothstep(-.2,.64,incidence);
  float glint=pow(max(0.,dot(n,normalize(V+L))),20.)*(1.-shade);
  float metal=smoothstep(.66,.95,paint.r)*smoothstep(.43,.72,paint.g)*(1.-smoothstep(.32,.67,paint.b));
  c=paint*vec3(.97,.95,1.03)*ambient;
  c+=paint*vec3(1.,.93,.8)*(.207*direct+.116*bright+.115*max(0.,incidence)*(1.-shade));
  c+=vec3(1.,.71,.31)*(rim*.16+glint*(.044+.36*metal));
  c+=vec3(.075,.027,.01)*max(0.,-n.z);
  // Keep the warmth of reflected light on skin, with softer changes in value
  // across cheeks and eyelids than on gold, painted wood or dyed fabric.
  float skinTone=smoothstep(.09,.26,paint.r-paint.g)*(1.-smoothstep(.46,.65,paint.g))*(1.-smoothstep(.42,.60,paint.r-paint.g));
  float face=m==18?1.:0.;
  float wrap=smoothstep(-.76,.97,incidence);
  vec3 warm=paint*mix(vec3(.776,.712,.727),vec3(1.254,1.16,1.052),wrap*(1.-shade*.55));
  warm+=vec3(.056,.021,.011)*smoothstep(.14,.85,n.z+.2)+vec3(.083,.04,.012)*rim;
  c=mix(c,warm,(.4+.48*face)*skinTone);
  if(m==18)c+=paint*vec3(.059,.05,.034)*(1.-metal);
  c=mix(c,paint*(.91+.15*direct),.44);
  // Keep the warm ochre midtone visible in the shade of the carved roof.
  float flesh=smoothstep(.10,.21,paint.r-paint.g)*(1.-smoothstep(.46,.66,paint.g))*(1.-smoothstep(.48,.58,paint.r-paint.g));
  c=mix(c,c*vec3(1.15,.972,.85)+vec3(.017,.008,0.),flesh);
  c*=mix(vec3(1.05,1.,.982),vec3(.934,.869,.902),shadeAt(wp));
  s=1.;
 }else{
  c=mix(c,paint,.21);
 }
 c*=s+speck.g*.066+speck.r*.04+stain*.067;
 if(m==3||m==4||m==7)c*=mix(vec3(1.),vec3(.79,.67,.73),shadeAt(wp));
 if(m!=15&&m!=18&&wp.z<2.85&&m!=6&&m!=12)c*=mix(vec3(1.),vec3(.203,.252,.529),castShade(wp,.0016));
 c=mix(c,vec3(.641,.442,.269),.28*smoothstep(28.,132.,d));
 frag=vec4(c,m==18?.31:m==15?.65:1.);
}
`;
const finishFS=shaderHeader+`
in vec2 uv;
uniform highp sampler2D depthMap;
uniform sampler2D colourMap,grain;
uniform vec2 pixel;
out vec4 frag;
float value(vec3 p){return dot(p,vec3(.265,.593,.142));}
float z(vec2 p){return 1.0001-texture(depthMap,p).r;}
void main(){
 vec2 u=vec2(pixel.x,0.),v=vec2(0.,pixel.y);
 vec4 surface=texture(colourMap,uv);
 vec3 c=surface.rgb;
 float portrait=1.-smoothstep(.36,.61,surface.a);
 float human=1.-smoothstep(.72,.91,surface.a);
 float f=z(uv);float l=z(uv-u),r=z(uv+u),b=z(uv-v),t=z(uv+v);
 float contour=max(abs(l+r-2.*f),abs(b+t-2.*f))/f;
 float edge=smoothstep(.011,.081,contour);
 float sheen=max(abs(value(texture(colourMap,uv-u).rgb-texture(colourMap,uv+u).rgb)),abs(value(texture(colourMap,uv-v).rgb-texture(colourMap,uv+v).rgb)));
 vec3 fibre=texture(grain,gl_FragCoord.xy/vec2(textureSize(grain,0))).rgb;
 float mottle=texture(grain,gl_FragCoord.xy*.00167).g-.5;
 float fine=fibre.r-.5;
 vec3 ink=vec3(.155,.064,.119);
 float stroke=max((.74-.22*portrait)*edge,(.38-.23*portrait-.04*human)*smoothstep(.143,.452,sheen));
 float tooth=1.-.31*human-.33*portrait;
 c=mix(c,ink,stroke*(.936+.24*fine));
 c+=tooth*(.168*fine+.104*(fibre.g-.5)+.096*mottle);
 c=mix(c,vec3(.997,.79,.341),.39*tooth*smoothstep(.896,.99,fibre.r+.39*(fibre.g-.5)));
 c*=1.-.136*dot(uv-.5,uv-.5);
 frag=vec4(c,1.);
}
`;
