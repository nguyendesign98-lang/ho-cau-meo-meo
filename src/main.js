import * as THREE from 'three';
import {EffectComposer,RenderPass,EffectPass,BloomEffect,Effect} from 'postprocessing';
const ART=['sky','mountains','shore','cat-head','cat-head-closed','cat-body','cat-tail'];
const TX=await (async()=>{const L=new THREE.TextureLoader(),out={};let n=0;const el=document.getElementById('load');
 try{await Promise.all(ART.map(k=>new Promise((res,rej)=>L.load('./art/'+k+'.webp',t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;out[k]=t;n++;if(el)el.textContent='Đang vẽ hồ câu… '+Math.round(n/ART.length*100)+'%';res()},undefined,rej))));return out}catch(e){return null}})();
(()=>{
const $=id=>document.getElementById(id);
if(!TX){$('load').textContent='Không tải được hình ảnh, hãy thử tải lại trang.';return}
/* =================== DỮ LIỆU =================== */
const RAR={c:{n:'Thường',col:'#6cc35e',w:60},u:{n:'Khá hiếm',col:'#3d9cff',w:26},r:{n:'Hiếm',col:'#a25cff',w:10},e:{n:'Cực hiếm',col:'#ff8a3d',w:3},l:{n:'Huyền thoại',col:'#ff4f8b',w:.8}};
const FISH=[
{id:'bong',n:'Cá Bống Kẹo',r:'c',c:0xffa7c4,a:0xff6f9f,b:0xfff0f5,w:[.2,.6],s:.25,p:5,sx:1.25,sy:.85,sz:.62,d:'Nhỏ xíu, hồng như kẹo bông.'},
{id:'vang',n:'Cá Vàng Mũm Mĩm',r:'c',c:0xffa53a,a:0xffd36b,b:0xfff3c9,w:[.3,.9],s:.3,p:6,sx:1.15,sy:.95,sz:.7,d:'Ăn nhiều quá nên tròn vo.'},
{id:'ro',n:'Cá Rô Bạc Hà',r:'c',c:0x6fd8bc,a:0x2fa88c,b:0xeafff8,w:[.4,1.2],s:.35,p:8,sx:1.35,sy:.9,sz:.62,d:'Mát lạnh như kẹo bạc hà.'},
{id:'thu',n:'Cá Thu Biển Xanh',r:'u',c:0x4f7ff0,a:0xb4caff,b:0xeef3ff,w:[1,2.6],s:.5,p:18,sx:1.6,sy:.78,sz:.6,d:'Bơi nhanh, khoẻ re.',lines:1},
{id:'noc',n:'Cá Nóc Bánh Bao',r:'u',c:0xffd84d,a:0xffa94d,b:0xfffbe8,w:[.5,1.6],s:.45,p:20,sx:1,sy:1,sz:.95,d:'Giận lên là phồng như bánh bao.',spk:1,dots:1},
{id:'koi',n:'Cá Koi Hoa Đào',r:'r',c:0xfff6f0,a:0xff5a5f,b:0xffffff,w:[2,5],s:.62,p:45,sx:1.55,sy:.82,sz:.62,d:'Mang may mắn tới cả hồ.',spots:1},
{id:'he',n:'Cá Hề Cam Sọc',r:'r',c:0xff7b29,a:0xffffff,b:0xffd7b8,w:[.3,.9],s:.6,p:40,sx:1.25,sy:.95,sz:.6,d:'Lúc nào cũng tươi cười.',stripes:1},
{id:'map',n:'Cá Mập Bé Bỏng',r:'e',c:0x8aa2bb,a:0xd5e2ef,b:0xffffff,w:[6,14],s:.85,p:120,sx:1.9,sy:.8,sz:.7,d:'Trông dữ vậy thôi chứ hiền khô.',shark:1},
{id:'rong',n:'Cá Rồng Cầu Vồng',r:'l',c:0xb57bff,a:0xffd166,b:0xffffff,w:[10,25],s:1,p:400,sx:2,sy:.8,sz:.6,d:'Truyền thuyết của hồ, lấp lánh bảy màu.',rainbow:1}];
const BAIT_COST=[30,100,250,600];
// cần câu: cùng một mô hình, khác màu và vài chi tiết trang trí; lv là sức kéo / độ bền dây
const RODS=[
 {n:'Cần Xanh Biển',d:'Cần quen thuộc, nhẹ tay.',cost:0,lv:1,blank:0x1f3f86,fit:0xffcf6a,reel:0xfff6fb,grip:0xffffff,knob:0xff7aa8,butt:0x2a2233},
 {n:'Cần Hoa Đào',d:'Kéo nhanh hơn, dây bền hơn. Có hoa đào treo ở cán.',cost:150,lv:3,blank:0xff9ec8,fit:0xf6c2b0,reel:0xffffff,grip:0xffe3ec,knob:0xffd166,butt:0xd94f86,deco:'dao'},
 {n:'Cần Ngọc Rồng',d:'Mạnh nhất hồ, quấn chỉ vàng, tua đỏ may mắn.',cost:500,lv:5,blank:0x0b8f74,fit:0xffc94a,reel:0x24324a,grip:0x7a4a33,knob:0xff4d4d,butt:0x1d1420,deco:'rong'}];
const KEY='hocau-meo-v1';
const st={coins:0,got:{},rod:1,bait:0,snd:true,hq:null};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
// bản cũ nâng cấp cần theo cấp 1–5: đổi sang các cần tương ứng đã sở hữu
if(!Array.isArray(st.owned)){st.owned=[0];if(st.rod>=3)st.owned.push(1);if(st.rod>=5)st.owned.push(2);st.rodSel=st.owned[st.owned.length-1]}
if(!st.owned.includes(st.rodSel))st.rodSel=0;st.rod=RODS[st.rodSel].lv;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* =================== ÂM THANH =================== */
let ac=null;
function au(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}loadSfx()}if(ac&&ac.state==='suspended')ac.resume()}
// âm thanh thu sẵn (public/sfx); thiếu file thì quay về âm tổng hợp
const SFXN=['ui_click','ui_open','cast','plop','nibble','bite','splash','catch','victory','coin','lose','buy','reeds','fight'],SFX={};
function loadSfx(){if(!ac)return;SFXN.forEach(n=>fetch('./sfx/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).then(buf=>SFX[n]=buf).catch(()=>{}))}
function sfx(n,v,rate){if(!ac||!st.snd)return !st.snd;const b=SFX[n];if(!b)return false;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=v===undefined?.8:v;s.connect(g).connect(ac.destination);s.start();return true}
const bgm=new Audio('./sfx/bgm.mp3');bgm.loop=true;bgm.volume=.45;bgm.preload='auto';
const bgmOn=()=>{if(st.snd){const p=bgm.play();if(p&&p.catch)p.catch(()=>{})}else bgm.pause()};
function tone(f,d,type,v,f2,delay){if(!ac||!st.snd)return;const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v,fq){if(!ac||!st.snd)return;const n=ac.sampleRate*d,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq||1400;g.gain.value=v||.25;s.connect(f).connect(g).connect(ac.destination);s.start()}
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
// tiếng thác nước + gió nhẹ
let amb=null;
function ambience(){if(!ac||amb)return;const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.97+(Math.random()*2-1)*.03;c[i]=l*3}
 const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;amb=ac.createGain();amb.gain.value=st.snd?.1:0;bgmOn();s.connect(f).connect(amb).connect(ac.destination);s.start()}

/* =================== RENDERER =================== */
const cv=$('c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false,depth:true});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.outputColorSpace=THREE.SRGBColorSpace;
const lin=c=>new THREE.Color(c);
const scene=new THREE.Scene();
const HOR=new THREE.Color().setRGB(.78,.9,1,THREE.SRGBColorSpace);
scene.fog=new THREE.Fog(HOR.clone(),70,560);
const cam=new THREE.PerspectiveCamera(50,1,.1,1200);
const CAM0=new THREE.Vector3(0,3.6,12.6),LOOK=new THREE.Vector3(0,1.1,-3);
cam.position.copy(CAM0);cam.lookAt(LOOK);
const composer=new EffectComposer(R,{frameBufferType:THREE.HalfFloatType,multisampling:Math.min(4,R.capabilities.maxSamples||0)});
composer.addPass(new RenderPass(scene,cam));
const bloom=new BloomEffect({intensity:.5,luminanceThreshold:.96,luminanceSmoothing:.2,mipmapBlur:true,radius:.72});
class Grade extends Effect{constructor(){super('Grade',`uniform float ex;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){vec3 c=inputColor.rgb*ex;c=c/(1.+max(c-.85,0.)*.6);
  float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.06),0.);
  c*=mix(vec3(.96,.98,1.04),vec3(1.02,1.,.97),smoothstep(.03,.5,l));
  vec2 q=uv-.5;c*=1.-dot(q,q)*.35;outputColor=vec4(c,inputColor.a);}`,{uniforms:new Map([['ex',new THREE.Uniform(1.)]])})}}
const grade=new Grade();
composer.addPass(new EffectPass(cam,bloom,grade));

/* =================== HỖ TRỢ =================== */
function ctex(w,h,draw,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);if(srgb!==false)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const RAMP=(()=>{const d=new Uint8Array(64*4);for(let i=0;i<64;i++){const v=Math.round(255*(.42+.58*ss(.44,.56,i/63)));d.set([v,v,v,255],i*4)}const t=new THREE.DataTexture(d,64,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const U={t:{value:0}};
const RIMSRC='vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;';
const NZGLSL='float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vnz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}';
function M(c,o,f){f=f||{};const rim=f.rim===undefined?.35:f.rim,wind=f.wind||0,nz=f.nz||0;o=Object.assign({},o||{});if(o.emissive!==undefined)o.emissive=lin(o.emissive);
 const m=new THREE.MeshToonMaterial(Object.assign({color:lin(c),gradientMap:RAMP},o));
 m.onBeforeCompile=s=>{
  if(wind||nz){s.uniforms.uT=U.t;s.vertexShader='uniform float uT;\nvarying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(wind?`
   #ifdef USE_INSTANCING
   vec3 iw=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
   #else
   vec3 iw=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
   #endif
   transformed.x+=sin(uT*1.7+iw.x*.6+iw.z*.4+position.y*1.5)*${wind.toFixed(3)};
   transformed.z+=cos(uT*1.3+iw.z*.5+position.x*1.5)*${(wind*.6).toFixed(3)};`:'')+'\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;')}
  if(nz){s.fragmentShader='varying vec3 vWP;\n'+NZGLSL+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.86+.26*vnz(vWP.xz*.35)+.08*vnz(vWP.xz*2.7);')}
  if(rim)s.fragmentShader=s.fragmentShader.replace(RIMSRC,RIMSRC+`\nfloat rimF=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);\noutgoingLight+=mix(diffuseColor.rgb,vec3(1.0,0.95,0.86),0.5)*smoothstep(0.6,0.95,rimF)*${rim.toFixed(2)};`)};
 m.customProgramCacheKey=()=>'r'+rim+'w'+wind+'n'+nz;return m}
const OL=new THREE.MeshBasicMaterial({color:lin(0x3b2b4a),side:THREE.BackSide});
const ol=(m,s)=>{const o=new THREE.Mesh(m.geometry,OL);o.scale.setScalar(s||1.035);m.add(o);return m};
const mk=(g,m,x,y,z,p,cast)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=cast!==false;(p||scene).add(o);return o};
const SPH=new THREE.SphereGeometry(.5,40,28);
function merge(geos){let n=0;const gs=geos.map(g=>{g=g.index?g.toNonIndexed():g;n+=g.attributes.position.count;return g});
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3).fill(1);let o=0;
 gs.forEach(g=>{pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(g.attributes.color)col.set(g.attributes.color.array,o*3);o+=g.attributes.position.count});
 const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(pos,3));m.setAttribute('normal',new THREE.BufferAttribute(nor,3));m.setAttribute('color',new THREE.BufferAttribute(col,3));return m}
const softTex=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const blobTex=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(40,30,60,.55)');g.addColorStop(1,'rgba(40,30,60,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
function blob(x,y,z,s,sy){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));m.position.set(x,y,z);m.scale.set(s,1,sy||s);scene.add(m);return m}
function eyeTex(c1,c2,lash){return ctex(128,128,(x)=>{x.beginPath();x.arc(64,64,62,0,7);x.fillStyle='#2a1a38';x.fill();
 const g=x.createLinearGradient(0,8,0,120);g.addColorStop(0,c1);g.addColorStop(1,c2);x.beginPath();x.arc(64,67,53,0,7);x.fillStyle=g;x.fill();
 x.beginPath();x.ellipse(64,62,24,33,0,0,7);x.fillStyle='#180f26';x.fill();
 x.fillStyle='#fff';x.beginPath();x.ellipse(86,38,17,13,-.5,0,7);x.fill();x.beginPath();x.arc(44,92,7,0,7);x.fill();
 x.globalAlpha=.3;x.beginPath();x.ellipse(64,104,32,10,0,0,7);x.fill();x.globalAlpha=1;if(lash){x.strokeStyle='#2a1208';x.lineWidth=9;x.lineCap='round';x.beginPath();x.arc(64,66,60,Math.PI*1.08,Math.PI*1.92);x.stroke();x.lineWidth=6;x.beginPath();x.moveTo(118,40);x.lineTo(127,30);x.stroke()}})}

/* =================== BẦU TRỜI =================== */
const SUN_DIR=new THREE.Vector3(.55,.3,-1).normalize();
const SKYFN=`uniform vec3 sd;vec3 skyCol(vec3 d){float y=max(d.y,-.05);
 vec3 c=mix(vec3(.78,.9,1.),vec3(.36,.7,.98),smoothstep(0.,.12,y));c=mix(c,vec3(.07,.36,.82),smoothstep(.12,.7,y));
 float s=max(dot(d,sd),0.);c+=vec3(1.,.8,.55)*pow(s,4.)*.28*(1.-smoothstep(0.,.6,y))+vec3(1.,.88,.66)*pow(s,48.)*.45;
 return pow(c,vec3(2.2));}`;
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sd:{value:SUN_DIR}},
 vertexShader:'varying vec3 vd;void main(){vd=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:SKYFN+`varying vec3 vd;void main(){vec3 d=normalize(vd);vec3 c=skyCol(d);float s=max(dot(d,sd),0.);c+=vec3(5.,4.3,3.4)*smoothstep(.9982,.9989,s);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));



/* =================== CẢNH VẼ 2.5D =================== */
// mỗi lớp tranh là một mặt phẳng ở xa; mặt nước tính phản chiếu từ đúng các lớp này
const NZF='float fold(float u){return 1.-abs(mod(u,2.)-1.);}';
const LAYER=[{k:'sky',z:-600,kind:0},{k:'mountains',z:-220,kind:1},{k:'shore',z:-40,kind:2}];
const LU={t:U.t};
LAYER.forEach((L,i)=>{L.p=new THREE.Vector4(0,0,1,1);
 L.m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{map:{value:TX[L.k]},t:U.t,kind:{value:L.kind}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NZGLSL+NZF+`uniform sampler2D map;uniform float t,kind;varying vec2 vUv;
   void main(){float u=vUv.x*3.-1.,f=1.-vUv.y;vec2 uv=vec2(fold(u),vUv.y);
    if(kind>1.5){float sw=smoothstep(.72,.3,f)*smoothstep(.2,.3,uv.x);uv.x+=sin(t*1.3+f*9.+uv.x*13.)*.0008*sw;}
    vec4 c=texture2D(map,uv);
    if(kind>1.5){float r=step(.104,uv.x)*step(uv.x,.146)*step(.37,f)*step(f,.75);
     float w=r*smoothstep(.55,.8,min(c.r,min(c.g,c.b)));
     float n=vnz(vec2(uv.x*300.,f*14.-t*4.5))*.6+vnz(vec2(uv.x*700.,f*36.-t*7.))*.4;
     c.rgb=mix(c.rgb,c.rgb*(.72+.5*n),w);
     c.rgb*=1.-.13*smoothstep(.45,.8,vnz(vec2(u*2.5-t*.025,f*1.6+t*.006)));}
    if(kind>.5&&kind<1.5){float m=vnz(vec2(u*4.+t*.015,f*5.))*.6+vnz(vec2(u*9.-t*.02,f*11.))*.4;c.rgb=mix(c.rgb,vec3(.8,.88,1.),.35*m*smoothstep(.5,.8,f));}
    gl_FragColor=c;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));
 L.m.renderOrder=-10+i;L.m.frustumCulled=false;scene.add(L.m)});
const hitV=new THREE.Vector3();
function hitZ(nx,ny,Z){hitV.set(nx,ny,.5).unproject(cam).sub(cam.position).normalize();return cam.position.clone().addScaledVector(hitV,(Z-cam.position.z)/hitV.z)}
// sắp xếp tranh theo khung hình: lấy mặt phẳng bờ hồ làm thước đo
function layout(){cam.position.copy(CAM0);cam.lookAt(LOOK);cam.updateMatrixWorld();
 const Z=LAYER[2].z,c=[[-1,-1],[1,-1],[-1,1],[1,1],[0,1]].map(a=>hitZ(a[0],a[1],Z));
 const visW=Math.max(c[1].x,c[3].x)-Math.min(c[0].x,c[2].x),top=Math.max(c[2].y,c[3].y,c[4].y),A=Math.max(6,top);
 const Ws=Math.min(visW*1.12,1.5*2.25*A),Hs=Ws/1.5,eye=CAM0.y,D0=CAM0.z-Z;
 const put=(L,W,H,cx,cy)=>{const k=(CAM0.z-L.z)/D0;L.p.set(cx*k,eye+(cy-eye)*k,W*k,H*k);L.m.position.set(L.p.x,L.p.y,L.z);L.m.scale.set(L.p.z*3,L.p.w,1)};
 put(LAYER[2],Ws,Hs,0,-.12+(.743-.5)*Hs);
 const Wm=Math.min(Math.max(Ws*1.1,visW*1.04),1.5*1.9*A),Hm=Wm/1.5;put(LAYER[1],Wm,Hm,0,.05*Hs+(.75-.5)*Hm);
 const bot=-4,Hk=Math.max(top+4-bot,visW*1.06/1.5),Wk=Hk*1.5;put(LAYER[0],Wk,Hk,0,bot+Hk/2);
 FALL.set(LAYER[2].p.x+(.126-.5)*Ws,Z+.3)}
const FALL=new THREE.Vector2();

/* =================== NƯỚC =================== */
const wave=(x,z,t)=>.09*Math.sin(x*.45+t*1.2)+.07*Math.cos(z*.55+t*.9)+.035*Math.sin((x+z)*.8+t*2);
const WU={t:{value:0},sd:{value:SUN_DIR},tSky:{value:TX.sky},tMt:{value:TX.mountains},tSh:{value:TX.shore},pSky:{value:LAYER[0].p},pMt:{value:LAYER[1].p},pSh:{value:LAYER[2].p},zL:{value:new THREE.Vector3(LAYER[0].z,LAYER[1].z,LAYER[2].z)}};
const WZ0=-40.6,WZ1=15;
const water=new THREE.Mesh(new THREE.PlaneGeometry(400,WZ1-WZ0,160,48).rotateX(-Math.PI/2).translate(0,0,(WZ0+WZ1)/2),new THREE.ShaderMaterial({uniforms:WU,transparent:true,
 vertexShader:`uniform float t;varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);
  w.y+=.09*sin(w.x*.45+t*1.2)+.07*cos(w.z*.55+t*.9)+.035*sin((w.x+w.z)*.8+t*2.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:NZGLSL+NZF+`uniform float t;uniform vec3 sd,zL;uniform sampler2D tSky,tMt,tSh;uniform vec4 pSky,pMt,pSh;varying vec3 wp;
  vec4 smp(sampler2D tx,vec4 P,float Z,vec3 o,vec3 r){vec3 h=o+r*((Z-o.z)/r.z);vec2 uv=vec2(fold((h.x-P.x)/P.z+.5),clamp((h.y-P.y)/P.w+.5,.002,.998));return texture2D(tx,uv);}
  vec3 refl(vec3 o,vec3 r){r.z=min(r.z,-.04);vec3 c=smp(tSky,pSky,zL.x,o,r).rgb;vec4 m=smp(tMt,pMt,zL.y,o,r);c=mix(c,m.rgb,m.a);vec4 s=smp(tSh,pSh,zL.z,o,r);return mix(c,s.rgb,s.a);}
  void main(){
   float a1=wp.x*.45+t*1.2,a3=(wp.x+wp.z)*.8+t*2.;
   vec2 g=vec2(.0405*cos(a1)+.028*cos(a3),-.0385*sin(wp.z*.55+t*.9)+.028*cos(a3));
   vec2 q=wp.xz*1.5;g+=vec2(vnz(q+vec2(t*.6,0.))-vnz(q+vec2(.5,t*.4)),vnz(q+vec2(0.,-t*.5))-vnz(q-vec2(t*.3,.7)))*.1;
   q=wp.xz*4.;g+=vec2(vnz(q+vec2(t,0.))-vnz(q+vec2(.5,t*.8)),vnz(q-vec2(0.,t*.9))-vnz(q-vec2(t*.6,.3)))*.035;
   vec3 n=normalize(vec3(-g.x,1.,-g.y));
   float fz=vnz(wp.xz*vec2(.6,2.5)+t*.3);
   float d=smoothstep(${WZ0.toFixed(2)},-28.,wp.z+fz*1.2-.6)*(1.-.35*smoothstep(3.,14.,wp.z));
   vec3 col=mix(vec3(.55,.93,.85),vec3(.2,.76,.84),smoothstep(0.,.35,d));col=mix(col,vec3(.1,.55,.74),smoothstep(.35,1.,d));col=pow(col,vec3(2.2));
   float c1=vnz(wp.xz*.9+vec2(t*.25,t*.18)),c2=vnz(wp.xz*1.3-vec2(t*.2,-t*.12));
   col+=vec3(.6,.9,.9)*(1.-smoothstep(0.,.05,abs(c1-c2)))*.12*(1.-d*.6);
   vec3 v=normalize(cameraPosition-wp);float fr=.06+.94*pow(1.-max(dot(v,n),0.),4.);
   vec3 nr=normalize(vec3(-g.x*.3,1.,-g.y*.3));vec3 rc=refl(wp,reflect(-v,nr));
   col=mix(col,rc*vec3(.86,.94,.98),clamp(fr*1.3+.04,0.,.8));
   float sp=pow(max(dot(n,normalize(v+sd)),0.),90.);
   float gl=smoothstep(.72,.95,vnz(wp.xz*7.+vec2(t*1.3,-t)))*smoothstep(.55,.95,vnz(wp.xz*3.-t*.7));
   col+=vec3(1.,.95,.82)*(smoothstep(.2,.9,sp)*.15+smoothstep(.03,.5,sp)*gl*5.);
   float foam=1.-smoothstep(.03,.1+fz*.06,d);
   float band=1.-smoothstep(0.,.03,abs(d-(.16+.05*sin(t*1.4+fz*5.))));
   col=mix(col,vec3(1.),clamp(foam+band*.4*(1.-foam),0.,1.)*.85);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));
water.renderOrder=-5;scene.add(water);

/* =================== ÁNH SÁNG =================== */
scene.add(new THREE.HemisphereLight(lin(0xb3cbff),lin(0xffe2b8),.55*Math.PI));
const sun=new THREE.DirectionalLight(lin(0xfff0d8),.95*Math.PI);sun.shadow.radius=2.5;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:60});sun.target.position.set(0,0,4);scene.add(sun,sun.target);
const o3=new THREE.Object3D(),tc=new THREE.Color();
// mù nước dưới chân thác (trong tranh)
const mist=[];for(let i=0;i<10;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,transparent:true,depthWrite:false,opacity:0,color:new THREE.Color(1.1,1.15,1.2)}));s.userData.t=Math.random();s.renderOrder=-4;scene.add(s);mist.push(s)}

/* =================== LÁ SEN, LAU SẬY =================== */
const floaters=[],padTex=ctex(128,128,(x)=>{x.fillStyle='#62c46e';x.beginPath();x.moveTo(64,64);x.arc(64,64,62,.25,6.03);x.closePath();x.fill();x.strokeStyle='rgba(40,120,60,.55)';x.lineWidth=2;for(let i=0;i<12;i++){const a=.35+i*.48;x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58);x.stroke()}x.strokeStyle='rgba(200,255,190,.6)';x.lineWidth=4;x.beginPath();x.arc(64,64,58,.3,5.98);x.stroke()});
const padM=M(0xffffff,{map:padTex,alphaTest:.5,side:THREE.DoubleSide},{rim:.2}),lotusM=M(0xffa6cb,{},{rim:.5}),lotusC=M(0xffe066);
[[-4.5,-1],[-5.6,.4],[5.4,-3.2],[4.2,-2],[-7,-6],[3.5,2.2],[-3,3],[7.5,-9],[-6.4,1.6],[6.2,-.4]].forEach((a,i)=>{const g=new THREE.Group();g.position.set(a[0],0,a[1]);g.rotation.y=i*1.7;scene.add(g);
 const p=mk(new THREE.CircleGeometry(.75,24).rotateX(-Math.PI/2),padM,0,.02,0,g,false);p.scale.setScalar(rand(.7,1.15));p.receiveShadow=true;
 if(i%3===0){const L=new THREE.Group();L.position.set(.1,.06,.1);g.add(L);for(let k=0;k<8;k++){const pe=mk(SPH,lotusM,0,.1,0,L);pe.scale.set(.12,.3,.06);pe.position.set(Math.cos(k*.785)*.09,.1,Math.sin(k*.785)*.09);pe.lookAt(Math.cos(k*.785)*.5,1.2,Math.sin(k*.785)*.5);pe.rotateX(Math.PI/2)}mk(SPH,lotusC,0,.1,0,L).scale.setScalar(.12)}
 floaters.push(g)});
const reedM=M(0x7fbf5a,{},{wind:.05}),tailM=M(0x8a5a3c,{},{wind:.05}),REED=new THREE.CylinderGeometry(.025,.035,1.7,6).translate(0,.85,0),CATT=new THREE.CylinderGeometry(.07,.07,.34,10).translate(0,1.55,0);
const reeds=[];[[-1.8,5.4],[-2.2,5.9],[-2.5,5.2],[1.9,5.6],[2.3,6.1],[2.1,5.1],[-6,4.6],[6.8,4.2],[-8.2,6.5],[8.6,6],[-2.8,6.4],[2.7,6.6]].forEach(a=>{const g=new THREE.Group();g.position.set(a[0],-.1,a[1]);scene.add(g);mk(REED,reedM,0,0,0,g);mk(CATT,tailM,0,0,0,g);
 for(let k=0;k<3;k++){const l=mk(new THREE.PlaneGeometry(.06,1.1).translate(0,.55,0),M(0x8fd06a,{side:THREE.DoubleSide},{wind:.08}),rand(-.08,.08),0,rand(-.08,.08),g);l.rotation.set(rand(-.3,.3),rand(0,6),rand(-.35,.35))}
 g.userData.o=Math.random()*6;reeds.push(g)});

/* =================== CẦU GỖ =================== */
function woodTex(seed,base){return ctex(256,64,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.strokeStyle=`rgba(110,65,35,${rand(.12,.35)})`;x.lineWidth=rand(1,2.5);const y0=rand(0,h);x.beginPath();x.moveTo(0,y0);for(let X=0;X<=w;X+=16)x.lineTo(X,y0+Math.sin(X*.03+i+seed)*rand(1,3));x.stroke()}
 for(let k=0;k<(seed%2);k++){const kx=rand(30,w-30),ky=rand(15,h-15);x.strokeStyle='rgba(100,55,30,.45)';x.lineWidth=2;for(let r=2;r<7;r+=2.5){x.beginPath();x.ellipse(kx,ky,r*2,r*.8,0,0,7);x.stroke()}}
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,240,210,.25)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(60,30,10,.25)');x.fillStyle=g;x.fillRect(0,0,w,h)})}
const woods=[0,1,2].map(i=>M(0xffffff,{map:woodTex(i,['#d9a06a','#cb8f5a','#e0ad78'][i])},{rim:.25}));
const darkWood=M(0xffffff,{map:woodTex(5,'#9c6a45')},{rim:.15});
const PLANK=new THREE.BoxGeometry(2.6,.12,.66);
for(let i=0;i<11;i++){const p=mk(PLANK,woods[i%3],rand(-.03,.03),.5+rand(-.015,.015),5.6+i*.72);p.receiveShadow=true;p.rotation.y=rand(-.02,.02);p.rotation.z=rand(-.012,.012)
 ;[-1.1,1.1].forEach(x=>mk(new THREE.CylinderGeometry(.018,.018,.02,6),M(0x6d6d7a),x,.565,p.position.z,null,false))}
[-1,1].forEach(s=>{const b=mk(new THREE.BoxGeometry(.18,.18,8.2),darkWood,s*.95,.35,9.4);b.receiveShadow=true});
const ropeTex=ctex(64,16,(x,w,h)=>{x.fillStyle='#e6cf9a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(150,110,60,.6)';x.lineWidth=3;for(let i=-2;i<10;i++){x.beginPath();x.moveTo(i*8,0);x.lineTo(i*8+10,h);x.stroke()}});
ropeTex.wrapS=ropeTex.wrapT=THREE.RepeatWrapping;ropeTex.repeat.set(10,1);const ropeM=M(0xffffff,{map:ropeTex},{rim:.25});
[[-1.25,5.3,1.25],[1.25,5.3,.95],[-1.25,9.2,.62],[1.25,9.2,.62],[-1.25,12.8,.62],[1.25,12.8,.62]].forEach(a=>{const top=a[2];const p=mk(new THREE.CylinderGeometry(.13,.14,top+1.6,14),darkWood,a[0],top-(top+1.6)/2,a[1]);p.receiveShadow=true;
 mk(new THREE.CylinderGeometry(.15,.15,.05,14),darkWood,a[0],top,a[1]);if(top>.7)for(let k=0;k<3;k++)mk(new THREE.TorusGeometry(.15,.035,8,20),ropeM,a[0],top-.3-k*.07,a[1]).rotation.x=Math.PI/2});
// đèn lồng
const lantern=new THREE.Group();lantern.position.set(-1.25,1.28,5.3);scene.add(lantern);
const metalM=new THREE.MeshStandardMaterial({color:lin(0x3a3140),metalness:.6,roughness:.45});
mk(new THREE.BoxGeometry(.3,.04,.3),metalM,0,0,0,lantern);mk(new THREE.BoxGeometry(.24,.3,.24),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.7,.75)}),0,.17,0,lantern,false);
[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>mk(new THREE.BoxGeometry(.03,.34,.03),metalM,a[0]*.13,.17,a[1]*.13,lantern));
mk(new THREE.ConeGeometry(.24,.16,4),metalM,0,.42,0,lantern).rotation.y=Math.PI/4;mk(new THREE.TorusGeometry(.06,.012,6,16),metalM,0,.54,0,lantern);
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(1,.6,.25)}));glow.position.set(0,.17,0);glow.scale.setScalar(1.2);lantern.add(glow);
// xô gỗ
const bucket=new THREE.Group();bucket.position.set(.9,.56,7.55);scene.add(bucket);
{const bt=woodTex(9,'#c98d58');bt.wrapS=THREE.RepeatWrapping;bt.repeat.set(1,1);const bw=M(0xffffff,{map:bt,side:THREE.DoubleSide},{rim:.3});
 ol(mk(new THREE.CylinderGeometry(.3,.24,.46,24,1,true),bw,0,.23,0,bucket),1.03);mk(new THREE.CircleGeometry(.24,24).rotateX(-Math.PI/2),bw,0,.02,0,bucket);
 const wm=new THREE.Mesh(new THREE.CircleGeometry(.28,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:lin(0x56c3e6)}));wm.position.y=.36;bucket.add(wm);
 [.08,.36].forEach(y=>mk(new THREE.TorusGeometry(.25+y*.12,.018,8,32),metalM,0,y,0,bucket).rotation.x=Math.PI/2);
 const hd=mk(new THREE.TorusGeometry(.3,.012,6,24,Math.PI),metalM,0,.46,0,bucket);hd.rotation.y=.4}
blob(.9,.57,7.55,.9);
// hộp đồ nghề
{const tb=new THREE.Group();tb.position.set(.75,.56,8.55);tb.rotation.y=-.3;scene.add(tb);const gM=M(0x5fae8a,{},{rim:.3});
 ol(mk(new THREE.BoxGeometry(.55,.24,.32),gM,0,.12,0,tb),1.03);ol(mk(new THREE.BoxGeometry(.58,.07,.35),M(0x4c957a),0,.27,0,tb),1.03);
 mk(new THREE.BoxGeometry(.08,.06,.02),new THREE.MeshStandardMaterial({color:lin(0xe8c25a),metalness:1,roughness:.3}),0,.22,.17,tb);
 mk(new THREE.TorusGeometry(.1,.015,6,16,Math.PI),metalM,0,.3,0,tb);blob(.75,.57,8.55,.8,.6)}

/* =================== MÈO MẬP (tranh 2D ghép bộ phận) =================== */
const CS=1.22/650;// mét trên mỗi điểm ảnh của tờ tranh mèo
function part(tex,px,py,ro){const w=tex.image.width*CS,h=tex.image.height*CS;const g=new THREE.PlaneGeometry(w,h).translate((.5-px)*w,(.5-py)*h,0);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));m.renderOrder=6+ro;m.frustumCulled=false;return m}
const cat=new THREE.Group();cat.position.set(-.64,.56,7.25);scene.add(cat);blob(-.64,.567,7.25,.85,.55);
const catBody=part(TX['cat-body'],.5,0,1),head=part(TX['cat-head'],.5,.04,2),tailG=part(TX['cat-tail'],.12,.1,0);
cat.add(tailG,catBody,head);
const BODY_H=TX['cat-body'].image.height*CS,BODY_W=TX['cat-body'].image.width*CS,HEAD_Y=BODY_H*.8;
head.position.set(0,HEAD_Y,.01);tailG.position.set(BODY_W*.28,BODY_H*.12,-.01);catBody.position.z=0;
// hiệu ứng nhỏ quanh mèo: tim khi vui, chữ Z khi ngủ
const heartTex=ctex(64,64,x=>{x.fillStyle='#ff6f9f';x.strokeStyle='#3a2f4f';x.lineWidth=5;x.beginPath();x.moveTo(32,54);x.bezierCurveTo(6,36,8,10,24,12);x.bezierCurveTo(30,13,32,18,32,20);x.bezierCurveTo(32,18,34,13,40,12);x.bezierCurveTo(56,10,58,36,32,54);x.closePath();x.stroke();x.fill();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(22,22,5,3,-.6,0,7);x.fill()});
const zTex=ctex(64,64,x=>{x.font='900 46px "Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=7;x.strokeStyle='#3a2f4f';x.strokeText('z',32,34);x.fillStyle='#fff';x.fillText('z',32,34)});
const catFx=Array.from({length:10},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=9;scene.add(s);return{s,l:0,L:1}});
function fx(tex,sz){const f=catFx.find(f=>f.l<=0);if(!f)return;f.s.material.map=tex;f.s.material.needsUpdate=true;f.L=f.l=rand(1.2,1.8);f.sz=sz*rand(.8,1.2);f.o=rand(0,6);
 f.x=cat.position.x+rand(-.25,.3);f.y=cat.position.y+1.15+rand(0,.15);f.z=cat.position.z+.05;f.s.visible=true}
const CA_KEYS=['stretch','look','swish','shake','hop','nod'],CA_DUR={stretch:1.8,look:2.4,swish:1.4,shake:.6,hop:1,nod:1.6};
let catAct={k:'none',t:0},catActT=3,lastIn=0;
// bóng đổ của mèo: một mảng bóng gộp từ bóng dáng các bộ phận, làm mờ sẵn, chiếu xuống mặt cầu
// cùng hướng nắng với bóng 3D của xô nước (SUN_OFS bên dưới)
const SUN_OFS=new THREE.Vector3(8,14,-8);
const SHL=[SUN_OFS.x/SUN_OFS.y,SUN_OFS.z/SUN_OFS.y],SH_H=.6;
const PROJ=new THREE.Matrix4().set(1,-SHL[0],0,SHL[0]*SH_H, 0,0,0,SH_H, 0,-SHL[1],1,SHL[1]*SH_H, 0,0,0,1);
const catShTex=(()=>{const K=.25/CS,pad=18;// điểm ảnh trên mét (1/4 độ phân giải tranh) và lề cho vùng mờ
 const P=[[TX['cat-tail'],.12,.1,BODY_W*.28,BODY_H*.12],[TX['cat-body'],.5,0,0,0],[TX['cat-head'],.5,.04,0,HEAD_Y]];
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(q=>{const w=q[0].image.width*CS,h=q[0].image.height*CS,l=q[3]-q[1]*w,b=q[4]-q[2]*h;x0=Math.min(x0,l);x1=Math.max(x1,l+w);y0=Math.min(y0,b);y1=Math.max(y1,b+h)});
 const W=Math.ceil((x1-x0)*K)+pad*2,H=Math.ceil((y1-y0)*K)+pad*2,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 P.forEach(q=>{const w=q[0].image.width*CS,h=q[0].image.height*CS,l=q[3]-q[1]*w,t=q[4]-q[2]*h+h;g.drawImage(q[0].image,pad+(l-x0)*K,pad+(y1-t)*K,w*K,h*K)});
 const d=g.getImageData(0,0,W,H),A=new Float32Array(W*H);for(let i=0;i<W*H;i++)A[i]=d.data[i*4+3]/255;
 const blur=(r)=>{const T=new Float32Array(W*H);for(let y=0;y<H;y++){let s=0;for(let x=-r;x<W+r;x++){if(x+r<W)s+=A[y*W+x+r];if(x-r-1>=0)s-=A[y*W+x-r-1];if(x>=0&&x<W)T[y*W+x]=s/(2*r+1)}}
  for(let x=0;x<W;x++){let s=0;for(let y=-r;y<H+r;y++){if(y+r<H)s+=T[(y+r)*W+x];if(y-r-1>=0)s-=T[(y-r-1)*W+x];if(y>=0&&y<H)A[y*W+x]=s/(2*r+1)}}};
 blur(5);blur(5);blur(4);
 for(let i=0;i<W*H;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=255;d.data[i*4+3]=Math.round(Math.min(1,A[i]*1.15)*255)}g.putImageData(d,0,0);
 const t=new THREE.CanvasTexture(c);t.userData={w:W/K,h:H/K,cx:x0-pad/K+W/K/2,cy:y0-pad/K+H/K/2};return t})();
sun.position.copy(sun.target.position).add(SUN_OFS);
const catSh=new THREE.Group();catSh.matrixAutoUpdate=false;scene.add(catSh);
const catShM=new THREE.Mesh(new THREE.PlaneGeometry(catShTex.userData.w,catShTex.userData.h),new THREE.MeshBasicMaterial({map:catShTex,color:lin(0x3a2850),transparent:true,opacity:.74,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
catShM.position.set(catShTex.userData.cx,catShTex.userData.cy,-.02);catShM.renderOrder=5;catShM.frustumCulled=false;catSh.add(catShM);
function catShadow(){cat.updateMatrixWorld();catSh.matrix.multiplyMatrices(PROJ,cat.matrixWorld);catSh.matrixWorldNeedsUpdate=true;
 const up=cat.position.y-.56;catShM.material.opacity=.74*(1-Math.min(.6,up*1.5))}

/* =================== CẦN CÂU =================== */
const rod=new THREE.Group();rod.rotation.order='YXZ';rod.position.set(.85,1.45,10.5);scene.add(rod);
const corkTex=ctex(128,128,(x,w,h)=>{x.fillStyle='#d6ad78';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=`rgba(${rand(120,170)|0},${rand(80,110)|0},${rand(50,70)|0},${rand(.2,.6)})`;x.beginPath();x.arc(rand(0,w),rand(0,h),rand(.5,2.2),0,7);x.fill()}for(let i=1;i<6;i++){x.fillStyle='rgba(120,80,40,.35)';x.fillRect(0,i*h/6,w,2)}});
const corkM=new THREE.MeshStandardMaterial({map:corkTex,roughness:.9,metalness:0});
const blankM=new THREE.MeshStandardMaterial({color:lin(0x1f3f86),metalness:.35,roughness:.18});
const goldM=new THREE.MeshStandardMaterial({color:lin(0xffcf6a),metalness:1,roughness:.25});
const silverM=new THREE.MeshStandardMaterial({color:lin(0xe8eef8),metalness:1,roughness:.18});
const pearlM=new THREE.MeshStandardMaterial({color:lin(0xfff6fb),metalness:.3,roughness:.25});
const buttM=M(0x2a2233),knobM=M(0xff7aa8,{},{rim:.4});mk(new THREE.CylinderGeometry(.075,.08,.07,20),buttM,0,-.3,0,rod);
mk(new THREE.CylinderGeometry(.072,.078,.48,24),corkM,0,-.03,0,rod);
mk(new THREE.CylinderGeometry(.06,.06,.26,24),goldM,0,.34,0,rod);
[.24,.44].forEach(y=>mk(new THREE.TorusGeometry(.064,.012,8,24),goldM,0,y,0,rod).rotation.x=Math.PI/2);
mk(new THREE.CylinderGeometry(.058,.066,.3,24),corkM,0,.62,0,rod);
mk(new THREE.TorusGeometry(.05,.012,8,20),goldM,0,.78,0,rod).rotation.x=Math.PI/2;
// các đoạn cần (để uốn cong)
const SEGL=[1.6,1.5,1.25],SEGR=[[.042,.03],[.03,.02],[.02,.011]],segs=[],guides=[];
let parent=rod,base=.78;
SEGL.forEach((L,i)=>{const s=new THREE.Group();s.position.y=base;parent.add(s);segs.push(s);mk(new THREE.CylinderGeometry(SEGR[i][1],SEGR[i][0],L,16),blankM,0,L/2,0,s);
 [[.5,.07],[1.2,.055]].slice(0,i===2?2:2).forEach((gg,k)=>{const y=gg[0]*L/1.6,r=gg[1]*(1-i*.3);
  const ring=mk(new THREE.TorusGeometry(r,.008,8,20),silverM,0,y,-(SEGR[i][0]+r+.03),s);ring.rotation.x=Math.PI/2;
  mk(new THREE.CylinderGeometry(.006,.006,r+.03,6),silverM,0,y,-(SEGR[i][0]+(r+.03)/2),s).rotation.x=Math.PI/2;
  [-.03,.03].forEach(d=>mk(new THREE.CylinderGeometry(SEGR[i][0]+.006,SEGR[i][0]+.006,.025,16),goldM,0,y+d,0,s));
  const gp=new THREE.Object3D();gp.position.set(0,y,-(SEGR[i][0]+r+.03));s.add(gp);guides.push(gp)});
 parent=s;base=L});
const tip=new THREE.Object3D();tip.position.y=SEGL[2];segs[2].add(tip);mk(new THREE.TorusGeometry(.016,.005,6,12),silverM,0,SEGL[2],-.02,segs[2]);
// máy câu
const reel=new THREE.Group();reel.position.set(0,.34,-.06);rod.add(reel);
mk(new THREE.BoxGeometry(.03,.04,.16),goldM,0,0,-.06,reel);
ol(mk(SPH,pearlM,0,-.02,-.2,reel),1.04).scale.set(.15,.17,.19);
const spool=new THREE.Group();spool.position.set(0,.12,-.2);reel.add(spool);
const lineTex=ctex(32,64,(x,w,h)=>{x.fillStyle='#e9f6ff';x.fillRect(0,0,w,h);x.fillStyle='rgba(140,170,200,.5)';for(let y=0;y<h;y+=4)x.fillRect(0,y,w,1.5)});
mk(new THREE.CylinderGeometry(.065,.065,.09,24),new THREE.MeshStandardMaterial({map:lineTex,roughness:.4}),0,0,0,spool);
mk(new THREE.CylinderGeometry(.075,.08,.025,24),goldM,0,-.055,0,spool);mk(new THREE.CylinderGeometry(.05,.075,.03,24),pearlM,0,.06,0,spool);
const bail=mk(new THREE.TorusGeometry(.085,.008,6,24,Math.PI*1.2),silverM,0,.02,0,spool);bail.rotation.set(0,0,Math.PI/2);
const crank=new THREE.Group();crank.position.set(.1,-.02,-.2);reel.add(crank);
mk(new THREE.CylinderGeometry(.012,.012,.12,8),goldM,.06,0,0,crank).rotation.z=Math.PI/2;
mk(new THREE.BoxGeometry(.02,.12,.02),goldM,.12,-.05,0,crank);ol(mk(new THREE.SphereGeometry(.03,16,12),knobM,.15,-.11,0,crank),1.08);
// chi tiết trang trí riêng từng cần
const DECO={dao:new THREE.Group(),rong:new THREE.Group()};Object.values(DECO).forEach(g=>{g.visible=false;g.position.set(.06,.45,0);g.scale.setScalar(1.7);segs[0].add(g)});
{const pk=M(0xffb3cc,{},{rim:.5}),yl=M(0xffe066),wt=M(0xffffff,{},{rim:.3}),cord=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.16,5),M(0xd94f86));cord.position.set(0,-.06,0);DECO.dao.add(cord);
 const fl=new THREE.Group();fl.position.set(0,-.15,0);DECO.dao.add(fl);for(let k=0;k<5;k++){const a=k/5*Math.PI*2;mk(SPH,pk,Math.cos(a)*.025,Math.sin(a)*.025,0,fl,false).scale.set(.035,.035,.014)}mk(SPH,yl,0,0,.006,fl,false).scale.setScalar(.02);DECO.dao.userData.fl=fl;
 segs.forEach((sg,i)=>[.25,.75].forEach(f=>{const r=mk(new THREE.TorusGeometry(SEGR[i][0]+(SEGR[i][1]-SEGR[i][0])*f+.003,.005,6,16),wt,0,SEGL[i]*f,0,sg,false);r.rotation.x=Math.PI/2;r.userData.deco='dao'}));
 const rd=M(0xe0303a,{},{rim:.3}),gd=goldM;mk(new THREE.SphereGeometry(.022,12,10),gd,0,0,0,DECO.rong);const cd2=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.08,5),rd);cd2.position.y=-.04;DECO.rong.add(cd2);
 const ts=new THREE.Mesh(new THREE.ConeGeometry(.035,.14,10,1,true),rd);ts.material.side=THREE.DoubleSide;ts.position.set(0,-.12,0);DECO.rong.add(ts);DECO.rong.userData.fl=ts;
 segs.forEach((sg,i)=>{for(let k=0;k<4;k++){const r=mk(new THREE.TorusGeometry(SEGR[i][0]+(SEGR[i][1]-SEGR[i][0])*(.12+k*.22)+.004,.006,6,16),gd,0,SEGL[i]*(.12+k*.22),0,sg,false);r.rotation.x=Math.PI/2;r.userData.deco='rong'}})}
function applyRod(i){const R0=RODS[i];st.rod=R0.lv;blankM.color.set(lin(R0.blank));goldM.color.set(lin(R0.fit));pearlM.color.set(lin(R0.reel));corkM.color.set(lin(R0.grip));knobM.color.set(lin(R0.knob));buttM.color.set(lin(R0.butt));
 Object.keys(DECO).forEach(k=>DECO[k].visible=R0.deco===k);rod.traverse(o=>{if(o.userData.deco)o.visible=o.userData.deco===R0.deco})}
applyRod(st.rodSel);
const spoolW=new THREE.Vector3(),tipW=new THREE.Vector3(),gW=guides.map(()=>new THREE.Vector3());

// dây câu
const NG=guides.length,LN=NG+2+28;
const lineG=new THREE.BufferGeometry().setFromPoints(Array.from({length:LN},()=>new THREE.Vector3()));
const line=new THREE.Line(lineG,new THREE.LineBasicMaterial({color:new THREE.Color(1.6,1.6,1.7),transparent:true,opacity:.9}));line.frustumCulled=false;scene.add(line);
function drawLine(b,sag){const p=lineG.attributes.position;let k=0;p.setXYZ(k++,spoolW.x,spoolW.y,spoolW.z);gW.forEach(g=>p.setXYZ(k++,g.x,g.y,g.z));p.setXYZ(k++,tipW.x,tipW.y,tipW.z);
 const n=LN-k;for(let i=1;i<=n;i++){const t=i/n;p.setXYZ(k++,tipW.x+(b.x-tipW.x)*t,tipW.y+(b.y-tipW.y)*t-sag*4*t*(1-t),tipW.z+(b.z-tipW.z)*t)}p.needsUpdate=true}

/* =================== PHAO =================== */
const bob=new THREE.Group();scene.add(bob);
{const bt=ctex(64,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#ff3f62';x.fillRect(0,0,w,h*.46);x.fillStyle='#2a1a38';x.fillRect(0,h*.46,w,h*.04);x.fillStyle='#ffd166';x.fillRect(0,h*.16,w,h*.05)});
 const g=new THREE.LatheGeometry([[0,-.24],[.03,-.22],[.09,-.12],[.13,0],[.115,.08],[.065,.14],[.025,.17],[0,.18]].map(a=>new THREE.Vector2(a[0],a[1])),32);
 mk(g,new THREE.MeshStandardMaterial({map:bt,roughness:.22,metalness:.05}),0,0,0,bob);
 const o=new THREE.Mesh(g,OL);o.scale.setScalar(1.08);bob.add(o);
 mk(new THREE.CylinderGeometry(.012,.012,.3,8),M(0xff3f62),0,.32,0,bob);
 mk(new THREE.SphereGeometry(.03,12,10),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.5,.9)}),0,.48,0,bob,false)}

const aimRing=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:ctex(128,128,(x)=>{x.strokeStyle='#fff';x.lineWidth=8;x.beginPath();x.arc(64,64,50,0,7);x.stroke();x.lineWidth=4;x.globalAlpha=.6;x.beginPath();x.arc(64,64,30,0,7);x.stroke()}),color:new THREE.Color(2,.6,1),transparent:true,depthWrite:false}));aimRing.visible=false;aimRing.renderOrder=3;scene.add(aimRing);

/* =================== HIỆU ỨNG =================== */
const ringTex=ctex(128,128,(x)=>{const g=x.createRadialGradient(64,64,40,64,64,62);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const rips=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:ringTex,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.renderOrder=2;scene.add(m);rips.push({m,t:0,s:1})}
function ripple(p,s){const r=rips.find(r=>r.t<=0);if(!r)return;r.t=1;r.s=s||1;r.m.position.set(p.x,0,p.z);r.m.visible=true}
function pool(n,tex,size,color,add){const pos=new Float32Array(n*3).fill(-999),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({map:tex,size,transparent:true,depthWrite:false,color,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));pts.frustumCulled=false;scene.add(pts);
 return{pts,pos,v:Array.from({length:n},()=>new THREE.Vector3()),life:new Float32Array(n),n}}
const drops=pool(160,softTex,.2,new THREE.Color(1.4,1.5,1.6),false);
const starTex=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.15,'rgba(255,240,200,.8)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='#fff';x.fillRect(30,4,4,56);x.fillRect(4,30,56,4)});
const stars=pool(80,starTex,.45,new THREE.Color(2.5,2.1,1.4),true);
function emit(P,p,n,pw,up){for(let i=0;i<n;i++){let j=-1;for(let k=0;k<P.n;k++)if(P.life[k]<=0){j=k;break}if(j<0)break;P.life[j]=rand(.6,1.1);P.pos.set([p.x,p.y+.05,p.z],j*3);const a=Math.random()*6.28,s=rand(.6,1.6)*pw;P.v[j].set(Math.cos(a)*s,rand(2,4)*pw*(up||1),Math.sin(a)*s)}}
const splash=(p,n,pw)=>emit(drops,p,n,pw);
function stepPool(P,dt,grav){for(let j=0;j<P.n;j++){if(P.life[j]<=0)continue;P.life[j]-=dt;P.v[j].y-=grav*dt;P.pos[j*3]+=P.v[j].x*dt;P.pos[j*3+1]+=P.v[j].y*dt;P.pos[j*3+2]+=P.v[j].z*dt;if(P.life[j]<=0||P.pos[j*3+1]<-.3){P.life[j]=0;P.pos[j*3+1]=-999}}P.pts.geometry.attributes.position.needsUpdate=true}
// phấn hoa
const PN=110,pollen=pool(PN,softTex,.16,new THREE.Color(2.2,2,1.4),true),pseed=[];for(let i=0;i<PN;i++)pseed.push([rand(-16,16),rand(.4,6),rand(-16,11),Math.random()*6]);
// cánh hoa rơi
const petalTex=ctex(64,64,(x)=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#fff3a0');g.addColorStop(1,'#f0a020');x.fillStyle=g;x.beginPath();x.moveTo(32,60);x.lineTo(8,16);x.quadraticCurveTo(32,0,56,16);x.closePath();x.fill();x.strokeStyle='rgba(170,100,20,.6)';x.lineWidth=2;x.beginPath();x.moveTo(32,60);x.lineTo(32,40);x.stroke();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.moveTo(32,10);x.lineTo(30,14);x.lineTo(34,14);x.fill()});
const PETN=90,petals=new THREE.InstancedMesh(new THREE.PlaneGeometry(.17,.17),new THREE.MeshBasicMaterial({map:petalTex,transparent:true,alphaTest:.3,side:THREE.DoubleSide}),PETN);scene.add(petals);
const LEAFSPAWN=()=>new THREE.Vector3(rand(-12,3),rand(4,9),rand(-6,9));
const pet=Array.from({length:PETN},()=>({p:new THREE.Vector3(rand(-12,6),rand(0,9),rand(-8,9)),r:new THREE.Vector3(rand(0,6),rand(0,6),rand(0,6)),s:rand(.6,1.3),o:Math.random()*6}));
// bướm
const wingTex=['#ffd166','#9fd8ff','#ffb8d4','#ffffff'].map(c=>ctex(64,64,(x)=>{x.fillStyle=c;x.beginPath();x.ellipse(30,22,26,18,-.3,0,7);x.fill();x.beginPath();x.ellipse(24,46,16,13,.4,0,7);x.fill();x.fillStyle='rgba(60,40,80,.85)';x.beginPath();x.ellipse(40,16,6,5,0,0,7);x.fill();x.strokeStyle='rgba(60,40,80,.7)';x.lineWidth=3;x.beginPath();x.ellipse(30,22,26,18,-.3,0,7);x.stroke()}));
const flies=[0,1,2,3,4].map(i=>{const g=new THREE.Group();scene.add(g);const m=new THREE.MeshBasicMaterial({map:wingTex[i%4],transparent:true,alphaTest:.3,side:THREE.DoubleSide});
 const L=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3).translate(-.15,0,0),m),Rw=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3).translate(-.15,0,0),m);Rw.scale.x=-1;g.add(L,Rw);
 return{g,L,Rw,c:new THREE.Vector3([-6,5,-9,8,-3][i],1.2,[9,8,-19,-12,10.5][i]),o:i*1.3,sp:rand(.4,.7)}});

// bóng cá dưới nước
const SHG=new THREE.CircleGeometry(.5,24).rotateX(-Math.PI/2);
const fishShTex=ctex(128,64,(x)=>{const g=x.createRadialGradient(54,32,4,54,32,46);g.addColorStop(0,'rgba(20,60,90,.9)');g.addColorStop(1,'rgba(20,60,90,0)');x.fillStyle=g;x.beginPath();x.ellipse(54,32,46,20,0,0,7);x.fill();x.beginPath();x.moveTo(14,32);x.lineTo(0,18);x.lineTo(0,46);x.fill()});
const shM=new THREE.MeshBasicMaterial({map:fishShTex,transparent:true,opacity:.5,depthWrite:false});
const SHP=new THREE.PlaneGeometry(1.4,.7).rotateX(-Math.PI/2);
const ambF=[];for(let i=0;i<7;i++){const m=new THREE.Mesh(SHP,shM);m.scale.setScalar(rand(.6,1.2));m.renderOrder=1;scene.add(m);const x=rand(-10,10),z=rand(-16,2);ambF.push({m,x,z,tx:x,tz:z,sp:rand(.6,1.2)})}
const hookSh=new THREE.Mesh(SHP,new THREE.MeshBasicMaterial({map:fishShTex,transparent:true,opacity:.7,depthWrite:false}));hookSh.visible=false;hookSh.renderOrder=1;scene.add(hookSh);

/* =================== CÁ (tranh 2D) =================== */
const fishImg=id=>'./art/fish/'+id+'.webp';
const FTX={};{const L=new THREE.TextureLoader();FISH.forEach(f=>L.load(fishImg(f.id),t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;FTX[f.id]=t}))}
function makeFish(sp){const g=new THREE.Group(),t=FTX[sp.id],len=sp.sx+.6,asp=t?t.image.height/t.image.width:.6;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(len,len*asp),new THREE.MeshBasicMaterial({map:t||null,color:t?0xffffff:sp.c,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=20;g.add(m);
 g.userData={body:m};return g}

/* =================== TRẠNG THÁI GAME =================== */
let S='title',power=0,pPhase=0,aim=0,holding=false,aimK=.35,T=0;
const bobP=new THREE.Vector3(0,0,6),castFrom=new THREE.Vector3(),castTo=new THREE.Vector3(),REEL_END=new THREE.Vector3(0,0,5.1);
let flyT=0,flyDur=1,flyH=2,sp=null,phase='none',phT=0,nib=0,dipV=0,biteT=0;
const apFrom=new THREE.Vector3();
let d0=0,dist=0,tens=0,fight=false,fightT=0,slack=0,fOff=0,weight=0,clickT=0,splT=0;
let fishObj=null,leapT=0,fsT=0;const leapFrom=new THREE.Vector3(),showPt=new THREE.Vector3();
let rodAng=-.85,catJump=0,bend=0,blinkT=2,crankA=0;

function landing(){const d=4+power*13;return new THREE.Vector3(aim*d*aimK,0,REEL_END.z-d)}
function pick(d){const f=clamp((d-4)/13,0,1),cnt={};FISH.forEach(x=>cnt[x.r]=(cnt[x.r]||0)+1);
 const ws=FISH.map(x=>{let w=RAR[x.r].w/cnt[x.r];if(x.r!=='c')w*=(1+f*2.2)*(1+st.bait*.4);if(x.r==='e'||x.r==='l')w*=1+f*2;return w});
 let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<FISH.length;i++){r-=ws[i];if(r<=0)return FISH[i]}return FISH[0]}
const hint=t=>$('hint').textContent=t;
let tt;function toast(m){const e=$('toast');e.textContent=m;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2800)}
const show=(id,on)=>$(id).style.display=on?'block':'none';
function toIdle(){S='idle';hookSh.visible=false;aimRing.visible=false;show('tbar',0);show('pbar',0);show('fight',0);$('bang').style.display='none';hint('Giữ tay để lấy đà, thả ra để quăng cần')}
function schedule(extra){sp=pick(Math.hypot(castTo.x,castTo.z-REEL_END.z));phase='none';phT=rand(1.6,4.2)*(1-.08*st.bait)+(extra||0);nib=Math.floor(rand(0,3.99))}
function cast(){S='fly';castTo.copy(landing());castFrom.copy(tipW);flyT=0;flyDur=.55+power*.45;flyH=1.5+power*3;aimRing.visible=false;show('pbar',0);sfx('cast',1)||(noise(.25,.12,3000),tone(500,.3,'sine',.06,180));hint('Vút…')}
function bite(){S='bite';biteT=.85+st.bait*.08;$('bang').style.display='block';buzz(150);sfx('bite',.75)||(noise(.3,.3,900),tone(880,.12,'square',.08));splash(bobP,14,.7);ripple(bobP,1.4);hint('Chạm ngay!')}
function hook(){S='reel';holding=true;$('bang').style.display='none';const dx=bobP.x-REEL_END.x,dz=bobP.z-REEL_END.z;d0=dist=Math.hypot(dx,dz);tens=.35;fight=true;fightT=.9;slack=0;fOff=0;
 weight=sp.w[0]+(sp.w[1]-sp.w[0])*Math.pow(Math.random(),1.6);show('tbar',1);buzz(80);sfx('splash',.55)||tone(300,.15,'triangle',.12,600);hint('Giữ để kéo, cá vùng vẫy thì thả tay')}
function lose(m){toast(m);sfx('lose',.45)||tone(400,.35,'triangle',.12,150);buzz([60,60,60]);catJump=-1;toIdle()}
function caught(){S='caught';show('tbar',0);show('fight',0);hookSh.visible=false;hint('Tuyệt vời!');
 const isNew=!st.got[sp.id],rec=st.got[sp.id]||{n:0,best:0},isBest=weight>rec.best;
 const coins=Math.round(sp.p*(.7+.6*(weight-sp.w[0])/(sp.w[1]-sp.w[0])));
 rec.n++;rec.best=Math.max(rec.best,weight);st.got[sp.id]=rec;st.coins+=coins;save();updCoins();
 fishObj=makeFish(sp);const sc=.75+.5*(weight-sp.w[0])/(sp.w[1]-sp.w[0]);fishObj.scale.setScalar(sc);scene.add(fishObj);
 leapFrom.copy(bobP);leapT=0;
 const dir=new THREE.Vector3();cam.getWorldDirection(dir);const tf=Math.tan(cam.fov*Math.PI/360),len=(sp.sx+.6)*sc;
 const depth=Math.max(1.4,len/(.6*2*tf*cam.aspect));showPt.copy(CAM0).addScaledVector(dir,depth);showPt.y+=depth*tf*.38;
 splash(bobP,30,1.1);ripple(bobP,2);sfx('splash',.7,1.1)||noise(.4,.3,1200);sfx(sp.r==='c'||sp.r==='u'?'catch':'victory',.8)||[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.1,0,i*.09));buzz(100);catJump=1;
 $('cRar').textContent=RAR[sp.r].n;$('cRar').style.background=RAR[sp.r].col;$('cNew').style.display=isNew?'inline-block':'none';
 $('cName').textContent=sp.n;$('cDesc').textContent=sp.d+(isBest&&!isNew?' Kỷ lục mới của bạn!':'');
 $('cW').textContent=weight.toFixed(weight<1?2:1).replace('.',',')+' kg';$('cCoin').textContent='+'+coins+' xu';
 setTimeout(()=>{if(S==='caught'){$('catch').classList.add('on');sfx('coin',.8);emit(stars,showPt,30,.8,.5)}},800)}

/* =================== ĐIỀU KHIỂN, GIAO DIỆN =================== */
const pad=$('pad');
const setAim=x=>aim=clamp((x/innerWidth-.5)*2.2,-1,1);
function down(x){au();ambience();if(T-lastIn>22&&(S==='idle'))catAct={k:'shake',t:0};lastIn=T;
 if(S==='idle'){S='charge';pPhase=0;power=0;setAim(x);aimRing.visible=true;show('pbar',1);hint('Thả tay khi lực vừa ý');tone(300,.1,'sine',.06)}
 else if(S==='wait'){if(phase==='approach'||phase==='nibble'){toast('Giật sớm quá, cá sợ bơi mất rồi!');hookSh.visible=false;schedule(1.5);tone(250,.2,'triangle',.08)}else{toast('Thu cần lại');toIdle()}}
 else if(S==='bite')hook();
 else if(S==='reel')holding=true}
function up(){if(S==='charge')cast();if(S==='reel')holding=false}
pad.addEventListener('pointerdown',e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch(_){}down(e.clientX)});
pad.addEventListener('pointermove',e=>{if(S==='charge')setAim(e.clientX)});
pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
pad.addEventListener('contextmenu',e=>e.preventDefault());
let kd=false;
addEventListener('keydown',e=>{if(e.code!=='Space'||kd||document.querySelector('.over.on'))return;kd=true;e.preventDefault();down(innerWidth/2)});
addEventListener('keyup',e=>{if(e.code!=='Space')return;kd=false;up()});
$('bStart').onclick=()=>{au();ambience();lastIn=T;$('start').classList.remove('on');toIdle();sfx('ui_click')||(tone(660,.15,'triangle',.1),tone(880,.2,'triangle',.1,0,.1))};
$('bNext').onclick=()=>{sfx('ui_click',.6);$('catch').classList.remove('on');if(fishObj){scene.remove(fishObj);fishObj=null}toIdle()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{sfx('ui_click',.6);b.closest('.over').classList.remove('on')});
const updCoins=()=>$('coins').textContent=st.coins.toLocaleString('vi-VN');
const SND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const SND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const updSnd=()=>{$('bSnd').innerHTML=st.snd?SND_ON:SND_OFF;if(amb){amb.gain.value=st.snd?.1:0;bgmOn()}};
$('bSnd').onclick=()=>{st.snd=!st.snd;save();au();ambience();updSnd()};
updCoins();updSnd();
const fishPic=(f,got)=>`<img src="${fishImg(f.id)}" alt="" class="${got?'':'sil'}">`;
$('bCol').onclick=()=>{const n=FISH.filter(f=>st.got[f.id]).length;$('colN').textContent=n+'/'+FISH.length;
 $('grid').innerHTML=FISH.map(f=>{const g=st.got[f.id];return `<div class="cell${g?'':' no'}">${fishPic(f,!!g)}<b>${g?f.n:'Chưa gặp'}</b><span class="chip" style="background:${RAR[f.r].col}">${RAR[f.r].n}</span>${g?`<div>Đã câu: ${g.n} · Lớn nhất ${g.best.toFixed(1).replace('.',',')} kg</div>`:''}</div>`}).join('');
 $('col').classList.add('on');au();sfx('ui_open',.7)};
function renderShop(){const lv=(n,m)=>`<div class="lv">${Array.from({length:m},(_,i)=>`<i class="${i<n?'f':''}"></i>`).join('')}</div>`;
 const bc=st.bait<4?BAIT_COST[st.bait]:0,hx=c=>'#'+c.toString(16).padStart(6,'0');
 const rods=RODS.map((r,i)=>{const own=st.owned.includes(i),sel=st.rodSel===i;
  return `<div class="row${sel?' sel':''}"><span class="rodsw" style="background:linear-gradient(135deg,${hx(r.blank)} 0 52%,${hx(r.fit)} 52% 64%,${hx(r.butt)} 64%)"></span><div><b>${r.n}</b><br>${r.d}<small class="st">Sức kéo</small>${lv(r.lv,5)}</div>
  <button class="btn" data-rod="${i}" ${sel||(!own&&st.coins<r.cost)?'disabled':''}>${sel?'Đang dùng':own?'Dùng':r.cost+' xu'}</button></div>`}).join('');
 $('shopList').innerHTML=`<p style="margin:0 0 12px">Bạn có <b>${st.coins} xu</b></p><h3 class="sh">Cần câu</h3>${rods}<h3 class="sh">Khác</h3>
 <div class="row"><div><b>Mồi thơm</b><br>Cá hiếm ghé nhiều hơn, cá cắn sớm hơn.${lv(st.bait,4)}</div><button class="btn" id="upBait" ${st.bait>=4||st.coins<bc?'disabled':''}>${st.bait>=4?'Tối đa':bc+' xu'}</button></div>
 <div class="row"><div><b>Chất lượng đồ hoạ</b><br>${HQ?'Cao: hiệu ứng toả sáng.':'Tiết kiệm pin: mượt hơn trên máy yếu.'}</div><button class="btn" id="upQ">${HQ?'Chuyển sang tiết kiệm':'Chuyển sang cao'}</button></div>`;
 const ding=()=>sfx('buy',.7)||(tone(784,.2,'triangle',.1),tone(1047,.25,'triangle',.1,0,.1));
 document.querySelectorAll('[data-rod]').forEach(btn=>btn.onclick=()=>{const i=+btn.dataset.rod,r=RODS[i];
  if(!st.owned.includes(i)){if(st.coins<r.cost)return;st.coins-=r.cost;st.owned.push(i);updCoins();ding();toast('Đã mua '+r.n+'!')}else sfx('ui_click',.6);
  st.rodSel=i;applyRod(i);save();renderShop()});
 $('upBait').onclick=()=>{if(st.bait<4&&st.coins>=bc){st.coins-=bc;st.bait++;save();updCoins();renderShop();ding()}};
 $('upQ').onclick=()=>{setQ(!HQ,true);renderShop()}}
$('bShop').onclick=()=>{renderShop();$('shop').classList.add('on');au();sfx('ui_open',.7)};

/* =================== CHẤT LƯỢNG =================== */
let HQ=st.hq===null||st.hq===undefined?true:!!st.hq,autoQ=st.hq===null||st.hq===undefined;
function setQ(hq,user){HQ=hq;if(user){st.hq=hq;autoQ=false;save()}
 R.toneMapping=THREE.NoToneMapping;
 scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}});resize()}

function resize(){const w=innerWidth,h=innerHeight,a=w/h;const pr=Math.min(window.devicePixelRatio||1,HQ?2:1.25);
 R.setPixelRatio(pr);R.setSize(w,h,false);composer.setSize(w,h,false);
 cam.aspect=a;cam.fov=a<.8?64:a<1.3?56:48;cam.updateProjectionMatrix();layout();
 const hw=Math.tan(cam.fov*Math.PI/360)*a;aimK=Math.min(.42,hw*.85);rod.position.x=Math.min(.95,(cam.position.z-rod.position.z)*hw*.62)}
addEventListener('resize',resize);

// môi trường phản chiếu cho kim loại
{const pm=new THREE.PMREMGenerator(R),es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),sky.material));const env=pm.fromScene(es).texture;
 [blankM,goldM,silverM,pearlM,metalM,corkM].forEach(m=>{m.envMap=env;m.envMapIntensity=1;m.needsUpdate=true})}
setQ(HQ,false);

/* =================== VÒNG LẶP =================== */
const v3=new THREE.Vector3(),bangEl=$('bang'),tbarI=$('tbar').querySelector('i'),pbarI=$('pbar').querySelector('i'),ppos=pollen.pos;
let last=performance.now(),fpsAcc=0,fpsN=0;
$('load').remove();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;U.t.value=T;WU.t.value=T;
 if(autoQ&&HQ&&T>2&&T<8){fpsAcc+=dt;fpsN++;if(fpsN===150){if(fpsAcc/fpsN>.034)setQ(false,false);autoQ=false}}
 // môi trường
 floaters.forEach((f,i)=>{f.position.y=wave(f.position.x,f.position.z,T);f.rotation.y+=dt*.04*(i%2?1:-1)});
 reeds.forEach(r=>r.rotation.z=Math.sin(T*1.3+r.userData.o)*.05);
 ambF.forEach(f=>{const dx=f.tx-f.x,dz=f.tz-f.z,d=Math.hypot(dx,dz);if(d<.3){f.tx=rand(-11,11);f.tz=rand(-17,2)}else{f.x+=dx/d*f.sp*dt;f.z+=dz/d*f.sp*dt;f.m.rotation.y=Math.atan2(-dz,dx)}f.m.position.set(f.x,wave(f.x,f.z,T)+.04,f.z)});
 for(let i=0;i<PN;i++){const q=pseed[i];ppos[i*3]=q[0]+Math.sin(T*.3+q[3])*1.5;ppos[i*3+1]=q[1]+Math.sin(T*.5+q[3]*2)*.5;ppos[i*3+2]=q[2]+Math.cos(T*.25+q[3])*1.5}pollen.pts.geometry.attributes.position.needsUpdate=true;pollen.pts.material.opacity=.6+.4*Math.sin(T*2);
 pet.forEach((p,i)=>{p.p.y-=dt*.45*p.s;p.p.x+=Math.sin(T*.8+p.o)*dt*.5+dt*.25;p.p.z+=Math.cos(T*.6+p.o)*dt*.3;p.r.x+=dt*1.5*p.s;p.r.y+=dt*p.s;
  if(p.p.y<wave(p.p.x,p.p.z,T)){p.p.copy(LEAFSPAWN())}o3.position.copy(p.p);o3.rotation.set(p.r.x,p.r.y,p.r.z);o3.scale.setScalar(p.s);o3.updateMatrix();petals.setMatrixAt(i,o3.matrix)});petals.instanceMatrix.needsUpdate=true;
 flies.forEach(f=>{const t=T*f.sp+f.o;f.g.position.set(f.c.x+Math.sin(t)*2.2+Math.sin(t*2.3)*.6,f.c.y+Math.sin(t*1.7)*.5,f.c.z+Math.cos(t*.8)*1.6);f.g.rotation.y=Math.atan2(Math.cos(t)*2.2,-Math.sin(t*.8)*1.6);const fl=Math.sin(T*18+f.o)*1.1;f.L.rotation.y=fl;f.Rw.rotation.y=-fl});
 mist.forEach((m,i)=>{m.userData.t+=dt*.35;if(m.userData.t>1)m.userData.t-=1;const k=m.userData.t;m.position.set(FALL.x+Math.sin(i*2.1)*1.2*k+Math.sin(i)*.4,.1+k*1.6,FALL.y+.6+Math.cos(i*1.3)*.4*k);m.scale.setScalar(.8+k*2.2);m.material.opacity=Math.sin(k*Math.PI)*.32});
 if(Math.random()<dt*4)ripple({x:FALL.x+rand(-.8,.8),z:FALL.y+rand(.4,1.2)},rand(.8,1.4));
 glow.material.opacity=.55+Math.sin(T*3)*.08;if(S!=='title'&&Math.random()<dt/14)sfx('reeds',.35,rand(.9,1.1));
 // camera thở nhẹ
 if(location.hash==='#catcam'){cam.position.set(-.1,1.35,9.6);cam.lookAt(-.72,.8,7.15)}else{cam.position.set(CAM0.x+Math.sin(T*.35)*.05,CAM0.y+Math.sin(T*.5)*.04,CAM0.z);cam.lookAt(LOOK)}

 // cần câu
 let tgt=-.85,bt=0;
 if(S==='charge'){pPhase+=dt/.95;const p=pPhase%2;power=p<1?p:2-p;tgt=-.85+power*1.25;bt=-power*.15;pbarI.style.width=(power*100)+'%';
  const L=landing();aimRing.position.set(L.x,wave(L.x,L.z,T)+.06,L.z);aimRing.scale.setScalar(.9+Math.sin(T*8)*.1);aimRing.rotation.y+=dt}
 else if(S==='fly')tgt=-1.2;else if(S==='wait')tgt=-.75;else if(S==='bite'){tgt=-.8;bt=.25+Math.sin(T*30)*.05}
 else if(S==='reel'){tgt=holding?-.45+Math.sin(T*30)*.03*(fight?2:1):-.7;bt=tens*.7+(fight?Math.sin(T*25)*.05:0)}

 bend+=(bt-bend)*Math.min(1,dt*8);['dao','rong'].forEach(k=>{const f=DECO[k].userData.fl;if(f)f.rotation.z=Math.sin(T*2.3)*.25+rodAng*.2});segs.forEach((s,i)=>s.rotation.x=-bend*[.12,.3,.5][i]);
 rodAng+=(tgt-rodAng)*Math.min(1,dt*(S==='fly'?20:10));rod.rotation.x=rodAng;
 const aimNow=S==='caught'?2.2:S==='idle'?aim*.3:(S==='reel'?(bobP.x-rod.position.x)/12:aim);rod.rotation.y+=(-aimNow*.35-rod.rotation.y)*Math.min(1,dt*6);
 if(S==='reel'&&holding){crankA+=dt*14;}else if(S==='idle')crankA+=0;crank.rotation.x=crankA;spool.rotation.y=crankA*.3;
 rod.updateMatrixWorld();tip.getWorldPosition(tipW);spool.getWorldPosition(spoolW);guides.forEach((g,i)=>g.getWorldPosition(gW[i]));

 // phao
 dipV*=Math.exp(-dt*6);let sag=.6;
 if(S==='title'||S==='idle'||S==='charge'||S==='caught'){v3.set(tipW.x+Math.sin(T*2)*.08,tipW.y-1.1,tipW.z);bobP.lerp(v3,Math.min(1,dt*8));sag=.05;bob.rotation.z=0}
 else if(S==='fly'){flyT+=dt;const t=Math.min(1,flyT/flyDur);bobP.lerpVectors(castFrom,castTo,t);bobP.y=castFrom.y+(wave(castTo.x,castTo.z,T)-castFrom.y)*t+flyH*4*t*(1-t);sag=.1;
  if(t>=1){S='wait';splash(bobP,18,.8);ripple(bobP,1.2);sfx('plop',.9)||noise(.3,.2,1800);schedule();hint('Đợi phao chìm hẳn rồi chạm thật nhanh!')}}
 else if(S==='wait'||S==='bite'){
  if(S==='wait'){phT-=dt;
   if(phase==='none'&&phT<=0){phase='approach';phT=1.6;const a=Math.random()*6.28;apFrom.set(castTo.x+Math.cos(a)*4,0,castTo.z+Math.sin(a)*4);hookSh.scale.setScalar(.7+sp.sx*.35);hookSh.visible=true}
   else if(phase==='approach'){const t=1-Math.max(0,phT)/1.6,e=1-(1-t)*(1-t);hookSh.position.lerpVectors(apFrom,castTo,e*.9);hookSh.position.y=wave(hookSh.position.x,hookSh.position.z,T)+.03;hookSh.rotation.y=Math.atan2(-(castTo.z-apFrom.z),castTo.x-apFrom.x);
    if(phT<=0){if(nib>0){phase='nibble';phT=.2}else bite()}}
   else if(phase==='nibble'&&phT<=0){if(nib>0){nib--;dipV=-.16;ripple(bobP,.6);sfx('nibble',.6,rand(.9,1.15))||tone(1200,.05,'sine',.05);buzz(20);phT=rand(.6,1.3)}else bite()}}
  else{biteT-=dt;dipV=-.32+Math.sin(T*28)*.05;bob.rotation.z=Math.sin(T*20)*.3;if(Math.random()<dt*10)splash(bobP,1,.4);
   if(biteT<=0){$('bang').style.display='none';bob.rotation.z=0;toast('Cá ăn mất mồi rồi! Lần sau chạm nhanh hơn nhé.');S='wait';hookSh.visible=false;schedule(.5);hint('Đợi phao chìm hẳn rồi chạm thật nhanh!')}}
  bobP.set(castTo.x,wave(castTo.x,castTo.z,T)+.06+dipV,castTo.z);sag=.5}
 else if(S==='reel'){
  const s=sp.s;fightT-=dt;
  if(fightT<=0){fight=!fight;fightT=fight?rand(.6,1.4)*(.6+s):rand(1,2.4)*(1.3-s*.5);if(fight){buzz(60);splash(bobP,10,.7);sfx('fight',.8,rand(.92,1.1))||tone(220,.15,'sawtooth',.05)}}
  const tol=1-(st.rod-1)*.09;
  if(holding){dist-=dt*(fight?.5:2.3+st.rod*.45);tens+=dt*(fight?.35+s*.95:.1)*tol;slack=0;clickT-=dt;if(clickT<=0){clickT=.07;tone(1500,.02,'square',.025)}}
  else{tens-=dt*.6;if(fight)dist+=dt*(.5+s*1.4);if(tens<=.03)slack+=dt}
  tens=clamp(tens,0,1);
  fOff+=((fight?Math.sin(T*7)*.7*(.4+s):0)-fOff)*Math.min(1,dt*5);
  const dx=castTo.x-REEL_END.x,dz=castTo.z-REEL_END.z,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl,dd=Math.max(0,dist);
  bobP.set(REEL_END.x+ux*dd-uz*fOff,0,REEL_END.z+uz*dd+ux*fOff);bobP.y=wave(bobP.x,bobP.z,T)+.05-(fight?.08:0);
  hookSh.visible=true;hookSh.position.set(bobP.x+ux*.6,bobP.y,bobP.z+uz*.6);hookSh.rotation.y=Math.atan2(uz,-ux);
  if(fight){splT-=dt;if(splT<=0){splT=.15;splash(bobP,3,.55);ripple(bobP,.7)}fsT-=dt;if(fsT<=0){fsT=rand(.4,.65);sfx('fight',.55,rand(.9,1.15))}}else fsT=.45;
  bob.rotation.z=fight?Math.sin(T*25)*.4:0;
  sag=(1-tens)*.9;
  tbarI.style.width=(tens*100)+'%';tbarI.style.background=tens>.75?'#ff5a6e':tens>.45?'#ffd166':'#7bd86b';
  $('tbar').classList.toggle('shake',tens>.75);show('fight',fight);
  $('tTxt').textContent=(tens>.75?'Sắp đứt dây! ':'Lực căng · ')+'còn '+dd.toFixed(1).replace('.',',')+' m';
  if(tens>=1)lose('Đứt dây mất rồi! Cá vùng vẫy thì nhớ thả tay nhé.');
  else if(slack>2.6)lose('Dây chùng lâu quá, cá tuột lưỡi rồi.');
  else if(dist>21||dist>d0+5)lose('Cá kéo ra xa quá, thoát mất rồi.');
  else if(dist<=.6)caught()}
 bob.position.copy(bobP);drawLine(bobP,sag);
 line.visible=bob.visible=S!=='title';

 // hiệu ứng hạt
 stepPool(drops,dt,9.8);stepPool(stars,dt,.8);
 rips.forEach(r=>{if(r.t<=0)return;r.t-=dt*.9;const k=1-r.t;r.m.scale.setScalar(.2+k*1.6*r.s);r.m.material.opacity=Math.max(0,r.t)*.85;r.m.position.y=wave(r.m.position.x,r.m.position.z,T)+.04;if(r.t<=0)r.m.visible=false});

 // cá vừa câu
 if(fishObj){leapT+=dt;const t=Math.min(1,leapT/.85),e=1-Math.pow(1-t,3);fishObj.position.lerpVectors(leapFrom,showPt,e);fishObj.position.y+=Math.sin(t*Math.PI)*2.2+(t>=1?Math.sin(T*2)*.06:0);
  fishObj.quaternion.copy(cam.quaternion);fishObj.rotateZ(t<1?(1-t)*7:Math.sin(T*3)*.1);fishObj.userData.body.scale.x=1+Math.sin(T*9)*.04;
  if(t>=1&&Math.random()<dt*6)emit(stars,fishObj.position,1,.4,.3)}

 // mèo (tranh 2D): thở, chớp mắt, động tác rảnh rỗi, phản ứng theo trạng thái câu
 cat.lookAt(cam.position.x,cat.position.y,cam.position.z);
 const idleish=S==='idle'||S==='title'||S==='wait',sleepy=(S==='idle'||S==='title')&&T-lastIn>22;
 catActT-=dt;if(catAct.k==='none'&&idleish&&!sleepy&&catActT<=0){catAct={k:CA_KEYS[Math.floor(Math.random()*CA_KEYS.length)],t:0};catActT=rand(5,10)}
 if(catAct.k!=='none'){catAct.t+=dt;if(catAct.t>CA_DUR[catAct.k])catAct.k='none'}
 const ca=catAct.k,ct=catAct.t,cp=ca!=='none'?ct/CA_DUR[ca]:0,bump=Math.sin(cp*Math.PI);
 const br=sleepy?Math.sin(T*1.2)*1.7:Math.sin(T*2.2);catBody.scale.set(1-br*.008,1+br*.018,1);
 const watching=S==='wait'||S==='bite'||S==='reel'||S==='fly';
 v3.copy(bobP).project(cam);const lx=watching?clamp(v3.x+.35,-1,1):Math.sin(T*.4)*.4;
 let sx=1,sy=1,gy=0,hx=lx*.03,hy=HEAD_Y*(1+br*.018),hr=Math.sin(T*.9)*.045-lx*.06,tr=Math.sin(T*1.9)*.16+Math.sin(T*.7)*.06,shut=false;
 if(ca==='stretch'){sy+=.08*bump;sx-=.035*bump;hy+=.05*bump;shut=cp>.15&&cp<.85;hr*=.3;tr+=.25*bump}
 else if(ca==='look'){const w=Math.sin(cp*Math.PI*2);hx+=.07*w;hr-=.2*w}
 else if(ca==='swish')tr+=Math.sin(ct*13)*.4*bump;
 else if(ca==='shake')hr+=Math.sin(ct*38)*.13*bump;
 else if(ca==='hop'){const k=Math.sin(Math.min(1,cp*2)*Math.PI);gy=k*.13;const land=cp>.5?Math.sin((cp-.5)*2*Math.PI):0;sy*=1-.07*land+.04*k;sx*=1+.05*land;shut=cp>.5&&cp<.8}
 else if(ca==='nod'){hy-=.035*bump;hr+=.08*bump;shut=bump>.5}
 if(sleepy){shut=true;hy-=.035;hr=.11+Math.sin(T*1.2)*.02;tr=.04+Math.sin(T*.6)*.03;if(Math.random()<dt*.7)fx(zTex,.22)}
 blinkT-=dt;if(blinkT<0)blinkT=rand(2.2,5);shut=shut||blinkT<.13||catJump>0||S==='caught';
 if(S==='bite'){hr+=Math.sin(T*22)*.035;hy+=.035;tr+=Math.sin(T*18)*.3;sy*=1.03}
 if(S==='reel'){const k=fight?1:.45;gy+=Math.abs(Math.sin(T*(fight?9:6)))*.05*k;tr+=Math.sin(T*12)*.3*k;hr+=Math.sin(T*6)*.07;if(fight)hx-=.025}
 if(catJump>0){catJump=Math.max(0,catJump-dt*1.2);const j=Math.sin(catJump*Math.PI*3);gy+=Math.abs(j)*.45*catJump;sy*=1+.09*j*catJump;sx*=1-.05*j*catJump;tr+=Math.sin(T*16)*.35;if(Math.random()<dt*7)fx(heartTex,.18)}
 else if(catJump<0){catJump=Math.min(0,catJump+dt*.5);const k=Math.min(1,-catJump*2);hy-=.06*k;hr+=.14*k;tr=tr*(1-k)-.3*k}
 cat.position.y=.56+gy;cat.scale.set(sx,sy,1);tailG.rotation.z=tr;
 const want=shut?TX['cat-head-closed']:TX['cat-head'];if(head.material.map!==want)head.material.map=want;
 head.position.set(hx,hy,.01);head.rotation.z+=(hr-head.rotation.z)*Math.min(1,dt*7);
 catShadow();
 catFx.forEach(f=>{if(f.l<=0)return;f.l-=dt;const k=1-f.l/f.L;f.s.position.set(f.x+Math.sin(T*3+f.o)*.06,f.y+k*.6,f.z);f.s.material.opacity=Math.min(1,f.l*2)*Math.min(1,k*6);f.s.scale.setScalar(f.sz*(.6+.4*Math.min(1,k*4)));if(f.l<=0)f.s.visible=false});

 if(S==='bite'){v3.copy(bobP);v3.y+=.7;v3.project(cam);bangEl.style.transform=`translate(${(v3.x+1)/2*innerWidth}px,${(1-v3.y)/2*innerHeight}px) translate(-50%,-100%)`}

 if(HQ)composer.render(dt);else R.render(scene,cam)}
requestAnimationFrame(frame);
})();
