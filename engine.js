'use strict';
function Harbour(canvas,gl) {
 const meshes=[],textures={};
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
 let rain=null,lastWet=-100,rainYaw=-99,rainPitch=99,reflection=null,shadows=null,sky=null,world=null,water=null,shadow=null,ready=false,lastMirror=-100;
 function program(vertex,fragment){
  const id=gl.createProgram();
  for(let pair of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(pair[0]);gl.shaderSource(sh,pair[1]);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh)||'A graphics shader failed to compile');
   gl.attachShader(id,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(id);
  if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(id)||'Could not link a shader');
  const uniforms={};
  for(let i=0;i<gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS);i++){
   const n=gl.getActiveUniform(id,i).name;uniforms[n]=gl.getUniformLocation(id,n);
  }
  return {id,l:uniforms};
 }
 sky=program(projectionVS,domeFS);
 const empty=gl.createVertexArray();
 function texture(source,wrap=false){
  const id=gl.createTexture(),t=gl.TEXTURE_2D;
  const maxSide=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if(Math.max(source.width,source.height)>maxSide){
   const copy=document.createElement('canvas'),r=maxSide/Math.max(source.width,source.height);
   copy.width=Math.floor(source.width*r);copy.height=Math.floor(source.height*r);
   const ctx=copy.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(source,0,0,copy.width,copy.height);source=copy;
  }
  gl.bindTexture(t,id);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(t,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(t,gl.TEXTURE_WRAP_S,wrap||source.width===source.height*2?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(t,gl.TEXTURE_WRAP_T,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
  if(aniso&&source.width===source.height&&source.width>=1024){
   gl.texParameterf(t,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  gl.generateMipmap(t);
  return id;
 }
 function target(w,h,depthOnly){
  const fb=gl.createFramebuffer(),tex=gl.createTexture(),t=gl.TEXTURE_2D;
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindTexture(t,tex);
  gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,depthOnly?gl.NEAREST:gl.LINEAR);
  gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,depthOnly?gl.NEAREST:gl.LINEAR);
  let rb=null
  if(depthOnly) {
   gl.texImage2D(t,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,t,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  }else{
   gl.texImage2D(t,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,tex,0);
   rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  }
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("A render target is unavailable");
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(t,null);
  return {fb,tex,w,h,rb};
 }
 function attach(m,v,ix,items){
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);const b=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  for(const [i,n,type,norm,off] of [[0,3,gl.UNSIGNED_SHORT,true,0],[1,3,gl.UNSIGNED_BYTE,true,7],[2,3,gl.BYTE,true,10],[3,1,gl.UNSIGNED_BYTE,false,6]]){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,norm,16,off)
  }
  const idx=gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  if(m.id.startsWith('Lengths |'))for(const piece of items)piece.action=4;
  meshes.push({...m,items,vao,small:/Knotted|Black pepper|Dried ginger|Coiled hawser|Coir \||Sills \||Eaves|Lintel|Brass cup|Adze|Loose husks/.test(m.id)});
 }
 function bind(p,n,id,i){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,id);gl.uniform1i(p.l[n],i)
 }
 function sceneProgram(p,eye,axes,scale,clock){
  gl.useProgram(p.id);
  if(p.l.eye)gl.uniform3fv(p.l.eye,eye);
  gl.uniformMatrix3fv(p.l.basis,false,axes);gl.uniform2fv(p.l.scale,scale);
  if(p.l.clockTime)gl.uniform1f(p.l.clockTime,clock);
 }
 function drawScene(p,eye,axes,scale,reflected,lightPass){
  for(const m of meshes){
   if((lightPass||reflected)&&m.small)continue;
   if((lightPass||reflected)&&/Rain pools/.test(m.id))continue;
   if(reflected&&/Shells and|Fern |Palm roots|Spent palm|Cast leaves/.test(m.id))continue;
   if(reflected===2&&/Shore \| walk|200 m harbour|Bow line|Canoe line/.test(m.id))continue;
   if(lightPass&&/Shore \| walk|200 m harbour|trader|Trader|Shore wash|River canoe|Transfer boat|Gathered sail/.test(m.id))continue;
   if(reflected&&/grit|Loose laterite|Shore wash|Broad shore|Thatch \||Coir|Plaited|Low growth|Folded cloth/.test(m.id))continue;
   let bound=false;
   for(const ob of m.items){
    if(!lightPass&&!inFrame(eye,axes,scale,ob))continue;
    const d=Math.hypot(ob.center[0]-eye[0],ob.center[1]-eye[1]);
    if((m.small)&&d>22)continue;
    if(lightPass&&d>30)continue;
    if(!bound){
     gl.uniform3fv(p.l.low,m.mn);gl.uniform3fv(p.l.extent,m.size);gl.bindVertexArray(m.vao);bound=true;
    }
    gl.uniformMatrix4fv(p.l.transform,false,ob.mat);
    if(!lightPass)gl.uniform1i(p.l.action,ob.action);
    gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0);
   }
  }
  gl.bindVertexArray(null)
 }
 function prepare(meta,binary,imgs){
  if(ready)return;
  world=program(worldVS,worldFS);shadow=program(shadowVS,shadowFS);water=program(projectionVS,waterFS);
  unpackTerrain(meta,binary,attach);
  for(const k in imgs)textures[k]=texture(imgs[k],k!=='sand'&&k!=='vault'&&k!=='daylight');
  const maxRes=gl.getParameter(gl.MAX_TEXTURE_SIZE),size=Math.min(3072,maxRes);
  shadows=target(size,size,true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,shadows.fb);gl.viewport(0,0,size,size);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clearDepth(1);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shadow.id);
  drawScene(shadow,[15,15,2],null,null,false,true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
  reflection=target(864,510,false);rain=target(448,288,false);
  ready=true;
 }
 function setTarget(frame){
   gl.bindFramebuffer(gl.FRAMEBUFFER,frame?frame.fb:null);
   gl.viewport(0,0,frame?frame.w:canvas.width,frame?frame.h:canvas.height);
   gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 }
 function skyPass(eye,axes,scale,time,tex,pano){
   gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
   sceneProgram(sky,eye,axes,scale,time);
   bind(sky,'vault',tex,0);gl.uniform1i(sky.l.inPano,pano?1:0);gl.bindVertexArray(empty);
   gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
 }
 function terrain(eye,axes,scale,time,refl){
   skyPass(eye,axes,scale,time,textures.vault,false);
   gl.depthFunc(gl.LEQUAL);sceneProgram(world,eye,axes,scale,time);
   gl.uniform1i(world.l.mirrored,Number(refl));
   const k=['sand','teak','roof','rock','grain','earth'];
   for(let i=0;i<k.length;i++)bind(world,k[i],textures[k[i]],i);
   bind(world,'depthMap',shadows.tex,6);
   bind(world,'skyAccess',textures.daylight,7);
   bind(world,'wetMirror',refl?textures.vault:rain.tex,8);
   bind(world,'vault',textures.vault,9);
   gl.uniform2f(world.l.invFrame,1/canvas.width,1/canvas.height);
   gl.uniform2f(world.l.shadowStep,1/shadows.w,1/shadows.h);
   drawScene(world,eye,axes,scale,refl,false);
 }
 let oldMap=null,mapTexture=null,oldYaw=99,oldPitch=99,oldFov=99,oldAspect=0;
 function draw(eye,yaw,pitch,fov,time,map){
   const aspect=canvas.width/canvas.height,t=Math.tan(fov/2),scale=[t*aspect,t],axes=cameraAxes(yaw,pitch);
   if(map){
    lastMirror=lastWet=-100;
    if(map!==oldMap){if(mapTexture)gl.deleteTexture(mapTexture);mapTexture=texture(map);oldMap=map}
    setTarget(null);skyPass(eye,axes,scale,time,mapTexture,true);return
   }
   if(!ready)return;
   const riverVisible=eye[0]<15.3||axes[6]<.33||eye[1]>18.3||eye[1]<10.;
   const zoomChanged=Math.abs(oldFov-fov)>.023||Math.abs(oldAspect-aspect)>.031;
   if(lastMirror<0||zoomChanged||(riverVisible && (time-lastMirror>.162 || (time-lastMirror>.029 && Math.abs(oldYaw-yaw)+Math.abs(oldPitch-pitch)>.022)))){
    setTarget(reflection);terrain([eye[0],eye[1],-eye[2]],cameraAxes(yaw,pitch,true),scale,time,true);
    lastMirror=time;oldYaw=yaw;oldPitch=pitch;
   }
   if(lastWet<0||zoomChanged||(pitch<fov*.505 && (time-lastWet>.294 || (time-lastWet>.055&&Math.abs(rainYaw-yaw)+Math.abs(rainPitch-pitch)>.066)))){
    setTarget(rain);terrain([eye[0],eye[1],1.966-eye[2]],cameraAxes(yaw,pitch,true),scale,time,2);
    rainYaw=yaw;rainPitch=pitch;lastWet=time;
   }
   oldFov=fov;oldAspect=aspect;
   setTarget(null);terrain(eye,axes,scale,time,false);
   sceneProgram(water,eye,axes,scale,time);
   bind(water,"vault",textures.vault,0);bind(water,"mirroredScene",reflection.tex,1);bind(water,"grain",textures.grain,2);
   gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
 }
 return {prepare,draw};
}
if(typeof module!=='undefined')module.exports=Harbour;
