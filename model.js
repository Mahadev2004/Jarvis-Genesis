const modes={dna:['Double helix','DNA'],physics:['Pendulum lab','Physics'],chemistry:['Molecular geometry','Chemistry'],anatomy:['Heart circulation','Anatomy'],heart3d:['Heart anatomy','3D heart'],lungs:['Respiratory system','Lungs'],kidney:['Left kidney','Kidney']};
function setup(){
if(Object.hasOwn(organs,mode))return anatomy()
if(mode==='dna'){panel('Base pairing','Edit the strand to see its complement. A pairs with T and G pairs with C. Drag the helix to rotate.','<label>DNA strand · 2–32 bases<input maxlength="32" id="strand" autocomplete="off"></label>'+slider('twist','Twist per pair · °',12,60,1,34),'01   /   STRUCTURE');$('strand').value=settings.strand??='ATGCGTAGCATGACTAG';$('strand').oninput=e=>{let v=e.target.value.toUpperCase();if(!/^[ATCG]{2,32}$/.test(v)){note('Enter 2–32 letters from A, T, C and G.');return}note('');settings.strand=v;render()}}
if(mode==='physics')panel('Simple pendulum','Compare small-angle motion at different gravitational accelerations. Air resistance is ignored.',slider('length','Length · m',.2,4,.1,2)+slider('gravity','Gravity · m/s²',1,25,.01,9.81)+slider('amp','Release angle · °',2,15,1,12),'02   /   OSCILLATION');
if(mode==='chemistry'){settings.mol??='Water';panel('Ball and stick','Explore idealised molecular shapes. Drag to rotate. Atomic radii and distances are illustrative.','<select aria-label="Molecule" id="mol"><option>Water</option><option>Carbon dioxide</option><option>Methane</option><option>Ammonia</option></select>','03   /   BOND ANGLES');$('mol').value=settings.mol;$('mol').onchange=e=>{settings.mol=e.target.value;render()}}
if(mode==='anatomy')panel('Circulation loop','Follow blood from the body through the right heart to the lungs, then through the left heart and back to the body. Blue indicates lower oxygen. This is a schematic.',slider('rate','Illustrated beats / min',40,150,1,72),'04   /   FLOW DIAGRAM')
}
function model(x,y,r){
if(Object.hasOwn(organs,mode))return displayOrgan(x,y,r)
let s=settings;glow(x,y,2*r,'#08585688');grid();
if(mode==='dna'){
let seq=s.strand,comp=seq.replace(/./g,b=>({A:'T',T:'A',G:'C',C:'G'})[b]),pairs=seq.length;
g.translate(x,y);g.rotate(.32);let f=(i,j)=>{let p=t*.45+angle+i*s.twist*pi/180+j*pi;return [r*.48*cos(p),(i/(pairs-1)-.5)*r*1.9+r*.09*sin(p)]};
for(let j of [0,1])drawLine(path(240,z=>f(z*(pairs-1),j)),j?a:'#79abff',3);
for(let i=0;i<pairs;i++){let A=f(i,0),B=f(i,1);drawLine([A,B],'#defefb77',2);[A,B].forEach(([X,Y],j)=>{let b=j?comp[i]:seq[i];dot(X,Y,7,({A:a,T:'#98b4ff',C:'#ffb771',G:'#f08dbb'})[b],9);txt(b,X,Y+3,'#061622',10)})}
report('3′ '+comp+' 5′\nGC content   '+(100*seq.replace(/[AT]/g,'').length/pairs).toFixed(1)+'%')
}else if(mode==='physics'){
let k=sqrt(s.gravity/s.length),p=s.amp*pi/180*cos(k*t),L=h*.48;drawLine([[x,h*.15],[x+L*sin(p),h*.15+L*cos(p)]],a,2);dot(x,h*.15,5,'white');dot(x+L*sin(p),h*.15+L*cos(p),14,a,16);drawLine(path(300,i=>[i*w,h*.83-.08*h*cos(k*(t+i*8))]),a,2);report('Period   '+(tau/k).toFixed(3)+' s\nAngle    '+(p*180/pi).toFixed(1)+'°')
}else if(mode==='chemistry'){
let [n,b,formula]=({Water:[2,104.5,'H₂O'],'Carbon dioxide':[2,180,'CO₂'],Methane:[4,109.47,'CH₄'],Ammonia:[3,107,'NH₃']})[s.mol],P=t*.34+angle;
let atoms=Array.from({length:n},(_,i)=>{let A=i*tau/n,U=cos(A),V=sin(A),Z=0;if(n===2){U=sin(b*pi/360)*(i?-1:1);V=cos(b*pi/360)}if(n===4){[U,V,Z]=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]][i].map(j=>j/sqrt(3))}if(n===3){Z=sqrt((cos(b*pi/180)+.5)/1.5);U*=sqrt(1-Z*Z);V*=sqrt(1-Z*Z)}return [x+.8*r*(U*cos(P)-Z*sin(P)),y+.8*r*V,U*sin(P)+Z*cos(P)]});
atoms.forEach(([X,Y])=>drawLine([[x,y],[X,Y]],'#829da8',7));atoms.push([x,y,0,true]);for(let [X,Y,D,center] of atoms.sort((a,b)=>a[2]-b[2])){let color=center?'#5df4c9':'#b8cfff';dot(X,Y,r*(center?.185:.118)*(1+D*.15),color,18);txt(center?({2:s.mol==='Water'?'O':'C',3:'N',4:'C'})[n]:s.mol==='Carbon dioxide'?'O':'H',X,Y+4,'#062238')}
report(formula+'   ·   '+b+'°')
}else{
let points=[[x,y+r*.88],[x-r*.55,y+r*.34],[x-r*.55,y-r*.24],[x,y-r*.87],[x+r*.55,y-r*.24],[x+r*.55,y+r*.34]];
points.forEach(([X,Y],i)=>{let B=points[(i+1)%6],color=i<3?'#72bafc':'#ff808c';drawLine([[X,Y],B],color,3);let v=t*s.rate/60%1;dot(X+(B[0]-X)*v,Y+(B[1]-Y)*v,6,color,8)});
points.forEach(([X,Y],i)=>{dot(X,Y,27,'#193444');txt(['Body','RA','RV','Lungs','LA','LV'][i],X,Y+4,'white')});report('RA / LA   right / left atrium\nRV / LV   right / left ventricle')
}}
const organs={heart3d:['Heart','HBM373.VSTV.568'],lungs:['Lung','HBM787.FWXN.723'],kidney:['Kidney','HBM562.JGPS.244']};
let renderer,organId='',requestId=0;
async function anatomy(){
 const id=++requestId, [name,doi]=organs[mode],target=mode;
 panel(name+' layers','Drag to rotate. Use the slider to separate the structures or isolate one from the list.',slider('spread','Separation',0,1,.02,0)+'<select id="part" aria-label="Structure"><option value="-1">All structures</option></select><p><small>Recoloured 3D view · <a class="link" rel="noopener" target="_blank" href="https://doi.org/10.48539/'+doi+'">Human Reference Atlas v1.2 ↗</a>Kristen Browne'+(mode==='heart3d'?'':' & Heidi Schlehlein')+' · Visible Human Male, NLM · <a class="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></small></p>','3D   /   ANATOMY');
 note('Loading '+name.toLowerCase()+' mesh…');
 try{
  if(organId!==target){
   const res=await fetch('/assets/'+target+'.glb');
   if(!res.ok)throw Error();const data=await res.arrayBuffer();
   if(id!==requestId||mode!==target)return;
   renderer?.release();renderer=undefined;organId='';
   renderer=organRenderer(data);organId=target
  }
  renderer.parts.forEach((p,i)=>$('part').add(new Option(p.name,String(i))));
  $('part').value=String(settings.part??-1);$('part').onchange=()=>{settings.part=+$('part').value;render()};
  note('');render()
 }catch{if(id===requestId&&mode===target)note('3D model unavailable. Enable WebGL and reconnect, then reset.')}
}
function displayOrgan(x,y,r){
 glow(x,y,r*1.7,'#104543aa');grid();if(organId!==mode||!renderer)return;
 const selected=settings.part??-1,dim=Math.ceil(r*2.35);
 const scene=renderer.draw(angle+.12*t,settings.spread,selected);
 g.drawImage(scene,x-dim/2,y-dim/2,dim,dim);
 report(selected<0?renderer.parts.length+' structures':renderer.parts[selected].name)
}
// Narrow glTF 2 reader for the pinned, world-space HRA triangle meshes only.
function organRenderer(bytes){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=800;
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});if(!gl)throw Error();
 const size=new DataView(bytes).getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size))),offset=28+size;
 function values(i){const acc=doc.accessors[i],view=doc.bufferViews[acc.bufferView],Index=acc.componentType===5123?Uint16Array:Float32Array;
 return new Index(bytes,offset+(view.byteOffset||0)+(acc.byteOffset||0),acc.count*(acc.type==='VEC3'?3:1))}
 const program=gl.createProgram(),buffers=[];
 function shader(kind,src){let s=gl.createShader(kind);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s);gl.deleteShader(s)}
 shader(gl.VERTEX_SHADER,`in vec3 pos,norm;uniform float rot,scale,spread;uniform vec3 center,delta;out vec3 N;
 void main(){float c=cos(rot),s=sin(rot);mat3 M=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
 vec3 p=M*((pos-center+spread*delta)*scale);gl_Position=vec4(p.xy,-p.z*.63,1.);N=M*norm;}`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;in vec3 N;uniform vec3 pigment;out vec4 color;
 void main(){vec3 n=normalize(N);float diffuse=max(0.,dot(n,normalize(vec3(-.4,.7,1.))));
 float edge=pow(1.-abs(n.z),3.);float spec=pow(max(dot(n,normalize(vec3(-.3,.4,1.))),0.),30.);
 color=vec4(pigment*(.42+.65*diffuse)+vec3(.27,.41,.44)*edge+.27*spec,1.);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error();gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const loc=k=>gl.getUniformLocation(program,k),lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
 const parts=doc.meshes.map((m,i)=>{
  const p=m.primitives[0],acc=doc.accessors[p.attributes.POSITION],center=acc.min.map((v,j)=>{lo[j]=Math.min(lo[j],v);hi[j]=Math.max(hi[j],acc.max[j]);return (v+acc.max[j])/2});
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  function upload(kind,data){let b=gl.createBuffer();buffers.push(b);gl.bindBuffer(kind,b);gl.bufferData(kind,data,gl.STATIC_DRAW)}
  for(let [attr,key] of [['pos','POSITION'],['norm','NORMAL']]){
   let k=gl.getAttribLocation(program,attr);upload(gl.ARRAY_BUFFER,values(p.attributes[key]));gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,0,0)
  }
  let indices=values(p.indices);upload(gl.ELEMENT_ARRAY_BUFFER,indices);
  return {vao,center,count:indices.length,name:m.name.replace(/^VH_M_/,'').replaceAll('_',' '),extent:Math.max(...acc.max.map((v,j)=>v-acc.min[j]))}
 });
 const center=lo.map((v,j)=>(v+hi[j])/2),extent=Math.max(...hi.map((v,j)=>v-lo[j]));
 return {parts,release(){for(let p of parts)gl.deleteVertexArray(p.vao);for(let b of buffers)gl.deleteBuffer(b);gl.deleteProgram(program)},
 draw(theta,sep,idx){
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(loc('rot'),theta);
  gl.uniform1f(loc('scale'),1.6/(idx<0?extent*(1+.56*sep):parts[idx].extent));gl.uniform3fv(loc('center'),idx<0?center:parts[idx].center);
  gl.uniform1f(loc('spread'),idx<0?sep:0);
  parts.forEach((part,i)=>{if(idx>=0&&i!==idx)return;
   gl.uniform3fv(loc('delta'),part.center.map((v,j)=>v-center[j]));
   gl.uniform3fv(loc('pigment'),[[.9,.37,.35],[.75,.26,.34],[.93,.51,.42],[.72,.34,.42],[.92,.61,.54]][i%5]);
   gl.bindVertexArray(part.vao);gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,0)
  });return canvas
 }}
}
