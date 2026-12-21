'use strict';
function Harbour(canvas,gl) {
 const meshes=[],textures={},decor=[];
 let imprint;
 const probe=cameraProbe();
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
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
 const sky=program(projectionVS,domeFS);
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
 function attach(m,v,ix,items){
  probe.add(m,v,ix,items);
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

 const world=program(worldVS,worldFS), sea=program(projectionVS,seaFS), finish=program(projectionVS,finishFS);
 const t=gl.TEXTURE_2D,fb=gl.createFramebuffer(),pieces=new Map();
 let frame=null;
 // The shore is a non-uniform surveyed grid. Use the very same triangles for foot contact and drawing.
 let sample=null;
 function beach(m,v){
  const cols=403,rows=473,raw=new Uint16Array(v.buffer);
  function at(i,k){return m.mn[k]+m.size[k]*raw[i*8+k]/65535}
  const x=Array.from({length:cols},(_,i)=>at(i,0)),y=Array.from({length:rows},(_,i)=>at(i*cols,1));
  const tri=new Uint32Array((cols-1)*(rows-1)*3/2);
  let h=0;
  for(let j=0;j<rows-2;j+=2)for(let i=0;i<cols-2;i+=2){
   const a=j*cols+i,c=a+2*cols;
   tri[h++]=a;tri[h++]=a+2;tri[h++]=c+2;tri[h++]=a;tri[h++]=c+2;tri[h++]=c;
  }
  const interval=(v,q)=>{
   let lo=0,hi=v.length-1;
   while(hi-lo>2){const mid=lo+2*Math.floor((hi-lo)/4);if(q>=v[mid])lo=mid;else hi=mid}
   return lo;
  };
  sample=(u,v)=>{
   const i=interval(x,u),j=interval(y,v),a=j*cols+i;
   const s=(u-x[i])/(x[i+2]-x[i]),t=(v-y[j])/(y[j+2]-y[j]);
   const h=at(a,2),d=at(a+cols*2+2,2);
   return s>t?(1-s)*h+(s-t)*at(a+2,2)+t*d:(1-t)*h+(t-s)*at(a+cols*2,2)+s*d;
  };
  return tri;
 }
 function ground(x,y,fallback){
  if(!sample||(x>14.5&&x<21.52&&y>10.1&&y<18.23))return fallback;
  const y0=sample(x,y);
  return Math.max(y0,sample(x-.12,y)-.012,sample(x+.12,y)-.012,sample(x,y+.12)-.012,sample(x,y-.12)-.012)+.009;
 }
 function resize(width,height){
  if(frame && width===frame.w && height===frame.h)return;
  canvas.width=width;canvas.height=height;
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  if(frame){gl.deleteTexture(frame.z);gl.deleteTexture(frame.rgb)}
  function attachment(depth){
   const a=gl.createTexture();gl.bindTexture(t,a);
   for(const flag of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(t,flag,gl.CLAMP_TO_EDGE);
   for(const flag of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(t,flag,depth?gl.NEAREST:gl.LINEAR);
   gl.texImage2D(t,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,width,height,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,depth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,t,a,0);
   return a;
  }
  frame={w:width,h:height,z:attachment(true),rgb:attachment(false)};
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Could not create the painting surface.');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(t,null);gl.viewport(0,0,width,height);
 }
 function mount(meta,raw,imgs){
  textures.grain=texture(imgs[0],true);
  imprint=harbourPrint();textures.print=texture(imprint.canvas);
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const flora=groveParts(meta);
  // Keep walking, steps and architecture registered to the original survey.
  // Replace noisy surface scatter and distant geometry with graphic silhouettes.
  const omit=new Set([1,2,3,15,18,20,22,26,27,29,55,57,59,60,62,63,64,66,67,68,69,79,82]);
  meta.meshes=meta.meshes.filter((m,i)=>!(i>=4&&i<=14)&&!omit.has(i));
  for(const m of meta.meshes)if(m.id.startsWith('River canoe'))m.instances=m.instances.filter(a=>a[14]<0||a[14]>22);
  const bales=meta.meshes.find(m=>m.id==='Pepper bale');
  bales.instances=bales.instances.filter(a=>a[13]>7);
  unpackTerrain(meta,raw,(m,v,ix,items)=>{
   if(/Offshore|Transfer boat|River canoe/.test(m.id)){
    for(let i=6;i<v.length;i+=16){if(v[i]===3)v[i]=16;if(v[i]===10)v[i]=17}
   }
   if(m.id.startsWith('Thatch |'))for(let i=6;i<v.length;i+=16)v[i]=5;
   if(/^Water jar/.test(m.id))for(let i=6;i<v.length;i+=16)v[i]=11;
   if(m.id==='Shore | walk'&&m.vcount===403*473){ix=beach(m,v);m={...m,count:ix.length}}
   attach(m,v,ix,items);
  });
  function build(role,parts,pos=[0,0,0],yaw=0){
   const list=pose({role,pos,yaw,pose:()=>parts},0);
   for(let k=0;k<parts.length;k++){
    const v=parts[k].positions,o=list[k],m=o.mat;
    let lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
    for(let j=0;j<v.length;j++) {const a=j%3;lo[a]=Math.min(lo[a],v[j]);hi[a]=Math.max(hi[a],v[j])}
    const c=lo.map((n,i)=>.5*(n+hi[i]));
    o.center=c.map((n,i)=>m[i]*c[0]+m[i+4]*c[1]+m[i+8]*c[2]+m[i+12]);
    o.r=.5*Math.hypot(...hi.map((n,i)=>n-lo[i]))+.16;
    decor.push(o);
   }
  }
  build('wood',flora);
  build('ship',riverShip(),[1.3,12.87,0],-1.265);
  build('palm',palmParts(),[6,3.38,ground(6,3.38,.23)-.07],-1.33);
  build('porch',porchParts());
  build('awning',awningParts());
  build('edge',quayStones(makeWalk(meta.bank).bank,ground));
  bakeShade();
 }
 // Prepare the pose once. Both the light and eye passes draw those same matrices.
 const shade=program(shadeVS,shadeFS);
 const side=512, atlas=gl.createTexture(),shadowFB=gl.createFramebuffer();
 gl.bindTexture(t,atlas);
 gl.texImage2D(t,0,gl.DEPTH_COMPONENT24,side*3,side*2,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(t,f,gl.LINEAR);
 for(const f of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(t,f,gl.CLAMP_TO_EDGE);
 gl.texParameteri(t,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(t,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,t,atlas,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Could not prepare character lighting.');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(t,null);
 // The sun is fixed. Trace the print of the roof timbers and palms on the ground once.
 function bakeShade(){
  const edge=2048,depth=gl.createTexture(),target=gl.createFramebuffer();
  textures.baked=depth;
  gl.bindTexture(t,depth);
  gl.texImage2D(t,0,gl.DEPTH_COMPONENT24,edge,edge,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(t,f,gl.LINEAR);
  for(const f of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(t,f,gl.CLAMP_TO_EDGE);
  gl.texParameteri(t,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(t,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,t,depth,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Could not expose the harbour shadows.');
  const light=program(impressionVS,shadeFS);
  gl.viewport(0,0,edge,edge);gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(light.id);
  drawScene(light,[16,16,2],null,null,false,true);
  gl.uniform3f(light.l.low,0,0,0);gl.uniform3f(light.l.extent,1,1,1);
  drawParts(light,decor.filter(part=>part.kind<21||part.kind===24));
  gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.deleteFramebuffer(target);gl.deleteProgram(light.id);
 }
 const origins=new Float32Array(18);
 function pose(body,clock){
  const a=Math.cos(body.yaw),b=Math.sin(body.yaw);
  const parts=body.pose?body.pose(clock):courierParts(body.phase,body.moving,clock,0,body.run);
  return parts.map(part=>{
   const key=body.role+':'+part.id;
   let entry=pieces.get(key);
   if(!entry){
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    [part.positions,part.colours,part.normals].forEach((data,k)=>{
     gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
     gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,0,0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,part.indices,gl.STATIC_DRAW);
    pieces.set(key,entry={vao,kind:part.kind,mat:new Float32Array(16),count:part.indices.length,face:/^(face|eyes|head|sellerEyes|jasmine|eyelids|lids)$/.test(part.id)});
   }
   const m=part.matrix,x=entry.mat;x.set(m);
   for(let i=0;i<16;i+=4){x[i]=m[i]*a+m[i+1]*b;x[i+1]=-m[i]*b+m[i+1]*a}
   for(let i=0;i<3;i++)x[12+i]+=body.pos[i];
   // Follow the actual slope under both feet, including the front of a sandal.
   if(/^(foot|ankle|shin)/.test(part.id) && body.pos[0]<12.2){
    if(part.id.startsWith('shin')){
     const u=x[12]-.395*x[8],v=x[13]-.395*x[9];
     const dz=ground(u,v,body.pos[2])-body.pos[2];
     x[10]-=Math.min(.095,Math.max(-.095,dz))/.395;
    }else{
     const u=x[12],v=x[13],z=body.pos[2],h=ground(u,v,z);
     const slope=(a,b)=>Math.min(.3,Math.max(-.3,(ground(u+a,v+b,z)-ground(u-a,v-b,z))/.18));
     x[14]+=Math.min(.092,Math.max(-.092,h-z))-.005;
     const l=slope(.09,0),m=slope(0,.09);
     x[2]+=l*x[0]+m*x[1];x[6]+=l*x[4]+m*x[5];
    }
   }
   return entry;
  });
 }
 function drawParts(program,parts){
  for(const part of parts){
   gl.bindVertexArray(part.vao);
   if(program===world)gl.vertexAttrib1f(3,part.kind||(part.face?18:15));
   gl.uniformMatrix4fv(program.l.transform,false,part.mat);
   gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_INT,0);
  }
 }
 function cast(eye,axes,scale,clock,town,h){
  const draws=[];origins.fill(-800);
  gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shade.id);
  const subjects=h?[...town,h]:town;
  for(let i=0;i<subjects.length;i++){
   const body=subjects[i],p=body.pos;
   if(!inFrame(eye,axes,scale,{center:[p[0],p[1],p[2]+.84],r:1.95}))continue;
   const parts=pose(body,clock);
   origins.set(p,3*i);gl.uniform3fv(shade.l.origin,p);
   gl.viewport((i%3)*side,Math.floor(i/3)*side,side,side);drawParts(shade,parts);
   draws.push(parts);
  }
  gl.viewport(0,0,frame.w,frame.h);gl.bindVertexArray(null);
  return draws;
 }

 const screen=()=>{gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)};
 function draw(eye,axes,scale,clock,h,town=[]){
  const draws=cast(eye,axes,scale,clock,town,h);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.disable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  sceneProgram(sky,eye,axes,scale,clock);screen();
  gl.enable(gl.DEPTH_TEST);
  sceneProgram(world,eye,axes,scale,clock);
  bind(world,'grain',textures.grain,1);
  gl.uniform3fv(world.l.hero,h?h.pos:[-800,-800,0]);
  gl.uniform3fv(world.l['figures[0]'],origins);bind(world,'silhouettes',atlas,3);
  const visible=decor.filter(part=>inFrame(eye,axes,scale,part));
  bind(world,'harbourShade',textures.baked,5);
  bind(world,'sailArt',textures.print,4);
  if(visible.some(part=>part.kind===21)&&imprint.update(clock))
   gl.texSubImage2D(t,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,imprint.canvas);
  drawScene(world,eye,axes,scale,false,false);
  gl.uniform3f(world.l.low,0,0,0);gl.uniform3f(world.l.extent,1,1,1);
  gl.uniform1i(world.l.action,0);gl.vertexAttrib1f(3,15);
  drawParts(world,visible);
  for(const list of draws)drawParts(world,list);
  gl.bindVertexArray(null);
  sceneProgram(sea,eye,axes,scale,clock);screen();
  gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.useProgram(finish.id);
  bind(finish,'depthMap',frame.z,0);bind(finish,'colourMap',frame.rgb,1);bind(finish,'grain',textures.grain,2);
  gl.uniform2f(finish.l.pixel,1/frame.w,1/frame.h);screen();
 }
 return {mount,resize,draw,ground,clearance:probe.clearance};
}
