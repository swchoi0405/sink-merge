// 아이템 실제 모양: 테마·단계마다 물건의 실루엣을 따라 만든 충돌 모양
// - 모든 모양은 볼록한 조각(part) 몇 개의 합. 조각 하나하나는 볼록 다각형이라 Matter.js가 바로 쓸 수 있다.
// - 넓이는 같은 단계의 원(πr²)과 같게 맞춘다 → 상자가 차는 속도와 질량 규칙(작을수록 무거움)은 그대로.
// - 단위: 반지름 r = 1, y는 아래가 +. 'C' 는 그냥 원.
// 조각 옵션: x,y 위치 / rx,ry 반지름 / n 모서리 둥글기(2=타원, 클수록 각짐) / egg (+면 위가 좁음, -면 아래가 좁음)
//   tip 양 끝 뾰족(레몬·럭비공) / flat 아래 평평 / top 위 평평 / j 울퉁불퉁 정도, seed / rot 기울기 / fan 부채꼴(조개)
// 도우미: 원, 별(가운데 + 뾰족 끝), 휜 띠(크루아상·바나나·초승달·무지개)
const ci=(x,y,r,o)=>Object.assign({x,y,rx:r,ry:r},o);
const starP=(k,inner,len,w,o={})=>{const p=[ci(0,0,inner)];for(let i=0;i<k;i++){const a=i/k*Math.PI*2,d=inner+len*.42;p.push(Object.assign({x:Math.sin(a)*d,y:-Math.cos(a)*d,rx:w,ry:len*.55,egg:.75,rot:a},o))}return p};
// n개 조각을 반지름 R 원호 위에 span 만큼 펼침. up=true 면 ∩ (끝이 아래), false 면 ∪. 두께는 끝 t0 → 가운데 t1
// 원호를 n칸으로 나눠 칸마다 볼록 사각형(안쪽 호~바깥 호)을 만든다 → 가장자리가 매끈한 휜 띠. dy 로 위아래 이동, Rk 로 띠 중심 반지름 조절
const arcP=(n,R,span,t0,t1,up,o={})=>{const p=[],dy=o.dy||0,sg=up?1:-1,pt=(ph,rr)=>({x:rr*Math.sin(ph),y:sg*(R-rr*Math.cos(ph))+dy});
 const th=f=>t0+(t1-t0)*Math.pow(Math.sin(Math.PI*f),.7);
 for(let i=0;i<n;i++){const f0=i/n,f1=(i+1)/n,a0=-span/2+span*f0,a1=-span/2+span*f1;
  p.push(Object.assign({pts:[pt(a0,R+th(f0)/2),pt(a1,R+th(f1)/2),pt(a1,R-th(f1)/2),pt(a0,R-th(f0)/2)]},o,{dy:undefined}))}return p};
// 머리(원) + 꼬리 끝 한 점을 감싼 물방울꼴 (혜성)
const tearP=(hx,hy,hr,tx,ty,o={})=>{const q=[{x:tx,y:ty}];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;q.push({x:hx+Math.cos(a)*hr,y:hy+Math.sin(a)*hr})}return Object.assign({pts:q},o)};
const SHAPE_SPECS={
sea:[
 {j:.12,seed:1},                                   // 철 알갱이: 울퉁불퉁 덩어리
 {rx:1.35,ry:.75,n:2.2,j:.06,seed:2},               // 조약돌: 납작한 돌
 [{fan:[0,.55,1.35,.62]},{y:.6,rx:.5,ry:.15,n:3}],  // 가리비: 부채꼴 조개 + 아래 귀
 'C',                                              // 진주: 원
 starP(5,.42,.8,.3),                               // 불가사리: 다섯 팔
 [ci(.1,0,.92),{x:-.95,rx:.22,ry:.4}],             // 복어: 둥근 몸 + 꼬리
 [{rx:.78,ry:1.15,egg:.75,rot:-.6},{x:.25,y:.35,rx:.55,ry:.4,rot:-.6}], // 소라: 뾰족한 고둥
 {rx:1.05,ry:1,flat:.42,egg:.1},                   // 해파리: 종 모양
 [{rx:1.05,ry:.7,flat:.3},{x:1.15,y:.12,rx:.3,ry:.26,c:'#9ed99a'},{x:-.72,y:.42,rx:.34,ry:.15,rot:.45,c:'#9ed99a'},{x:.62,y:.45,rx:.34,ry:.15,rot:-.45,c:'#9ed99a'}], // 거북이: 등껍질 + 머리·다리
 [ci(-.45,.25,.55),ci(.42,.3,.45),ci(0,-.42,.5)],  // 공기방울: 방울 여럿
 [{x:.15,rx:1.2,ry:.8},{x:-1.05,y:-.15,rx:.35,ry:.2,rot:.6},{x:-1.38,y:-.45,rx:.17,ry:.42,rot:.35}]], // 고래: 몸 + 꼬리
star:[
 'C',                                              // 중성자별: 원
 tearP(.35,.35,.62,-1.05,-.95),                    // 혜성: 둥근 머리 + 꼬리
 {j:.1,seed:3},                                    // 암석 행성: 울퉁불퉁 공
 {rx:1.35,ry:.78,j:.09,seed:15,rot:.3},            // 소행성: 길쭉한 감자
 [{y:-.3,rx:.5,ry:.45,c:'#c8f2ff'},{y:.1,rx:1.3,ry:.32,prof:.9}], // UFO: 유리 돔 + 접시
 starP(5,.5,.85,.36),                              // 노란 별: 별 모양
 {rx:1.12,ry:.88},                                 // 가스 행성: 살짝 납작
 [ci(0,0,.85),{rx:1.5,ry:.24,rot:-.3,c:'#ecd9a6'}],// 고리 행성: 몸 뒤로 지나가는 고리
 arcP(12,1,2.6,.08,.5,false),                      // 초승달
 [ci(-.6,.1,.5),ci(.1,-.3,.6),ci(.6,.25,.5),ci(-.1,.4,.5)], // 행성상 성운: 몽글 덩어리
 {rx:1.55,ry:.62,prof:1.1,rot:-.25}],              // 은하: 납작한 원반
bread:[
 {rx:.7,ry:1.05,egg:.35},                          // 깨알: 씨앗 물방울꼴
 {rx:1.08,ry:.95,egg:.5,flat:.3},                  // 초코칩: 살짝 뾰족한 위, 평평한 바닥
 {rx:1.12,ry:.9,flat:.22,j:.05,seed:16},           // 반죽 공: 말랑 덩어리
 {rx:1.35,ry:.75,flat:.45,egg:.08},                // 찹쌀떡: 넓게 퍼진 떡
 [{y:-.3,rx:1.25,ry:.38,n:2.4},{rx:1.1,ry:.2,n:3,c:'#fff4e0'},{y:.3,rx:1.25,ry:.38,n:2.4}], // 마카롱 옆모습: 꼬끄 + 크림
 'C',                                              // 도넛: 위에서 본 원 (구멍은 그림)
 arcP(10,1,2.3,.3,.6,true),                       // 크루아상: 초승달꼴
 {rx:1.08,ry:.98,flat:.3},                         // 멜론빵: 둥근 빵
 [{y:.15,rx:1.1,ry:.82,flat:.25},{y:-.65,rx:.45,ry:.4}], // 브리오슈: 몸통 + 머리
 {rx:1.2,ry:.85,n:2.6,egg:.18},                    // 시폰 케이크: 위가 좁은 높은 케이크
 [{y:.35,rx:.95,ry:.6,n:3,egg:-.08,c:'#fffaf0',front:1},{y:-.25,rx:1,ry:.6}]], // 수플레: 컵 + 부푼 윗부분
fruit:[
 'C',                                              // 블루베리: 원
 [ci(-.45,.35,.5),ci(.45,.35,.5),{x:-.2,y:-.35,rx:.07,ry:.55,rot:.35,c:'#4a8a3a'},{x:.2,y:-.35,rx:.07,ry:.55,rot:-.35,c:'#4a8a3a'}], // 체리: 두 알 + 꼭지
 {rx:1.2,ry:.85},                                  // 금귤: 길쭉한 타원
 [{rx:1,ry:1.1,egg:-.45},{y:-.98,rx:.55,ry:.17,c:'#4caf50',front:1}], // 딸기: 아래가 뾰족 + 꼭지
 {rx:1.3,ry:.85,prof:.75},                         // 레몬: 양 끝 뾰족
 arcP(12,1.2,1.9,.1,.34,false),                      // 바나나: 휜 모양
 [{rx:1.05,ry:.97},{y:-.95,rx:.3,ry:.25,n:3}],     // 석류: 둥근 몸 + 왕관
 [ci(-.28,.05,.8),ci(.28,.05,.8),tearP(.05,0,.76,.3,-.98),{x:-.6,y:.72,rx:.36,ry:.14,rot:.65,c:'#7cc35a',front:1},{x:-.28,y:.9,rx:.3,ry:.12,rot:.15,c:'#7cc35a',front:1},{line:[[.28,-.9],[.16,-.68],[.08,-.45]]}], // 복숭아: 두 쪽 사이 골 + 뾰족한 끝 + 아래 잎
 [ci(0,.3,.8),ci(0,-.42,.52),{y:-1,rx:.07,ry:.2,c:'#7a5230',front:1}], // 배: 아래가 큰 조롱박꼴
 {rx:1.2,ry:.92,j:.06,seed:9,egg:.05},             // 두리안: 가시 타원
 [{rx:1.28,ry:.82,j:.03,seed:11},{y:-.88,rx:.13,ry:.22,c:'#4d8a3a',front:1}]], // 호박: 납작한 몸 + 꼭지
ball:[
 'C',                                              // 쇠구슬
 {rx:1.2,ry:.85,flat:.28},                         // 말랑 공: 눌려서 퍼진 젤리 공
 'C',                                              // 골프공
 {rx:1.3,ry:.5,n:2.6},                             // 하키 퍽: 납작한 원판 옆모습
 'C',                                              // 테니스공  (규칙: 바로 옆 단계끼리는 같은 모양 금지, 한 칸 건너면 허용)
 {rx:1.4,ry:.85,prof:.85},                         // 럭비공: 가운데 통통, 끝이 뾰족
 'C',                                              // 비치볼
 [ci(-.28,.15,.72),ci(.5,-.35,.45)],               // 비눗방울: 크고 작은 방울 둘이 붙음
 [{rx:.9,ry:1.08,egg:-.18},{y:1.12,rx:.13,ry:.12}],// 풍선: 아래가 좁음 + 매듭
 [{y:-.4,rx:.55,ry:.66,egg:-.15},{x:-.62,y:-.12,rx:.5,ry:.6,egg:-.15,rot:-.3,c:'#7fc8ff'},{x:.62,y:-.12,rx:.5,ry:.6,egg:-.15,rot:.3,c:'#ffd166'},
  {y:.95,rx:.12,ry:.1,c:'#ff8fa3',front:1},{line:[[-.78,.45],[0,.92]],lc:'#8d8d99'},{line:[[0,.27],[0,.92]],lc:'#8d8d99'},{line:[[.78,.45],[0,.92]],lc:'#8d8d99'}], // 풍선 다발: 색 다른 풍선 셋 + 모인 줄 + 리본
 [{y:-.15,rx:1,ry:1.05,egg:-.35},{y:1.05,rx:.3,ry:.2,n:3,c:'#9a6a3a',front:1}]], // 열기구: 풍선 + 바구니
cloud:[
 {j:.1,seed:12},                                   // 우박: 울퉁불퉁 덩어리
 [ci(0,0,.32),{rx:1,ry:.16},{rx:1,ry:.16,rot:1.047},{rx:1,ry:.16,rot:2.094}], // 눈송이: 여섯 갈래
 {rx:.85,ry:1.1,egg:.95},                          // 빗방울: 위가 뾰족
 {rx:1.2,ry:.8,flat:.35},                          // 이슬: 바닥이 평평한 방울
 'C',                                              // 물방울: 원
 [ci(0,0,.72)].concat([0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return{x:Math.sin(a)*.95,y:-Math.cos(a)*.95,rx:.14,ry:.22,egg:.7,rot:a}})), // 해님: 원 + 햇살
 [ci(0,.3,.7),ci(0,-.62,.44)], // 눈사람: 두 덩이
 [{x:-.55,y:.15,rx:.55,ry:.5},{x:.05,y:-.1,rx:.65,ry:.62},{x:.6,y:.2,rx:.5,ry:.45},{y:.35,rx:1,ry:.3,n:2.5}], // 아기 구름: 몽글 셋
 [ci(-.5,.4,.5),ci(.5,.4,.5),ci(0,.05,.62),ci(-.25,-.55,.48),ci(.3,-.7,.4)], // 뭉게구름: 높이 쌓인 구름
 [{x:-.8,y:0,rx:.5,ry:.38},{x:-.25,y:-.2,rx:.6,ry:.45},{x:.4,y:-.15,rx:.6,ry:.42},{x:.9,y:.05,rx:.45,ry:.35},{y:.22,rx:1.35,ry:.28,n:2.5}], // 비구름: 넓고 납작
 arcP(10,1.05,2.6,.4,.4,true,{c:'#ff9aa8',dy:-.55}).concat(...['#ffc58a','#fff08a','#a8e6a1','#9fd0ff'].map((c,k)=>arcP(10,1.05-.08*(k+1)+.08*2,2.6,.08,.08,true,{c,dy:-.55,nophys:1,front:0}))).concat([{x:-.6,y:.35,rx:.5,ry:.45},{x:0,y:.15,rx:.62,ry:.55},{x:.6,y:.35,rx:.5,ry:.45},{y:.55,rx:1.05,ry:.28,n:2.5}])] // 무지개 구름: 무지개 + 구름
};
// 아이템을 바꾼 칸: 원래 그림(deco)이 다른 물건용이라 새 그림이 나올 때까지 무늬 없이 얼굴만 그린다
const PLAIN={sea:[4,6,8,10],star:[1,3,4,8],bread:[6],fruit:[1,3,4,5,7,8],ball:[1,3,5,9],cloud:[1,5,6,10]};
// 조각 하나 → 볼록 다각형 점 목록
function shapePart(o){
 if(o.pts)return hull(o.pts);
 if(o.fan){const [cx,cy,R,half]=o.fan;const p=[{x:cx,y:cy}];for(let i=0;i<=16;i++){const a=-Math.PI/2-half*Math.PI/2+i/16*half*Math.PI;p.push({x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R})}return hull(p)}
 const rx=o.rx||1,ry=o.ry||1,n=o.n||2,N=36,p=[];
 // prof: 가로로 길쭉하고 양 끝이 뾰족한 모양 (높이 = ry·(1-(x/rx)²)^prof, .5 면 타원, 1 이면 끝이 뾰족)
 if(o.prof){const q=[];for(let i=0;i<=N;i++){const x=-1+2*i/N,h=Math.pow(Math.max(0,1-x*x),o.prof);q.push({x,y:-h},{x,y:h})}
  const r=o.rot||0;return hull(q.map(e=>({x:(o.x||0)+(e.x*rx)*Math.cos(r)-(e.y*ry)*Math.sin(r),y:(o.y||0)+(e.x*rx)*Math.sin(r)+(e.y*ry)*Math.cos(r)})))}let s=(o.seed||1)*12.9898;const ph=[s%6.28,(s*1.7)%6.28,(s*2.3)%6.28];
 for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);
  let xe=Math.sign(c)*Math.pow(Math.abs(c),2/n),ye=Math.sign(sn)*Math.pow(Math.abs(sn),2/n);
  let x=xe*(1+(o.egg||0)*ye),y=ye*(1-(o.tip||0)*xe*xe);
  if(o.j){const k=1+o.j*(Math.sin(3*a+ph[0])*.5+Math.sin(5*a+ph[1])*.3+Math.sin(7*a+ph[2])*.2);x*=k;y*=k}
  x*=rx;y*=ry;if(o.flat)y=Math.min(y,ry*(1-o.flat));if(o.top)y=Math.max(y,-ry*(1-o.top));
  const r=o.rot||0;p.push({x:(o.x||0)+x*Math.cos(r)-y*Math.sin(r),y:(o.y||0)+x*Math.sin(r)+y*Math.cos(r)})}
 return hull(p)}
// 볼록 껍질 (반시계 방향 통일 → 여러 조각을 한 path로 채워도 합집합으로 칠해짐)
function hull(p){p=p.slice().sort((a,b)=>a.x-b.x||a.y-b.y);const cr=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);const lo=[],up=[];
 for(const q of p){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=1e-9)lo.pop();lo.push(q)}
 for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=1e-9)up.pop();up.push(q)}
 return lo.slice(0,-1).concat(up.slice(0,-1))}
function inPoly(v,x,y){let c=false;for(let i=0,j=v.length-1;i<v.length;j=i++){const a=v[i],b=v[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
// spec → {circle} 또는 {parts:[점목록...], R:가장 먼 점, hw:가로 반폭, hb:아래쪽 길이} (넓이 = π, 무게중심 = 원점)
function buildShape(spec){
 if(spec==='C'||!spec)return{circle:true,R:1,hw:1,hb:1,top:1};
 const all0=Array.isArray(spec)?spec:[spec],lines0=all0.filter(o=>o.line),all=all0.filter(o=>!o.line),specs=all.filter(o=>!o.nophys);let parts=specs.map(shapePart);const deco=all.filter(o=>o.nophys).map(shapePart);
 // 합집합 넓이·무게중심을 격자 표본으로 계산
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const v of parts)for(const q of v){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}
 const G=120,dx=(x1-x0)/G,dy=(y1-y0)/G;let cnt=0,sx=0,sy=0;
 for(let i=0;i<G;i++)for(let j=0;j<G;j++){const x=x0+(i+.5)*dx,y=y0+(j+.5)*dy;if(parts.some(v=>inPoly(v,x,y))){cnt++;sx+=x;sy+=y}}
 const area=cnt*dx*dy,k=Math.sqrt(Math.PI/area),cx=sx/cnt,cy=sy/cnt;
 const nz=v=>v.map(q=>({x:(q.x-cx)*k,y:(q.y-cy)*k}));parts=parts.map(nz);const decoN=deco.map(nz);
 let R=0,hw=0,hb=0,top=0;for(const v of parts)for(const q of v){R=Math.max(R,Math.hypot(q.x,q.y));hw=Math.max(hw,Math.abs(q.x));hb=Math.max(hb,q.y);top=Math.max(top,-q.y)}
 // 색이 따로 있는 조각(c)은 덧붙이(고리·꼭지·잎·바구니 등): front 면 몸 위, 아니면 몸 뒤에 그린다
 const main=[],back=[],front=[];specs.forEach((o,i)=>{if(!o.c)main.push(parts[i]);else(o.front?front:back).push({v:parts[i],c:o.c})});
 all.filter(o=>o.nophys).forEach((o,i)=>back.push({v:decoN[i],c:o.c,flat:1}));
 const lines=lines0.map(o=>Object.assign(o.line.map(([x,y])=>({x:(x-cx)*k,y:(y-cy)*k})),{lc:o.lc})); // 골·주름·풍선 줄 같은 선 (그림만, 충돌 없음)
 return{parts,main,back,front,lines,R,hw,hb,top}}
const SHAPES={};for(const id in SHAPE_SPECS)SHAPES[id]=SHAPE_SPECS[id].map(buildShape);
// 그리기용 path (단위 모양을 r배, ang만큼 돌려서)
function shapePath(g,S,r,ang=0,list){g.beginPath();if(S.circle){g.arc(0,0,r,0,7);return}
 const c=Math.cos(ang),s=Math.sin(ang);for(const v of list||S.main){v.forEach((q,i)=>{const x=(q.x*c-q.y*s)*r,y=(q.x*s+q.y*c)*r;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}}
