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
// 고리(도넛): 가운데가 빈 고리를 볼록 사각형 n칸으로. 안쪽 반지름 ri, 바깥 ro
const ringP=(n,ri,ro)=>{const p=[];for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,P=(a,r)=>({x:Math.cos(a)*r,y:Math.sin(a)*r});p.push({pts:[P(a0,ro),P(a1,ro),P(a1,ri),P(a0,ri)]})}return p};
// 나선 팔(은하): 가운데에서 바깥으로 돌며 가늘어지는 띠. ph 시작 각도
const armP=(ph,n=22)=>{const p=[],at=k=>{const f=k/n,th=ph+f*Math.PI*1.1,rho=.5+.75*f,w=.42*(1-f)+.08;return[{x:Math.cos(th)*(rho+w/2),y:Math.sin(th)*(rho+w/2)},{x:Math.cos(th)*(rho-w/2),y:Math.sin(th)*(rho-w/2)}]};
 for(let k=0;k<n;k++){const a=at(k),b=at(k+1);p.push({pts:[a[0],b[0],b[1],a[1]]})}return p};
// 머리(원) + 꼬리 끝 한 점을 감싼 물방울꼴 (혜성)
const tearP=(hx,hy,hr,tx,ty,o={})=>{const q=[{x:tx,y:ty}];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;q.push({x:hx+Math.cos(a)*hr,y:hy+Math.sin(a)*hr})}return Object.assign({pts:q},o)};
// 결정(사용자 12-06): 처음 아이템·그림을 살리고 모양은 원에 가깝게 살짝만 실제 느낌. 바로 옆 단계끼리 같은 모양 금지(한 칸 건너면 허용)
const SHAPE_SPECS={
sea:[
 {j:.08,seed:1},                                   // 철 알갱이: 살짝 울퉁불퉁
 {rx:1.2,ry:.85,j:.04,seed:2},                     // 조약돌: 납작한 돌
 [{fan:[0,.5,1.25,.66]},{y:.55,rx:.45,ry:.14,n:3}],// 가리비: 부채꼴 조개
 'C',                                              // 진주
 {j:.04,seed:5},                                   // 성게: 가시 덩어리
 [ci(.06,0,.95),{x:-.95,rx:.2,ry:.34}],            // 복어: 둥근 몸 + 작은 꼬리
 {j:.06,seed:6},                                   // 산호볼: 몽글몽글
 {rx:1.05,ry:1,flat:.32},                          // 해파리: 아래가 평평한 종
 {rx:1.18,ry:.88},                                 // 달해파리: 납작한 원반
 'C',                                              // 공기방울
 {rx:1.1,ry:.95,egg:.12,j:.04,seed:10}],           // 고래숨
star:[
 'C',                                              // 중성자별
 {rx:1.08,ry:.94},                                 // 백색왜성: 살짝 납작
 {j:.08,seed:3},                                   // 암석 행성: 울퉁불퉁
 'C',                                              // 얼음 행성
 {rx:1.06,ry:.95,j:.03,seed:4},                    // 적색왜성
 'C',                                              // 노란 별
 {rx:1.12,ry:.9},                                  // 가스 행성: 빨리 돌아 납작
 [ci(0,0,.85),{rx:1.5,ry:.24,rot:-.3,c:'#ecd9a6'}],// 고리 행성: 몸 뒤로 지나가는 고리
 'C',                                              // 적색거성
 {rx:1.2,ry:.9,j:.07,seed:9},                      // 행성상 성운
 [ci(0,0,.62)].concat(armP(0),armP(Math.PI))],     // 은하: 둥근 가운데 + 휘감는 나선 팔 두 개
bread:[
 {rx:.75,ry:1.05,egg:.3},                          // 깨알: 씨앗 물방울꼴
 {rx:1.08,ry:.95,egg:.45,flat:.3},                 // 초코칩: 살짝 뾰족, 바닥 평평
 'C',                                              // 반죽 공
 {rx:1.2,ry:.85,flat:.35},                         // 찹쌀떡: 퍼진 떡
 [{y:-.3,rx:1.2,ry:.4,n:2.4},{rx:1.05,ry:.2,n:3,c:'#fff4e0'},{y:.3,rx:1.2,ry:.4,n:2.4}], // 마카롱 옆모습
 ringP(32,.36,1),                                  // 도넛: 가운데 구멍이 뚫린 고리 (작은 건 구멍에 쏙)
 {rx:1.12,ry:.92,flat:.25},                        // 단팥빵: 바닥이 평평한 빵
 'C',                                              // 멜론빵
 [{y:.12,rx:1.05,ry:.85,flat:.25},{y:-.68,rx:.42,ry:.38}], // 브리오슈: 몸통 + 머리
 {rx:1.12,ry:.9,n:2.4,egg:.15},                    // 시폰 케이크
 [{y:.35,rx:.95,ry:.6,n:3,egg:-.08,c:'#fffaf0',front:1},{y:-.25,rx:1,ry:.6}]], // 수플레: 컵 + 부푼 윗부분
fruit:[
 'C',                                              // 블루베리
 [{rx:.95,ry:1.05,egg:-.2},{x:-.15,y:-1,rx:.26,ry:.1,rot:.35,c:'#6dbb4f',front:1},{x:.15,y:-1,rx:.26,ry:.1,rot:-.35,c:'#6dbb4f',front:1}],  // 라즈베리: 아래로 살짝 좁아짐 + 초록 꼭지
 [{rx:1.15,ry:.88},{x:.25,y:-.9,rx:.28,ry:.11,rot:-.4,c:'#6dbb4f',front:1}], // 금귤: 길쭉 + 작은 잎
 {j:.04,seed:4},                                   // 리치: 오톨도톨
 [{rx:1.02,ry:1,egg:-.08},{y:-1.05,rx:.06,ry:.18,c:'#7a5230',front:1},{x:.22,y:-1.05,rx:.24,ry:.1,rot:-.35,c:'#6dbb4f',front:1}], // 자두: 꼭지 + 잎
 'C',                                              // 키위
 [{rx:1.05,ry:.97},{y:-.95,rx:.3,ry:.25,n:3}],     // 석류: 둥근 몸 + 왕관
 {rx:1.12,ry:.92},                                 // 코코넛
 'C',                                              // 자몽
 [{rx:1.15,ry:.92,j:.05,seed:9},{y:-.98,rx:.07,ry:.18,c:'#7a5230',front:1}], // 두리안 + 꼭지
 [{rx:1.22,ry:.85,j:.03,seed:11},{y:-.88,rx:.13,ry:.22,c:'#4d8a3a',front:1}]], // 호박: 납작한 몸 + 꼭지
ball:[
 'C',                                              // 쇠구슬
 {rx:1.2,ry:.85,flat:.28},                         // 말랑 공: 눌려서 퍼진 젤리 공
 'C',                                              // 골프공
 {rx:1.3,ry:.5,n:2.6},                             // 하키 퍽: 납작한 원판 옆모습
 'C',                                              // 테니스공  (규칙: 바로 옆 단계끼리는 같은 모양 금지, 한 칸 건너면 허용)
 {rx:1.4,ry:.85,prof:.85},                         // 럭비공: 가운데 통통, 끝이 뾰족
 'C',                                              // 비치볼
 {rx:1.08,ry:.95,j:.04,seed:17},                   // 비눗방울: 살짝 일렁
 [{rx:.9,ry:1.08,egg:-.18},{y:1.12,rx:.13,ry:.12}],// 풍선: 아래가 좁음 + 매듭
 [{y:-.4,rx:.55,ry:.66,egg:-.15},{x:-.62,y:-.12,rx:.5,ry:.6,egg:-.15,rot:-.3,c:'#7fc8ff'},{x:.62,y:-.12,rx:.5,ry:.6,egg:-.15,rot:.3,c:'#ffd166'},
  {y:.95,rx:.12,ry:.1,c:'#ff8fa3',front:1},{line:[[-.78,.45],[0,.92]],lc:'#8d8d99'},{line:[[0,.27],[0,.92]],lc:'#8d8d99'},{line:[[.78,.45],[0,.92]],lc:'#8d8d99'}], // 풍선 다발: 색 다른 풍선 셋 + 모인 줄 + 리본
 [{y:-.15,rx:1,ry:1.05,egg:-.35},{y:1.05,rx:.3,ry:.2,n:3,c:'#9a6a3a',front:1}]], // 열기구: 풍선 + 바구니
cloud:[
 {j:.08,seed:12},                                  // 우박
 'C',                                              // 진눈깨비
 {rx:.88,ry:1.08,egg:.85},                         // 빗방울: 위가 뾰족
 {rx:1.15,ry:.85,flat:.3},                         // 이슬: 바닥이 평평
 'C',                                              // 물방울
 {rx:1.12,ry:.92,j:.04,seed:14},                   // 안개 방울
 [{x:-.3,y:.12,rx:.72,ry:.68},{x:.35,y:-.15,rx:.62,ry:.6}], // 김: 몽글 둘
 [{x:-.5,y:.15,rx:.58,ry:.52},{x:.05,y:-.12,rx:.68,ry:.64},{x:.55,y:.2,rx:.52,ry:.48},{y:.35,rx:.95,ry:.32,n:2.5}], // 아기 구름
 [ci(-.45,.35,.55),ci(.45,.35,.55),ci(0,0,.65),ci(-.15,-.5,.52)], // 뭉게구름: 높이 쌓인 구름
 [{x:-.7,y:0,rx:.55,ry:.42},{x:-.15,y:-.2,rx:.62,ry:.48},{x:.45,y:-.12,rx:.6,ry:.45},{x:.85,y:.05,rx:.45,ry:.36},{y:.22,rx:1.25,ry:.3,n:2.5}], // 비구름: 넓고 납작
 [{x:-.55,y:.1,rx:.6,ry:.55},{x:.1,y:-.2,rx:.72,ry:.66},{x:.6,y:.15,rx:.55,ry:.5},{y:.35,rx:1.05,ry:.32,n:2.5}]] // 무지개 구름
};
// 아이템을 바꾼 칸: 원래 그림(deco)이 다른 물건용이라 새 그림이 나올 때까지 무늬 없이 얼굴만 그린다
const PLAIN={ball:[1,3,5,9]};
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
