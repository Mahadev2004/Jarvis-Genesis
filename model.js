const modes={dna:['Double helix','DNA'],physics:['Pendulum lab','Physics'],chemistry:['Molecular geometry','Chemistry'],anatomy:['Heart circulation','Anatomy']};
function setup(){
if(mode==='dna'){panel('Base pairing','Edit the strand to see its complement. A pairs with T and G pairs with C. Drag the helix to rotate.','<label>DNA strand · 2–32 bases<input maxlength="32" id="strand" autocomplete="off"></label>'+slider('twist','Twist per pair · °',12,60,1,34),'01   /   STRUCTURE');$('strand').value=settings.strand??='ATGCGTAGCATGACTAG';$('strand').oninput=e=>{let v=e.target.value.toUpperCase();if(!/^[ATCG]{2,32}$/.test(v)){note('Enter 2–32 letters from A, T, C and G.');return}note('');settings.strand=v;render()}}
if(mode==='physics')panel('Simple pendulum','Compare small-angle motion at different gravitational accelerations. Air resistance is ignored.',slider('length','Length · m',.2,4,.1,2)+slider('gravity','Gravity · m/s²',1,25,.01,9.81)+slider('amp','Release angle · °',2,15,1,12),'02   /   OSCILLATION');
if(mode==='chemistry'){settings.mol??='Water';panel('Ball and stick','Explore idealised molecular shapes. Drag to rotate. Atomic radii and distances are illustrative.','<select aria-label="Molecule" id="mol"><option>Water</option><option>Carbon dioxide</option><option>Methane</option><option>Ammonia</option></select>','03   /   BOND ANGLES');$('mol').value=settings.mol;$('mol').onchange=e=>{settings.mol=e.target.value;render()}}
if(mode==='anatomy')panel('Circulation loop','Follow blood from the body through the right heart to the lungs, then through the left heart and back to the body. Blue indicates lower oxygen. This is a schematic.',slider('rate','Illustrated beats / min',40,150,1,72),'04   /   FLOW DIAGRAM')
}
function model(x,y,r){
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
