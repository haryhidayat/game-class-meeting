{
const $=i=>document.getElementById(i),T=window.THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SW=['#e2623a','#1f6fc4','#ffd23f','#c2377f','#16a37a'];
const AK='#1f6fc4',OL='#d9532c';
/* ---------- data lomba: x,z = posisi pos ---------- */
const L=[
['Olimpiade Matematika',AK,3.4,-17.6,'Jawab soal bertingkat. Makin sulit soalnya, makin besar poinnya.','Lapangan utara, depan kelas 3',0],
['Susun Kata Bahasa Indonesia',AK,52,34.4,'Susun kata acak menjadi kalimat yang benar.','Lapangan parkir, depan food court',180],
['Pintar PAI',AK,-39.4,43,'Urutkan wudu, kenali rukun Islam, dan tebak kisah nabi.','Lapangan 2, samping masjid',-90],
['Olimpiade PAI',AK,0.3,5.4,'Benar atau salah? Lompat ke panggung yang tepat sebelum panggung yang salah ambruk.','Tengah lapangan futsal',0],
['English Spelling Bee',AK,8.2,1.4,'Dengar kata bahasa Inggris, lalu eja hurufnya.','Depan kelas 1',-90],
['Detektif Sains',AK,-7.2,31.4,'Cari benda di taman, lalu jawab soal tentang alam.','Taman batu halaman depan',0],
['Robot Pencari Jalan',AK,-44.6,28.6,'Susun blok perintah supaya robot sampai ke tujuan.','Halaman kelas 4 dan 5',0],
['Jelajah Nusantara',AK,-5.2,-11.6,'Cocokkan provinsi, ibu kota, dan budayanya.','Terbang di atas sekolah',0],
['Cerdas Cermat (final)',AK,-42.5,49.4,'Soal campuran semua mapel. Terbuka setelah ikut 4 lomba akademik.','Panggung Lapangan 2',180],
['Penalti Pintar',OL,0.3,12.2,'Jawab benar untuk mencetak gol. Kalau salah, kiper menangkap bolanya.','Lapangan futsal',180],
['Tarik Tambang Hitung',OL,0.3,-0.8,'Hitung cepat untuk menarik tambang ke arah timmu.','Lapangan futsal',0],
['Engklek Angka',OL,29.5,38.4,'Lompat ke kotak yang sesuai pola bilangan.','Jalan utama',0],
['Balap Karung Ketik',OL,55.6,24,'Makin tepat mengetik, makin cepat karungmu melompat.','Lapangan parkir',90],
['Tangga HEBAT',OL,-23.4,30.8,'Pilih sikap yang tepat untuk naik satu anak tangga.','Tangga menuju kelas 4 dan 5',90],
['Estafet Pilah Sampah',OL,8.2,14,'Masukkan sampah ke tempat yang benar secepat mungkin.','Depan kelas 2',-90]
].map(a=>({n:a[0],c:a[1],x:a[2],z:a[3],d:a[4],l:a[5],h:a[6]*Math.PI/180}));
const {KELAS,rapi}=DATA,LB=window.LOMBA,OL_=window.ONLINE;
const S={id:'',nama:'',kls:'5',rom:'',av:'l',col:0,on:false,nilai:{},koin:0,sehat:0,harian:{},ops:[],x:5.6,z:37.6};const AM=[];
const total=()=>Object.values(S.nilai).reduce((a,b)=>a+b,0);
let mode='reg',near=null;

/* ---------- alat bantu geometri: semua benda polos digabung jadi satu mesh ---------- */
const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77),rr=(a,b)=>a+R()*(b-a);
const M4=T.Matrix4,V=T.Vector3,D=Math.PI/180;
function mat(x=0,y=0,z=0,ry=0,rx=0,rz=0,sx=1,sy=sx,sz=sx){return new M4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new V(sx,sy,sz))}
class Batch{
  constructor(){this.p=[];this.n=[];this.c=[];this.base=new M4()}
  add(g,col,m){
    if(g.index)g=g.toNonIndexed();const c=new T.Color(col),mm=this.base.clone().multiply(m||new M4()),nm=new T.Matrix3().getNormalMatrix(mm),v=new V(),P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mm);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b)}
  }
  box(x,y,z,w,h,d,col,ry=0){this.add(BOX,col,mat(x,y+h/2,z,ry,0,0,w,h,d))}
  cyl(x,y,z,r,h,col,r2=r,n=10){this.add(new T.CylinderGeometry(r2,r,h,n),col,mat(x,y+h/2,z))}
  blob(x,y,z,r,col,sy=1){const g=BL[Math.floor(R()*3)];this.add(g,col,mat(x,y,z,R()*6,0,0,r,r*sy,r))}
  mesh(m){const g=new T.BufferGeometry();for(const[k,a]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return new T.Mesh(g,m)}
}
const BOX=new T.BoxGeometry(1,1,1);
const BL=[0,1,2].map(()=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,h={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();h[k]??=rr(.84,1.13);p.setXYZ(i,p.getX(i)*h[k],p.getY(i)*h[k],p.getZ(i)*h[k])}g.computeVertexNormals();return g});

const touch=matchMedia('(pointer:coarse)').matches;
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.6));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.15,520);
sc.fog=new T.Fog('#c9e6f3',90,270);
const flat=new T.MeshLambertMaterial({vertexColors:true});
sc.add(new T.HemisphereLight('#dff1ff','#c3bda0',2.25));
const sun=new T.DirectionalLight('#fff0d2',2.5);sun.position.set(74,92,62);sun.target.position.set(12,0,-6);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-88,right:88,top:74,bottom:-74,near:5,far:270});sun.shadow.mapSize.set(touch?2048:4096,touch?2048:4096);sun.shadow.bias=-.0006;sun.shadow.normalBias=.08;sc.add(sun,sun.target);
function tex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}return t}
function floor(x,z,w,d,y,t){const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial(typeof t=='string'?{color:t}:{map:t}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;sc.add(m);return m}

/* langit */
{const g=new T.SphereGeometry(400,24,14),p=g.attributes.position,c=[],a=new T.Color('#4aa8e6'),b=new T.Color('#d9eff8');for(let i=0;i<p.count;i++){const k=new T.Color().lerpColors(b,a,Math.min(1,Math.max(0,p.getY(i)/230)));c.push(k.r,k.g,k.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));sc.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})))}
const clouds=new Batch();for(let i=0;i<13;i++){const a=i/13*6.28,x=Math.cos(a)*300,z=Math.sin(a)*300,y=rr(75,150);for(let k=0;k<5;k++)clouds.blob(x+rr(-16,16),y+rr(-2,3),z+rr(-16,16),rr(10,19),'#ffffff',.5)}
const cm=clouds.mesh(new T.MeshBasicMaterial({color:'#ffffff',fog:false,transparent:true,opacity:.9}));sc.add(cm);

const W=new Batch(),solid=[],roofs=[];
const block=(x0,x1,z0,z1,y0=0,y1=9)=>solid.push({x0,x1,z0,z1,y0,y1});

/* ---------- sekolah (sekolah.js) ---------- */
const SPH=new T.SphereGeometry(1,18,14);
const SK=window.SEKOLAH({T,sc,flat,tex,floor,Batch,mat,BOX,SPH,V,M4,D,R,rr,W,block,roofs,solid,BL}),{gy,grup}=SK;
for(const p of L){if(!grup[p.n]){grup[p.n]=new T.Group();sc.add(grup[p.n])}}
function late(){SK.tulisan.forEach(f=>f());
 L.forEach(p=>{const t=tex(512,120,(g,w,h)=>{g.fillStyle=p.c;g.beginPath();g.roundRect(5,5,w-10,h-27,27);g.fill();g.beginPath();g.moveTo(w/2-18,h-24);g.lineTo(w/2+18,h-24);g.lineTo(w/2,h-2);g.fill();g.fillStyle='#fff';let f=50;g.font=`800 ${f}px "Baloo 2",Arial,sans-serif`;const q=g.measureText(p.n).width;if(q>w-48)g.font=`800 ${f*(w-48)/q}px "Baloo 2",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(p.n,w/2,51)});
  const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,fog:false}));s.scale.set(4.1,.96,1);s.position.set(p.x,gy(p.x,p.z)+3.1,p.z);sc.add(s);p.s=s})}
const tali=(()=>{const b=new Batch();b.add(new T.CylinderGeometry(.06,.06,11,8),'#c79a5b',mat(0,.78,0,0,0,90*D));b.box(0,.5,0,.07,.5,.09,'#d8432f');const m=b.mesh(flat);m.position.set(-7,0,7);grup['Tarik Tambang Hitung'].add(m);return m})();
const GR_=grup['Robot Pencari Jalan'];{const b=new Batch();b.box(37.5,0,10.4,5.2,.12,5.2,'#28405a');GR_.add(b.mesh(flat));const q=new V(37.5,0,10.4).applyMatrix4(GR_.matrixWorld);block(q.x-2.6,q.x+2.6,q.z-2.6,q.z+2.6,q.y,q.y+.8)}
const robot=(()=>{const b=new Batch();b.box(0,.12,0,.6,.42,.5,'#2f7fd0');b.box(0,.6,0,.5,.36,.42,'#f4f6f7');b.box(0,.68,.21,.38,.18,.03,'#12261d');for(const s of[-.1,.1])b.add(new T.SphereGeometry(.045,8,6),'#6ff0c0',mat(s,.77,.235));b.cyl(0,.96,0,.02,.2,'#888');b.add(new T.SphereGeometry(.06,8,6),'#e2623a',mat(0,1.18,0));for(const s of[-.32,.32])b.add(new T.CylinderGeometry(.14,.14,.12,12),'#26302b',mat(s,.14,0,0,0,90*D));const m=b.mesh(flat);GR_.add(m);return m})();
let papan=null;
function isiPapan(m){if(papan){GR_.remove(papan);papan.geometry.dispose()}const b=new Batch();m.forEach((s,j)=>[...s].forEach((c,i)=>{const w=c=='#';b.box(35.5+i,.12,8.4+j,.92,w?.65:.06,.92,w?'#e2623a':c=='G'?'#ffd23f':c=='S'?'#9fd8b8':(i+j)%2?'#d6e6f2':'#ffffff')}));papan=b.mesh(flat);papan.receiveShadow=true;GR_.add(papan)}
isiPapan(['G#...','.#...','.#.#.','...#S','.#.#.']);robot.position.set(39.5,.18,11.4);
const world=W.mesh(flat);world.castShadow=world.receiveShadow=true;sc.add(world);

/* ---------- avatar siswa ---------- */
function kid(o){const{g,col,skin='#d9a074',hair='#201a18',low='#0f7a4a'}=o,G=new T.Group(),b=new Batch(),s=(c,x,y,z,a,bb=a,d=a)=>b.add(SPH,c,mat(x,y,z,0,0,0,a,bb,d));
  if(g=='l'){b.add(new T.CylinderGeometry(.19,.235,.5,16),'#fbfbf8',mat(0,.72,0));s('#fbfbf8',0,.94,0,.2,.09,.17);b.cyl(0,.44,0,.235,.08,'#2a2320',.235,16)}
  else{b.add(new T.CylinderGeometry(.2,.33,.62,18),low,mat(0,.42,0));b.add(new T.CylinderGeometry(.17,.27,.46,18),'#fbfbf8',mat(0,.76,0))}
  const h=1.24;s(skin,0,h,0,.3,.3,.28);
  if(g=='l'){s(hair,0,h+.05,-.045,.315,.29,.28);b.cyl(0,h+.17,-.02,.29,.2,'#17191b',.26,18);for(const q of[-1,1])s(skin,q*.3,h-.01,.0,.05,.07,.04)}
  else{s('#ffffff',0,h+.015,-.05,.36,.355,.31);s('#ffffff',0,h-.27,.0,.26,.16,.24);s(skin,0,h-.005,.06,.265,.265,.235)}
  const f=g=='l'?.265:.28;for(const q of[-.1,.1]){s('#1b1613',q,h+.015,f-.01,.034,.047,.02);s('#ffffff',q+.011,h+.032,f+.008,.011,.013,.008);s('#e98a78',q*1.75,h-.075,f-.045,.04,.024,.02)}
  b.add(new T.TorusGeometry(.055,.011,6,12,Math.PI),'#8a3a2e',mat(0,h-.075,f-.005,0,0,Math.PI));
  if(g=='l'){b.add(new T.TorusGeometry(.165,.05,8,18),col,mat(0,.955,0,0,90*D))}else b.add(new T.TorusGeometry(.225,.045,8,18),col,mat(0,.93,.0,0,90*D));
  b.add(new T.ConeGeometry(.09,.25,4),col,mat(0,.8,g=='l'?.215:.26,0,.12,Math.PI,1,1,.4));
  G.add(b.mesh(flat));const limb=(x,y,f)=>{const q=new Batch();f(q);const m=q.mesh(flat);m.position.set(x,y,0);G.add(m);return m};
  const arm=x=>limb(x,.92,q=>{q.add(new T.CylinderGeometry(.075,.06,.34,10),'#fbfbf8',mat(0,-.15,0));q.add(SPH,'#fbfbf8',mat(0,0,0,0,0,0,.078));q.add(SPH,skin,mat(0,-.36,0,0,0,0,.065))});
  const leg=x=>limb(x,.46,q=>{if(g=='l')q.add(new T.CylinderGeometry(.095,.09,.4,10),low,mat(0,-.18,0));q.add(SPH,'#1d1f22',mat(0,-.41,.045,0,0,0,.085,.055,.14))});
  G.a=[arm(-.25),arm(.25)];G.a[0].rotation.z=-.22;G.a[1].rotation.z=.22;G.l=[leg(-.11),leg(.11)];
  const sh=new T.Mesh(new T.CircleGeometry(.36,20),new T.MeshBasicMaterial({color:'#0a2a1a',transparent:true,opacity:.3,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.03;G.add(sh);G.traverse(m=>{if(m.isMesh&&m!==sh)m.receiveShadow=false});return G}
function pose(k,t,amp){k.l[0].rotation.x=Math.sin(t)*amp;k.l[1].rotation.x=-Math.sin(t)*amp;k.a[0].rotation.x=-Math.sin(t)*amp;k.a[1].rotation.x=Math.sin(t)*amp}

const npc=[],tim=[];const N=(x,z,r,g,c,k,ke)=>{const m=kid({g,col:SW[c],skin:['#d9a074','#c58a5e','#e6b48c'][npc.length%3]});m.position.set(x,ke?.02:gy(x,z),z);m.rotation.y=r*D;m.k=k;m.ph=R()*6;m.y0=m.position.y;m.x0=x;if(k=='pull')tim.push(m);(ke||sc).add(m);npc.push(m)};
for(let i=0;i<3;i++){N(-9.1-i*.85,7,90,'l',0,'pull',grup['Tarik Tambang Hitung']);N(-4.9+i*.85,7,-90,'l',1,'pull',grup['Tarik Tambang Hitung'])}
N(-6.5,-18.6,0,'p',3,'cheer');N(-5.4,-18.7,0,'p',4,'cheer');N(-7.6,-18.6,0,'p',2,'cheer');
N(11.9,9,-90,'p',2,'idle');N(-12,12,90,'l',1,'cheer');N(2.2,27.6,-140,'p',4,'idle');N(-46,30.5,170,'l',0,'cheer');N(45.6,34.6,150,'l',3,'cheer');N(38.4,42,200,'p',4,'idle');N(-22,32.6,90,'p',1,'cheer');N(26,-46,170,'l',2,'cheer');N(65.4,17.9,-90,'l',4,'idle');
const keeper=kid({g:'l',col:SW[2],low:'#1d3557'});keeper.position.set(17.6,.02,0);keeper.rotation.y=-90*D;grup['Penalti Pintar'].add(keeper);
const ball=(()=>{const b=new Batch();b.add(SPH,'#ffffff',mat(0,0,0,0,0,0,.2));for(const v of[[0,1,0],[0,-1,0],[1,0,.3],[-1,0,-.3],[.3,0,1],[-.3,0,-1]]){const n=new V(...v).normalize();b.add(SPH,'#1c2a22',mat(n.x*.145,n.y*.145,n.z*.145,0,0,0,.075))}const m=b.mesh(flat);grup['Penalti Pintar'].add(m);return m})();
const spot=()=>{ball.position.set(11,.21,0)};spot();
/* penanda pos */
L.forEach(p=>{const y=gy(p.x,p.z);const r=new T.Mesh(new T.RingGeometry(.85,1.15,36),new T.MeshBasicMaterial({color:p.c,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(p.x,y+.03,p.z);const i=new T.Mesh(new T.CircleGeometry(.85,36),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5}));i.rotation.x=-Math.PI/2;i.position.set(p.x,y+.025,p.z);const d=new T.Mesh(new T.OctahedronGeometry(.3),new T.MeshLambertMaterial({color:p.c,emissive:p.c,emissiveIntensity:.35,flatShading:true}));d.position.set(p.x,y+2.1,p.z);p.o=d;p.y=y;sc.add(r,i,d)});
ren.shadowMap.needsUpdate=true;

/* ---------- pemain ---------- */
let P=null,yaw=0,pit=.2,dist=6.2,walk=0;
function dress(){const old=P;P=kid({g:S.av,col:SW[S.col]});if(old){P.position.copy(old.position);P.rotation.copy(old.rotation);sc.remove(old);old.traverse(m=>m.geometry&&m.geometry.dispose())}else P.position.set(S.x,.02,S.z);sc.add(P)}
dress();
const K={},J={x:0,y:0},rc=new T.Raycaster();const typing=()=>/INPUT|SELECT/.test(document.activeElement?.tagName)||document.querySelector('dialog[open]');
addEventListener('keydown',e=>{if(typing())return;if(mode=='game'&&!LB.jalan){LB.tombol(e);return}if(mode=='reg')return;K[e.code]=1;if(/Arrow|Space/.test(e.code))e.preventDefault();if(mode=='game')return;if(e.code=='KeyE'&&near)info(near);if(/Digit[1-4]/.test(e.code))OL_.emot(+e.code[5]-1)});
addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
{let id=null,x,y;const c=$('c');c.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;x=e.clientX;y=e.clientY;try{c.setPointerCapture(id)}catch{}document.activeElement?.blur();if(mode=='game'&&LB.sasaran.length){rc.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=rc.intersectObjects(LB.sasaran,false)[0];if(h)LB.klik(h.object)}});c.addEventListener('pointermove',e=>{if(e.pointerId!==id||(mode=='game'&&!LB.jalan))return;yaw-=(e.clientX-x)*.006;pit=Math.min(1.1,Math.max(-.05,pit+(e.clientY-y)*.004));x=e.clientX;y=e.clientY});const u=e=>{if(e.pointerId===id)id=null};c.addEventListener('pointerup',u);c.addEventListener('pointercancel',u);c.addEventListener('wheel',e=>{dist=Math.min(14,Math.max(3,dist+e.deltaY*.006))},{passive:true})}
{const j=$('joy'),i=j.firstElementChild;let id=null;const mv=e=>{if(e.pointerId!==id)return;const r=j.getBoundingClientRect();let a=(e.clientX-r.left-r.width/2)/45,b=(e.clientY-r.top-r.height/2)/45;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}J.x=a;J.y=b;i.style.transform=`translate(${a*36}px,${b*36}px)`};j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);mv(e)});j.addEventListener('pointermove',mv);const u=()=>{id=null;J.x=J.y=0;i.style.transform=''};j.addEventListener('pointerup',u);j.addEventListener('pointercancel',u)}
const BT=SK.batas,hit=(x,z,r=.32,y=gy(x,z))=>x<BT[0]||x>BT[1]||z<BT[2]||z>BT[3]||solid.some(b=>!b.air&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r&&y+1.2>b.y0&&y+.15<b.y1);
const bisa=(x,z,p)=>{const y=gy(x,z);return Math.abs(y-gy(p.x,p.z))<.5&&!hit(x,z,.32,y)};
function move(dt){let f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-J.y,s=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+J.x;const l=Math.hypot(f,s);if(l<.12){pose(P,walk,0);return}
  if(l>1){f/=l;s/=l}const v=(K.ShiftLeft||K.ShiftRight?9:5.4)*dt,dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*v,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*v,p=P.position;
  if(bisa(p.x+dx,p.z,p))p.x+=dx;if(bisa(p.x,p.z+dz,p))p.z+=dz;const a=Math.atan2(dx,dz);let q=a-P.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));P.rotation.y+=q*Math.min(1,dt*12);walk+=dt*(K.ShiftLeft?17:11);pose(P,walk,.75)}
const look=new V(),cp=new V(),tuju=new V(),lk=new V();
function camera(dt,snap){const w=innerWidth,h=innerHeight;const f=w<h?(mode=='game'&&!LB.jalan?84:64):52;if(cam.fov!=f){cam.fov=f;cam.updateProjectionMatrix()}
  if(mode=='reg'){const m=w<=700;cam.setViewOffset(w,h,m?0:-Math.min(200,w*.17),m?h*.27:0,w,h);cam.position.set(P.position.x+Math.sin(yaw)*(m?6.4:4.3),1.5,P.position.z+Math.cos(yaw)*(m?6.4:4.3));cam.lookAt(P.position.x,1.25,P.position.z);return}
  cam.clearViewOffset();
  if(mode=='game'&&!LB.jalan){const c=LB.cam,k=w<h?1.12:1;const G=grup[LB.pos.n].matrixWorld;cp.set(c[3]+(c[0]-c[3])*k,c[4]+(c[1]-c[4])*k,c[5]+(c[2]-c[5])*k).applyMatrix4(G);lk.set(c[3],c[4],c[5]).applyMatrix4(G);if(LB.snap||cp.distanceTo(cam.position)>38){cam.position.copy(cp);tuju.copy(lk);LB.snap=false}else{const q=Math.min(1,dt*(LB.laju||3.5));cam.position.lerp(cp,q);tuju.lerp(lk,q)}cam.lookAt(tuju);return}
  look.set(P.position.x,P.position.y+1.35,P.position.z);const c=Math.cos(pit),dir=new V(Math.sin(yaw)*c,Math.sin(pit),Math.cos(yaw)*c);let d=.9;for(;d<dist;d+=.25){const x=look.x+dir.x*d,y=look.y+dir.y*d,z=look.z+dir.z*d;if(y<gy(x,z)+.25||solid.some(b=>x>b.x0-.2&&x<b.x1+.2&&z>b.z0-.2&&z<b.z1+.2&&y>b.y0-.15&&y<b.y1)){d-=.25;break}}
  cp.copy(look).addScaledVector(dir,Math.max(.9,d));if(snap)cam.position.copy(cp);else cam.position.lerp(cp,Math.min(1,dt*10));cam.lookAt(look);tuju.copy(look)}
/* ---------- peta ---------- */
const mc=$('map').getContext('2d'),mx=x=>(x+70)*1.94+2,mz=z=>(z+78)*1.94+16,dasar=document.createElement('canvas');dasar.width=316;dasar.height=302;
{const g=dasar.getContext('2d');g.fillStyle='#86b56c';g.fillRect(0,0,316,302);const q=(a,b,c,d,f)=>{g.fillStyle=f;g.fillRect(mx(a),mz(b),(c-a)*1.94,(d-b)*1.94)};SK.peta.forEach(r=>q(...r));roofs.forEach(r=>q(r[0],r[2],r[1],r[3],'#b4583e'));L.forEach(p=>{g.fillStyle=p.c;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(mx(p.x),mz(p.z),4.6,0,7);g.fill();g.stroke()})}
function map(){const g=mc;g.drawImage(dasar,0,0);for(const a of AM){g.fillStyle=a.c;g.strokeStyle='#fff';g.lineWidth=2;g.fillRect(mx(a.x)-4,mz(a.z)-4,8,8);g.strokeRect(mx(a.x)-4,mz(a.z)-4,8,8)}for(const[,t]of OL_.teman){g.fillStyle='#fff';g.beginPath();g.arc(mx(t.g.position.x),mz(t.g.position.z),3.4,0,7);g.fill()}g.save();g.translate(mx(P.position.x),mz(P.position.z));g.rotate(-P.rotation.y+Math.PI);g.fillStyle='#ffd23f';g.strokeStyle='#12261d';g.lineWidth=3;g.beginPath();g.moveTo(0,-13);g.lineTo(9,9);g.lineTo(-9,9);g.closePath();g.fill();g.stroke();g.restore()}
/* ---------- antarmuka ---------- */
$('sw').innerHTML=SW.map((c,i)=>`<button type="button" data-v="${i}" aria-label="${['Oranye','Biru','Kuning','Merah muda','Hijau'][i]}" style="background:${c}"></button>`).join('');
const press=(b,v)=>b.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.v==v));press($('sw'),0);
$('av').onclick=e=>{const v=e.target.dataset.v;if(v){S.av=v;press($('av'),v);dress()}};$('sw').onclick=e=>{const v=e.target.dataset.v;if(v){S.col=+v;press($('sw'),v);dress()}};
/* ---------- login: nama panggilan + kelas ---------- */

$('kls').innerHTML=Object.keys(KELAS).map(k=>`<option value="${k}">Kelas ${k}</option>`).join('');
function rombel(){const o=new Option('Pilih nama kelas','');o.disabled=o.selected=true;$('rom').replaceChildren(o,...KELAS[$('kls').value].map(n=>new Option(rapi(n),n)))}
$('kls').value=S.kls;rombel();S.rom=$('rom').value;
$('kls').onchange=()=>{rombel();S.kls=$('kls').value;S.rom=$('rom').value;salah('')};$('rom').onchange=()=>{S.rom=$('rom').value;salah('')};
$('nama').oninput=()=>{S.nama=$('nama').value;salah('')};
$('info1').textContent=API.lokal?'Mode coba: nilai tersimpan di browser ini saja.':'Pernah ikut? Tulis nama yang sama untuk melanjutkan.';
function salah(t,i='err'){$(i).textContent=t;$(i).hidden=!t}
function layar(i){for(const k of['f','s2','s3','s4'])$(k).hidden=k!=i}
let calon=null,sibuk=false;
async function kirim(btn,teks,err,f){if(sibuk)return;sibuk=true;const t=btn.textContent;btn.disabled=true;btn.textContent=teks;salah('',err);try{await f()}catch(e){salah(e.message,err)}finally{sibuk=false;btn.disabled=false;btn.textContent=t}}
const siapa=n=>({nama:n??S.nama,kelas:S.kls,rombel:S.rom});
function tampil(r){
  if(r.status=='ada'){calon=r.siswa;calon.nilai||={};S.av=calon.avatar;S.col=calon.slayer;dress();const n=Object.keys(calon.nilai).length,p=Object.values(calon.nilai).reduce((a,b)=>a+b,0);$('n3').textContent=calon.nama;$('d3').textContent=`Kelas ${calon.kelas} ${rapi(calon.rombel)}. ${n?`${p} poin dari ${n} lomba.`:'Belum ada lomba yang selesai.'}`;layar('s3')}
  else if(r.status=='mirip'){$('mr').replaceChildren(...r.nama.map(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>kirim(b,'Membuka...','err',async()=>tampil(await API.panggil('masuk',{...siapa(n),pasti:true})));return b}));$('baru').textContent=`Bukan, saya ${S.nama}`;layar('s4')}
  else{$('n2').textContent=S.nama;press($('av'),S.av);press($('sw'),S.col);salah('','err2');layar('s2')}}
$('f').onsubmit=e=>{e.preventDefault();S.nama=$('nama').value.trim().replace(/\s+/g,' ');if(!/^\p{L}[\p{L}\d .'-]*$/u.test(S.nama)||S.nama.length<2){salah('Isi nama panggilanmu dengan huruf, minimal 2 huruf.');$('nama').focus();return}
  if(!$('rom').value){salah('Pilih nama kelasmu dulu, ya.');$('rom').focus();return}S.rom=$('rom').value;
  kirim($('masuk'),'Mencari...','err',async()=>tampil(await API.panggil('masuk',siapa())))};
$('baru').onclick=()=>tampil({status:'baru'});
$('daftar').onclick=()=>kirim($('daftar'),'Mendaftar...','err2',async()=>{const r=await API.panggil('daftar',{...siapa(),avatar:S.av,slayer:S.col});if(r.status=='ada')tampil(r);else mulai(r.siswa)});
$('lanjut').onclick=()=>mulai(calon);
$('bukan').onclick=()=>{layar('f');salah(`Nama ${calon.nama} sudah dipakai di kelas ini. Tambahkan huruf, misalnya ${calon.nama} R.`);$('nama').focus()};
document.querySelector('[data-back]').onclick=()=>layar('f');
function mulai(s){Object.assign(S,{id:s.id,nama:s.nama,kls:String(s.kelas),rom:s.rombel,av:s.avatar,col:+s.slayer,nilai:{...s.nilai},koin:s.koin||0,sehat:s.sehat||0,harian:JSON.parse(JSON.stringify(s.harian||{})),ops:[...(s.ops||[])]});for(const q of API.antre())if(q.id==S.id)API.terapkan(S,q);dress();enter()}
function bukaMenu(v){$('hud').classList.toggle('buka',v);$('menu').textContent=v?'Tutup':'Menu';$('menu').setAttribute('aria-expanded',v)}
$('menu').onclick=()=>bukaMenu(!$('hud').classList.contains('buka'));
for(const i of ['rt','em'])$(i).addEventListener('click',e=>{if(e.target.closest('button'))bukaMenu(false)});
$('c').addEventListener('pointerdown',()=>bukaMenu(false));
function hud(){$('hn').textContent=S.nama;$('hk').textContent=`Kelas ${S.kls} ${rapi(S.rom)}`;$('pts').textContent=total()+' poin';$('koin').textContent=S.koin+' koin jajan';$('pk').textContent=`${pangkat()}, ${Object.keys(S.nilai).length} dari ${L.length} lomba`}
const status=()=>{const n=API.antre().length;$('simpan').textContent=API.lokal?'Mode coba':n?'Menunggu internet untuk menyimpan':'Nilai tersimpan'};API.berubah=status;
function enter(){mode='play';bukaMenu(false);S.on=true;$('reg').hidden=true;$('hud').hidden=false;document.activeElement?.blur();yaw=0;pit=.2;P.rotation.y=Math.PI;hud();status();daftarLomba();OL_.masuk()}
function keluar(){OL_.pergi();document.querySelectorAll('dialog[open]').forEach(d=>d.close());LB.batal();near=null;$('near').hidden=true;$('hud').hidden=true;Object.assign(S,{id:'',nama:'',on:false,nilai:{},koin:0,sehat:0,harian:{},ops:[],av:'l',col:0});calon=null;$('nama').value='';rombel();S.rom='';salah('');dress();P.position.set(5.6,.02,37.6);P.rotation.set(0,0,0);yaw=0;mode='reg';layar('f');$('reg').hidden=false}
$('ganti').onclick=keluar;
const pangkat=()=>{const t=total();return t>=1100?'Juara':t>=700?'Bintang':t>=300?'Jagoan':'Pemula'};
let diam=Date.now();for(const e of['pointerdown','keydown','pointermove'])addEventListener(e,()=>{diam=Date.now()},{passive:true});
setInterval(()=>{if(mode!='reg'&&Date.now()-diam>6e5)keluar()},15000);
function catat(o){const q={...o,id:S.id,uid:Date.now().toString(36)+Math.random().toString(36).slice(2,6),hari:API.hariIni()};if(!API.terapkan(S,q))return false;API.catat(q);hud();return true}
function simpanNilai(l,n){const b=S.nilai[l]||0;catat({op:'nilai',lomba:l,skor:n});hud();daftarLomba();return b}
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function daftarLomba(){$('ls').innerHTML=[['Akademik',AK],['Olahraga & karakter',OL]].map(([t,c])=>`<div><h3>${t.replace('&','&amp;')}</h3>${L.map((p,i)=>p.c==c?`<button data-i="${i}" style="background:${c}">${p.n in S.nilai?`<span>${S.nilai[p.n]}</span>`:''}${p.n}</button>`:'').join('')}</div>`).join('')+`<div><h3>Jelajah sekolah</h3>${SK.tempat.map((t,i)=>`<button data-t="${i}" style="background:#1f7a4c">${t[0]}</button>`).join('')}</div>`}daftarLomba();
function go(p){let x=p.x+Math.sin(p.h)*2.2,z=p.z+Math.cos(p.h)*2.2;if(hit(x,z)||Math.abs(gy(x,z)-gy(p.x,p.z))>.5){x=p.x;z=p.z}pindah(x,z,p.h)}
function pindah(x,z,h){P.position.set(x,gy(x,z),z);P.rotation.set(0,h+Math.PI,0);yaw=h;pit=.2;camera(0,true)}
$('ls').onclick=e=>{const b=e.target.closest('button'),i=b?.dataset.i,t=b?.dataset.t;if(i){$('list').close();go(L[i])}if(t){$('list').close();const[,x,z,h]=SK.tempat[t];pindah(x,z,h*D)}};$('bl').onclick=()=>{$('list').showModal()};
function info(p){for(const k in K)K[k]=0;if(p.buka)return p.buka();$('info').style.setProperty('--c',p.c);$('it').textContent=p.n;$('i1').textContent=p.c==AK?'Akademik':'Olahraga dan karakter';$('i2').textContent=p.d;$('i3').textContent=p.l;const ak=L.filter(q=>q.c==AK&&q.n in S.nilai&&q.n!=p.n).length,ok=p.n!='Cerdas Cermat (final)'||ak>=4;$('play').hidden=!ok;$('play').onclick=()=>{$('info').close();main(p)};$('i4').textContent=ok?(p.n in S.nilai?`Nilai terbaikmu ${S.nilai[p.n]}. Boleh diulang, yang dihitung nilai terbaik.`:'Nilai paling tinggi 100. Boleh diulang, yang dihitung nilai terbaik.'):`Final masih terkunci. Selesaikan 4 lomba akademik dulu, kamu sudah ${ak}.`;$('info').showModal()}
$('no').onclick=()=>near&&info(near);
function main(p){for(const k in K)K[k]=0;mode='game';near=null;$('near').hidden=true;$('hud').hidden=true;LB.mulai(p)}
function selesai(p){mode='play';$('hud').hidden=false;hud();for(const m of['a','l'])P[m].forEach((q,i)=>q.rotation.set(0,0,m=='a'?(i?.22:-.22):0));P.visible=true;go(p)}
async function juara(){$('jr').showModal();const t=$('jl');t.textContent='Memuat...';try{const d=await API.panggil('juara',{});if(!d.length){t.textContent='Belum ada poin. Ayo jadi kelas pertama!';return}const mx=d[0].poin||1;t.replaceChildren(...d.map((k,i)=>{const e=document.createElement('div');e.className='jb'+(i<3?' j'+i:'');const a=document.createElement('b'),b=document.createElement('span'),c=document.createElement('strong'),f=document.createElement('i');a.textContent=i+1;b.textContent=`${k.kelas} ${rapi(k.rombel)}`;c.textContent=`${k.poin} poin, ${k.peserta} siswa`;f.style.width=k.poin/mx*100+'%';e.append(f,a,b,c);return e}))}catch(e){t.textContent=e.message}}
$('jb').onclick=juara;if(touch)$('no').textContent='Buka lomba';
/* ---------- putaran utama ---------- */
let last=0,mt=0;
function size(){ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
function step(dt,t){document.body.classList.toggle('gerak',mode=='play'||(mode=='game'&&LB.jalan&&!LB.diam));const p=P.position;
  if(mode=='play'){if(!document.querySelector('dialog[open]'))move(dt);p.y+=(gy(p.x,p.z)-p.y)*Math.min(1,dt*14);let b=null,m=2.1;for(const q of [...L,...AM]){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<m){m=d;b=q}}
    if(b!==near){near=b;$('near').hidden=!b;if(b){$('nt').textContent=b.n;$('no').textContent=b.tombol||(touch?'Buka lomba':'Buka (E)');$('nc').textContent=b.ket?b.ket:b.c==AK?'Lomba akademik':'Lomba olahraga dan karakter'}}if((mt+=dt)>.1){mt=0;map()}}
  else if(mode=='reg'&&!calm)P.a[1].rotation.z=2.5+Math.sin(t*5)*.25;
  if(mode=='play'&&P.a[1].rotation.z>1&&!P.emot)P.a[1].rotation.z=.22;
  if(mode=='game'){if(LB.jalan&&!LB.diam)move(dt);if(LB.jalan)P.position.y+=(gy(P.position.x,P.position.z)-P.position.y)*Math.min(1,dt*14);LB.up(dt,t)}
  OL_.up(dt,t);
  if(!calm){for(const n of npc){const a=t*4+n.ph;if(n.k=='cheer'){n.position.y=n.y0+Math.abs(Math.sin(a))*.22;n.a[0].rotation.z=-2.6;n.a[1].rotation.z=2.6}else if(n.k=='idle')n.rotation.z=Math.sin(a*.4)*.03}
    if(mode!='game')robot.rotation.y=Math.sin(t*.8)*.6;cm.rotation.y=t*.003}
  for(const n of npc)if(n.k=='pull'){n.position.x=n.x0+(tali.position.x+7);n.a[0].rotation.x=n.a[1].rotation.x=-1.15;n.rotation.x=0;n.children[0].rotation.x=-.16+(calm?0:Math.sin(t*3)*.05)}
  for(const q of L){q.o.rotation.y=calm?0:t*1.5;const d=Math.hypot(q.x-cam.position.x,q.z-cam.position.z);if(q.s)q.s.visible=mode=='play'&&d<42&&d>5;q.o.visible=mode!='game'}
  for(const a of AM)if(a.s){const d=Math.hypot(a.x-cam.position.x,a.z-cam.position.z);a.s.visible=mode=='play'&&d<34&&d>8}
  camera(dt,mode=='reg')}
function loop(ms){const t=ms/1000,dt=Math.min(.05,t-last);last=t;step(dt,t);ren.render(sc,cam);window.__stop||requestAnimationFrame(loop)}
function start(s){if(s?.S){Object.assign(S,s.S);S.nilai??={};$('nama').value=S.nama;$('kls').value=S.kls;rombel();if(KELAS[S.kls].includes(S.rom))$('rom').value=S.rom;S.rom=$('rom').value;if(!S.id)S.on=false;press($('av'),S.av);press($('sw'),S.col);dress();P.position.set(S.x,gy(S.x,S.z),S.z);if(S.on)enter()}
  requestAnimationFrame(loop)}
const fonts=document.fonts?.load?Promise.race([document.fonts.load('800 40px "Baloo 2"'),new Promise(r=>setTimeout(r,2500))]):Promise.resolve();fonts.catch(()=>{}).then(late);
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S:{...S,x:P.position.x,z:P.position.z}}));hot?.ready?hot.ready(start):start(hot?.data);
window.M={AM,catat,pindah,hit,grup,T,V,sc,cam,flat,mat,Batch,SPH,D,SW,L,S,AK,kid,pose,gy,robot,ball,keeper,spot,tali,tim,isiPapan,simpanNilai,selesai,go,calm,touch,rapi,mode:()=>mode,P:()=>P,ulang:p=>main(p),daftar:()=>$('list').showModal()};
window.__g={S,L,hit,bisa,go,step,ren,sc,cam,P:()=>P,info,shot(){step(0,1);camera(0,true);ren.render(sc,cam)},view(x,z,y,p,d=6.2){P.position.set(x,gy(x,z),z);yaw=y;pit=p;dist=d}};
}
