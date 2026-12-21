'use strict';
const shaderHeader='#version 300 es\nprecision highp float;\nprecision highp int;\n';



const optics=`
uniform vec3 eye;
uniform mat3 basis;
uniform vec2 scale;
uniform float clockTime;
uniform sampler2D vault;
const float PI=3.14159265359;
const vec3 sun=vec3(-.783,.235,.576);
vec2 sphereUV(vec3 d){
 return vec2(.5+atan(d.x,d.y)/(2.*PI),.5-asin(clamp(d.z,-1.,1.))/PI);
}
vec3 haze(vec3 c,float d,vec3 ray){
 float t=min(.87,1.-exp(-max(d-11.,0.)*.0042));
 vec3 h=mix(vec3(.62,.711,.739),vec3(.933,.882,.789),pow(max(0.,dot(ray,sun)),8.));
 return mix(c,h,t);
}
`;
const shadowMath=`
vec3 lightPoint(vec3 p){
 vec3 q=p-vec3(15.,15.,3.);
 return vec3(dot(q,vec3(.2879,.9577,0.))/21.,dot(q,vec3(-.552,.166,-.817))/19.,-dot(q,vec3(-.783,.235,.576))/46.);
}
`;
const projectionVS=shaderHeader+`
out vec2 uv;
void main(){
 vec2 corner=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 uv=corner;
 gl_Position=vec4(corner*2.-1.,0.,1.);
}
`;
const domeFS=shaderHeader+optics+`
in vec2 uv;
out vec4 frag;
uniform int inPano;
void main(){
 vec3 ray=normalize(basis*vec3((uv*2.-1.)*scale,1.));
 vec2 co=sphereUV(ray);
 if(inPano==0)co.y=min(.4997,co.y);
 vec3 colour=texture(vault,co).rgb;
 if(inPano==1){
  // Limit the correction at fine rigging, high-contrast branches and horizon edges.
  vec2 pixel=1./vec2(textureSize(vault,0));
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec3 blur=(texture(vault,co+dx).rgb+texture(vault,co-dx).rgb+texture(vault,co+dy).rgb+texture(vault,co-dy).rgb)*.25;
  vec3 detail=colour-blur;
  colour+=clamp(detail,-.061,.061)*(.53-.38*smoothstep(.07,.26,length(detail)));
 }
 frag=vec4(colour,1.);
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
const shadowVS=shaderHeader+attributes+shadowMath+`
void main(){
 vec3 p=(transform*vec4(low+extent*xyz,1.)).xyz;
 gl_Position=vec4(lightPoint(p),1.);
}
`;
const shadowFS=shaderHeader+`void main(){}`;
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
const worldFS=shaderHeader+optics+shadowMath+`
in vec3 wp;
in vec3 paint;
in vec3 nn;
flat in int matID;
uniform int mirrored;
uniform sampler2D sand;
uniform sampler2D teak;
uniform sampler2D roof;
uniform sampler2D rock;
uniform sampler2D grain;
uniform highp sampler2D depthMap;
uniform sampler2D earth;
uniform sampler2D skyAccess;
uniform sampler2D wetMirror;
uniform vec2 invFrame;
vec2 gridTap(vec2 co,float layer){
 vec2 origin=vec2(mod(layer,10.),floor(layer*.1));
 return textureLod(skyAccess,(origin+co)*.1,0.).rg;
}
vec2 skylight(vec3 pos){
 vec3 p=vec3(pos.x*12.-40.,pos.y*12.,pos.z*12.-.5);
 if(p.x<.01||p.x>319.99||p.y<.01||p.y>359.99||p.z>95.)return vec2(.89,1.);
 vec2 co=clamp(p.xy,vec2(.51),vec2(319.49,359.49))/vec2(320.,360.);
 float h=clamp(p.z,0.,94.99);
 return mix(gridTap(co,floor(h)),gridTap(co,floor(h)+1.),fract(h));
}
vec3 dampLight(vec3 V,vec2 ripples){
 vec2 a=gl_FragCoord.xy*invFrame;
 vec2 q=clamp(a+ripples,vec2(.002),vec2(.998));
 vec3 bounce=texture(wetMirror,q).rgb;
 vec3 hazeSky=texture(vault,sphereUV(reflect(-V,vec3(0.,0.,1.)))).rgb;
 return mix(bounce,hazeSky,.203);
}
uniform vec2 shadowStep;
out vec4 frag;
float shadow(vec3 p,vec3 N,float L){
 vec3 v=lightPoint(p+N*.015)*.5+.5;
 if(min(v.x,v.y)<.002 || max(v.x,v.y)>.998)return 1.;
 float a=0.;
 float d=v.z-(.000105+.00018*(1.-L));
 for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++){
  vec2 off=vec2(float(i),float(k))*1.17;
  a+=step(d,texture(depthMap,v.xy+off*shadowStep).r);
 }
 return a/9.;
}
float underCover(vec3 p){
 vec2 e=abs(p.xy-vec2(18.375,14.1875));
 float roofed=(1.-smoothstep(3.24,4.59,e.x))*(1.-smoothstep(4.31,5.34,e.y))*(1.-smoothstep(3.54,4.09,p.z));
 float inner=smoothstep(17.37,17.84,p.x);
 return 1.-roofed*(.214+.51*inner);
}
void main(){
 if(mirrored==1 && wp.z<-.021)discard;
 if(mirrored==2 && wp.z<.935)discard;
 vec3 toEye=eye-wp;
 float d=max(.0002,length(toEye));
 vec3 V=toEye/d;
 vec3 face=cross(dFdx(wp),dFdy(wp));
 vec3 N=face*inversesqrt(max(dot(face,face),1e-19));
 if(dot(N,V)<.0)N=-N;
 vec3 a=abs(N);
 vec2 tc=(a.z>.687)?wp.xy:((a.x>a.y)?wp.yz:wp.xz);
 float grit=texture(grain,tc*.754).r;
 float mottled=texture(grain,tc*.121).g;
 float grainy=.78+.28*grit+.16*mottled;
 vec3 base=paint;
 int id=matID;
 if(id==14){frag=vec4(1.,.79+.1*sin(clockTime*16.+wp.y),.27,1.);return;}
 if(id==13){
  vec2 co=vec2(wp.x,30.-wp.y)/30.;
  vec2 g=texture(grain,wp.xy*vec2(.093,.107)+vec2(.0,clockTime*.006)).gb-.5;
  // Estimate the colour of submerged clay from the surrounding bank.
  vec3 rim=textureLod(sand,co,6.0).rgb;
  vec3 bed=vec3(.48,.281,.162)*(.832+.264*mottled);
  float light=clamp((rim.g-.075)*4.6,.22,1.0);
  vec3 floorColor=mix(rim*1.14,bed*light,.65);
  float F=.124+.780*pow(1.-clamp(abs(V.z),0.,1.),3.1);
  vec3 reflected=dampLight(V,g*.012);
  float gloss=pow(max(0.,dot(reflect(-V,normalize(vec3(g*.049,1.))),sun)),88.);
  frag=vec4(haze(mix(floorColor*.689,reflected,F)+gloss*.295*vec3(1.,.91,.774),d,-V),1.);
  return;
 }
 if(id==1){
  vec2 q=vec2(wp.x,30.-wp.y)/30.;
  vec3 c=texture(sand,q).rgb;
  c*=.876+.248*grit;
  // Contact darkening under the new goods using the baked sky grid.
  vec2 skyFloor=skylight(wp+vec3(0.,0.,.085));
  c*=mix(.69,1.,smoothstep(.12,.68,skyFloor.g));
  c*=.94+.12*texture(grain,tc*.431).g;
  c=clamp((c-.25)*1.064+.25,0.,1.);
  // Fine relief in the soil is distinct from the light baked into the bank.
  vec3 loam=texture(earth,wp.xy*vec2(.753,.91)).rgb;
  c*=.886+.36*loam.g;
  if(mirrored==0){
   float shore=1.-smoothstep(.02,.8,wp.z);
   float wet=max(shore,.42*(1.-smoothstep(.241,.43,mottled)));
   float fres=.028+.66*pow(1.-clamp(dot(V,N),0.,1.),4.11);
   vec3 bounce=dampLight(V,vec2(grit-.5,mottled-.5)*.078);
   c=mix(c,bounce,wet*fres*.717);
   c+=vec3(.098,.092,.083)*pow(max(dot(normalize(N+vec3(.104*(grit-.5),.15*(mottled-.5),0.)),normalize(sun+V)),0.),68.)*wet;
  }
  frag=vec4(haze(c,d,-V),1.);return;
 }
 if((id==10||id==11||id==2||id==0)&&dot(nn,nn)>.04){
  vec3 smoothN=normalize(nn);
  if(dot(smoothN,V)<0.)smoothN=-smoothN;
  if(dot(smoothN,N)>.57)N=normalize(mix(N,smoothN,id==2?.52:.873));
 }
 if(id==2||id==3){
  vec3 wood=texture(teak,tc*vec2(1.16,.58)).rgb;
  base=mix(base,wood,id==2?.427:.497)*(.872+.21*mottled);
 }else if(id==4||id==11){
  base=mix(base,texture(rock,tc*1.2).rgb,.442)*.898;
 }else if(id==5){
  vec3 thatch=texture(roof,vec2((wp.x+wp.y)*.93,-wp.z*.61)).rgb;
  base=mix(base,thatch,.765)*vec3(.865,.812,.794);
 }else if(id==6){
  base*=.84+.164*grit+.17*mottled;
 }else if(id==7){
  base*=.685+.497*mottled+.119*grit;
 }else if(id==12){
  base=mix(texture(earth,tc*.133).rgb,base,.395)*.92;
 }
 // Wind-driven staining at the plinth and the hull waterline.
 if(id==7||id==4||id==3||id==11){
  float ground=id==7?1.462:(id==4?1.002:wp.x<7.7?.04:1.26);
  float edge=wp.z-ground;
  float streak=texture(grain,vec2(tc.x*.409,wp.z*.044)).g;
  float dirt=1.-smoothstep(-.145,.17,edge-.406*streak+.045*mottled);
  if(id!=3||wp.z<1.81)base*=1.-vec3(.23,.323,.37)*dirt;
  if(id==7)base*=.91+.16*streak;
  if(id==4||id==11){float pin=texture(grain,tc*1.78).r; base*=.762+.391*pin+.095*grit;}
 }
 if(id==10){
  vec2 fibres=texture(grain,tc*vec2(6.,.812)).rg;
  base*=.865+.134*(fibres.x+fibres.y);
 }
 vec3 H=normalize(sun+V);
 float L=max(dot(sun,N),0.);
 float lambert=id==6?mix(.33,abs(dot(N,sun)),.67):L;
 float direct=shadow(wp,N,lambert);
 float room=underCover(wp);
 vec2 cover=skylight(wp+N*.105);
 float localAO=smoothstep(.246,.838,cover.g);
 float wide=.51+.49*smoothstep(.162,.942,cover.r);
 float shade=mix(.52,1.,localAO);
 // Warmer light returned by the soil near the shaded plaster.
 float ambient=(.585+.147*N.z)*mix(room,wide,.76)*shade;
 if(id==6)ambient=mix(ambient,.592*wide,.38);
 vec3 c=base*(ambient*vec3(.935,.96,1.043)+(.52*lambert+.075)*direct*vec3(1.12,1.01,.873));
 float front=(1.-smoothstep(.08,.6,abs(wp.x-17.284)))*(1.-smoothstep(3.5,4.5,abs(wp.y-14.18)));
 if(id==7)c+=base*vec3(.303,.212,.122)*(.63+.48*mottled)*front*(.34+.66*localAO);
 if(id==3||id==0)c+=base*vec3(.079,.045,.023)*front;
 if(id==6){
  c*=vec3(.91,.90,.882);
  c+=base*vec3(.29,.25,.092)*pow(max(dot(-V,sun),0.),3.)*direct;
 }
 c*=.91+.09*localAO;
 c+=vec3(.041,.016,.006)*base*(1.-cover.r)*localAO;
 
 float flame=1.-smoothstep(.06,.91,length(vec3(wp.x-16.84,abs(wp.y-14.191)-1.09,wp.z-2.32)));
 c+=flame*(.121+.013*sin(clockTime*9.))*vec3(1.,.462,.11);
 float market=(1.-smoothstep(2.4,5.5,abs(wp.x-21.69)))*(1.-smoothstep(1.1,3.1,abs(wp.y-24.6)));
 c+=base*market*vec3(.21,.158,.103);
 c*=grainy;
 if(wp.x>17.6 && wp.x<21.20 && wp.z<4.1 && abs(wp.y-14.185)<3.82)c*=vec3(.746,.654,.542);
 float spec=pow(max(0.,dot(N,H)),id==8?48.:22.);
 c+=spec*(id==8?.73:id==6?.133:id==3?.093:.043)*direct;
 c=c*(1.045-.035*c);
 if(id==12)c=haze(c,d*2.,-V);
 frag=vec4(haze(c,d,-V),1.);
}
`;
const waterFS=shaderHeader+optics+`
uniform sampler2D mirroredScene;
uniform sampler2D grain;
in vec2 uv;
out vec4 frag;
float waterNoise(vec2 coord){return texture(grain,coord).b;}
const float waterline[61]=float[61](4.41446, 4.38006, 4.37861, 4.41394, 4.48688, 4.59795, 4.74509, 4.92336, 5.12545, 5.34097, 5.55958, 5.77184, 5.97016, 6.1494, 6.30687, 6.44125, 6.56432, 6.66148, 6.71837, 6.73618, 6.72107, 6.67825, 6.61684, 6.54551, 6.47453, 6.41329, 6.37163, 6.35602, 6.37367, 6.42708, 6.52107, 6.65555, 6.83061, 7.04584, 7.30012, 7.59177, 7.91236, 8.19399, 8.42704, 8.60976, 8.74164, 8.82357, 8.85688, 8.84578, 8.7973, 8.71806, 8.61477, 8.49636, 8.36986, 8.24158, 8.11687, 8.00001, 7.89417, 7.80144, 7.72325, 7.66188, 7.61589, 7.58701, 7.57379, 7.57772, 7.59626);
float shoreAt(float y){
 float t=clamp(y*2.,.0,59.99);
 return mix(waterline[int(t)],waterline[int(t)+1],fract(t));
}
float heightAt(vec2 p,float time){
 float head=sin(2.54*p.x-.672*p.y-time*2.33+.48*sin(p.y*.92))*.017;
 float roll=cos(5.81*p.x+1.363*p.y-time*3.83)*.0091;
 float crossChop=sin(p.y*6.271+p.x*1.67+time*2.91)*.004;
 return head+roll+crossChop;
}
float hullDistance(vec2 p,vec2 pivot,vec2 side,vec2 radius){
 vec2 local=p-pivot;
 return length(vec2(dot(local,side),dot(local,vec2(-side.y,side.x)))/radius);
}
void main(){
 vec3 v=basis*vec3((uv*2.-1.)*scale,1.);
 if(v.z>-.00001)discard;
 float t=-eye.z/v.z;
 if(t>407.)discard;
 vec2 point=eye.xy+v.xy*t;
 float tide=heightAt(point,clockTime)*(1.-smoothstep(8.,27.,t));
 t=(tide-eye.z)/v.z;
 point=eye.xy+v.xy*t;
 vec2 k=point*.083;
 float T=clockTime;
 float fade=1.-smoothstep(16.,130.,t);
 float x=waterNoise(k*vec2(.77,2.08)+vec2(.027*T,.009*T))-.5;
 float y=waterNoise(k.yx*vec2(.57,1.89)-vec2(.02*T,.013*T))-.5;
 float z=waterNoise(k*vec2(3.316,7.539)+vec2(.012*T,.027*T))-.5;
 vec2 drift=(vec2(x,y)+vec2(z*.39,-z*.54))*fade;
 float shoal=shoreAt(point.y)-point.x;
 float foamRange=abs(shoal+tide*3.73);
 float lightRoll=cos(2.54*point.x-.672*point.y-T*2.33+.48*sin(point.y*.92)+1.57*y);
 float lateral=sin(1.154*point.x+1.882*point.y-T*1.294+.58*sin(point.x*1.958));
 float strength=1.-smoothstep(6.,24.,t);
 vec2 slope=drift*vec2(.297,.372)+vec2(-.035,.009)*lightRoll*strength+vec2(.012,.019)*lateral*strength;
 vec3 N=normalize(vec3(slope,1.));
 vec3 R=normalize(v);
 vec3 refl=reflect(R,N);
 float fr=.061+.94*pow(1.-clamp(dot(-R,N),0.,1.),3.95);
 vec2 coord=clamp(uv+slope*vec2(.091,.285),vec2(.003),vec2(.997));
 vec3 mirroredColour=texture(mirroredScene,coord).rgb;
 vec3 environment=texture(vault,sphereUV(refl)).rgb;
 vec3 mirror=mix(mirroredColour,environment,.09);
 vec3 deep=mix(vec3(.092,.217,.21),vec3(.325,.396,.334),.32+.29*(x+y)+.34*smoothstep(4.,32.,t));
 float brackish=1.-smoothstep(.0,1.94,shoal+.154*y);
 deep=mix(deep,vec3(.302,.281,.177),.71*brackish);
 float hull=min(hullDistance(point,vec2(5.682,17.269),vec2(.8703,-.49253),vec2(.619,2.775)),
                hullDistance(point,vec2(3.004,10.919),vec2(.32952,-.94415),vec2(.367,2.467)));
 float shadowHull=1.-smoothstep(.96,1.61,hull);
 vec3 colour=mix(deep,mirror,clamp(fr*.826+.118,.08,.92));
 colour*=1.-.341*shadowHull;
 float wash=(1.-smoothstep(.012,.17,foamRange))*smoothstep(-.135,.298,z+y*.58);
 float eddy=(1.-smoothstep(.0,.132,abs(hull-1.061-.055*x)))*smoothstep(.012,.325,z-.17*y);
 colour=mix(colour,vec3(.87,.865,.78),.52*wash+.23*eddy);
 
 colour+=vec3(1.,.933,.748)*min(.706,1.312*pow(max(0.,dot(refl,sun)),271.));
 float glitter=pow(max(0.,dot(refl,sun)),33.);
 colour+=vec3(1.,.93,.785)*glitter*(.155+.297*smoothstep(.026,.326,x+.43*z));
 colour+=z*.026*fade;
 gl_FragDepth=1.0001-.0425/t;
 frag=vec4(haze(colour,t,R),1.);
}
`;
if(typeof module!=='undefined')module.exports={domeFS,worldVS,worldFS,shadowVS,shadowFS,projectionVS,waterFS};

