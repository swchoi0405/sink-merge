// 아이템 실제 모양: 테마·단계마다 물건의 실루엣을 따라 만든 충돌 모양
// - 모든 모양은 볼록한 조각(part) 몇 개의 합. 조각 하나하나는 볼록 다각형이라 Matter.js가 바로 쓸 수 있다.
// - 넓이는 같은 단계의 원(πr²)과 같게 맞춘다 → 상자가 차는 속도와 질량 규칙(작을수록 무거움)은 그대로.
// - 단위: 반지름 r = 1, y는 아래가 +. 'C' 는 그냥 원.
// 조각 옵션: x,y 위치 / rx,ry 반지름 / n 모서리 둥글기(2=타원, 클수록 각짐) / egg (+면 위가 좁음, -면 아래가 좁음)
//   tip 양 끝 뾰족(레몬·럭비공) / flat 아래 평평 / top 위 평평 / j 울퉁불퉁 정도, seed / rot 기울기 / fan 부채꼴(조개)
const SHAPE_SPECS={
sea:[
 {j:.12,seed:1},                                   // 철 알갱이: 울퉁불퉁 작은 덩어리
 {rx:1.35,ry:.75,n:2.2,j:.06,seed:2},               // 조약돌: 납작한 돌
 [{fan:[0,.55,1.35,.62]},{y:.6,rx:.5,ry:.15,n:3}],  // 가리비: 부채꼴 조개 + 아래 귀
 'C',                                              // 진주
 {j:.03,seed:5},                                   // 성게
 {rx:1.08,ry:.95,egg:-.05},                        // 복어: 살짝 부푼 공
 {j:.07,seed:6},                                   // 산호볼
 {rx:1.05,ry:1,flat:.42,egg:.1},                   // 해파리: 종 모양
 {rx:1.3,ry:.8,flat:.45},                          // 달해파리: 납작한 종
 'C',                                              // 공기방울
 {rx:1.15,ry:.95,egg:.15,j:.05,seed:10}],          // 고래숨
star:[
 'C','C',
 {j:.1,seed:3},                                    // 암석 행성: 울퉁불퉁
 {rx:1.04,ry:.97},                                 // 얼음 행성
 'C','C',
 {rx:1.1,ry:.9},                                   // 가스 행성: 살짝 납작 (빨리 도니까)
 [{rx:.85,ry:.85},{rx:1.75,ry:.2,tip:.5,rot:-.3}], // 고리 행성: 둥근 몸 + 납작한 고리
 {j:.03,seed:8},                                   // 적색거성
 {rx:1.25,ry:.9,j:.1,seed:9},                      // 행성상 성운: 구름 같은 덩어리
 {rx:1.55,ry:.62,tip:.35,rot:-.25}],               // 은하: 납작한 원반
bread:[
 {rx:.7,ry:1.05,egg:.35},                          // 깨알: 물방울꼴 씨앗
 {rx:1.1,ry:.9,egg:.8,flat:.35},                   // 초코칩: 뾰족한 위, 평평한 바닥
 {rx:1.12,ry:.92,flat:.25},                        // 반죽 공: 바닥이 퍼진 반죽
 {rx:1.25,ry:.82,flat:.4,egg:.08},                 // 찹쌀떡: 말랑하게 퍼진 떡
 [{y:-.3,rx:1.25,ry:.38,n:2.4},{rx:1.1,ry:.2,n:3},{y:.3,rx:1.25,ry:.38,n:2.4}], // 마카롱 옆모습: 꼬끄 두 장 + 크림
 {rx:1.3,ry:.78,n:2.3},                            // 도넛: 납작한 고리빵 (비스듬히 본 모양)
 {rx:1.15,ry:.9,flat:.3},                          // 단팥빵
 {rx:1.12,ry:.92,flat:.28,egg:.05},                // 멜론빵
 [{y:.15,rx:1.1,ry:.82,flat:.25},{y:-.65,rx:.45,ry:.4}], // 브리오슈: 몸통 + 위 머리
 {rx:1.2,ry:.85,n:2.6,egg:.18},                    // 시폰 케이크: 위가 살짝 좁은 높은 케이크
 [{y:.35,rx:.95,ry:.6,n:3,egg:-.08},{y:-.25,rx:1,ry:.6}]], // 수플레: 컵 + 부푼 윗부분
fruit:[
 {rx:1.08,ry:.93},                                 // 블루베리
 {rx:.92,ry:1.05,egg:-.2},                         // 라즈베리: 아래로 좁아지는 고깔
 {rx:1.2,ry:.85},                                  // 금귤: 길쭉
 {rx:.95,ry:1.05,egg:.12,j:.04,seed:4},            // 리치
 {rx:1.02,ry:1,egg:-.1},                           // 자두
 {rx:1.3,ry:.8},                                   // 키위: 타원
 [{rx:1.05,ry:.97},{y:-.95,rx:.3,ry:.25,n:3}],     // 석류: 둥근 몸 + 왕관
 {rx:1.15,ry:.92,tip:.2,egg:.08},                  // 코코넛
 {rx:1.08,ry:.94},                                 // 자몽
 {rx:1.2,ry:.92,j:.06,seed:9,egg:.05},             // 두리안
 [{rx:1.28,ry:.82,j:.03,seed:11},{y:-.88,rx:.13,ry:.22}]], // 호박: 납작한 몸 + 꼭지
ball:[
 'C','C','C','C','C',                              // 쇠구슬·유리구슬·골프공·당구공·테니스공: 진짜 공
 {rx:1.45,ry:.78,tip:.6},                          // 럭비공: 양 끝이 뾰족한 타원
 'C',                                              // 비치볼
 {rx:1.05,ry:.96},                                 // 비눗방울: 살짝 일렁
 [{rx:.9,ry:1.08,egg:-.18},{y:1.12,rx:.13,ry:.12}],// 풍선: 아래가 좁은 몸 + 매듭
 [{x:-.55,y:.1,rx:.6,ry:.7,egg:-.15},{x:.55,y:.1,rx:.6,ry:.7,egg:-.15},{y:-.45,rx:.6,ry:.7,egg:-.15}], // 풍선 다발
 [{y:-.15,rx:1,ry:1.05,egg:-.35},{y:1.05,rx:.3,ry:.2,n:3}]], // 열기구: 풍선 + 바구니
cloud:[
 {j:.1,seed:12},                                   // 우박
 {rx:1.05,j:.06,seed:13},                          // 진눈깨비
 {rx:.85,ry:1.1,egg:.95},                          // 빗방울: 위가 뾰족
 {rx:1.2,ry:.8,flat:.35},                          // 이슬: 바닥에 맺힌 방울
 {rx:.9,ry:1.08,egg:.8},                           // 물방울
 {rx:1.1,ry:.9,j:.04,seed:14},                     // 안개 방울
 [{x:-.35,y:.15,rx:.7,ry:.65},{x:.35,y:-.15,rx:.6,ry:.6}], // 김: 몽글 두 개
 [{x:-.55,y:.15,rx:.55,ry:.5},{x:.05,y:-.1,rx:.65,ry:.62},{x:.6,y:.2,rx:.5,ry:.45},{y:.35,rx:1,ry:.3,n:2.5}], // 아기 구름
 [{x:-.7,y:.2,rx:.5,ry:.45},{x:-.2,y:-.2,rx:.6,ry:.58},{x:.4,y:-.1,rx:.55,ry:.52},{x:.8,y:.25,rx:.42,ry:.38},{y:.35,rx:1.15,ry:.3,n:2.5}], // 뭉게구름
 [{x:-.65,y:0,rx:.55,ry:.42},{x:0,y:-.2,rx:.65,ry:.5},{x:.65,y:0,rx:.55,ry:.42},{y:.22,rx:1.25,ry:.3,n:2.5}], // 비구름: 넓고 납작
 [{x:-.6,y:.1,rx:.55,ry:.5},{x:0,y:-.25,rx:.7,ry:.62},{x:.6,y:.1,rx:.55,ry:.5},{y:.3,rx:1.1,ry:.32,n:2.5}]] // 무지개 구름
};

// 조각 하나 → 볼록 다각형 점 목록
function shapePart(o){
 if(o.fan){const [cx,cy,R,half]=o.fan;const p=[{x:cx,y:cy}];for(let i=0;i<=16;i++){const a=-Math.PI/2-half*Math.PI/2+i/16*half*Math.PI;p.push({x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R})}return hull(p)}
 const rx=o.rx||1,ry=o.ry||1,n=o.n||2,N=36,p=[];let s=(o.seed||1)*12.9898;const ph=[s%6.28,(s*1.7)%6.28,(s*2.3)%6.28];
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
 let parts=(Array.isArray(spec)?spec:[spec]).map(shapePart);
 // 합집합 넓이·무게중심을 격자 표본으로 계산
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const v of parts)for(const q of v){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}
 const G=120,dx=(x1-x0)/G,dy=(y1-y0)/G;let cnt=0,sx=0,sy=0;
 for(let i=0;i<G;i++)for(let j=0;j<G;j++){const x=x0+(i+.5)*dx,y=y0+(j+.5)*dy;if(parts.some(v=>inPoly(v,x,y))){cnt++;sx+=x;sy+=y}}
 const area=cnt*dx*dy,k=Math.sqrt(Math.PI/area),cx=sx/cnt,cy=sy/cnt;
 parts=parts.map(v=>v.map(q=>({x:(q.x-cx)*k,y:(q.y-cy)*k})));
 let R=0,hw=0,hb=0,top=0;for(const v of parts)for(const q of v){R=Math.max(R,Math.hypot(q.x,q.y));hw=Math.max(hw,Math.abs(q.x));hb=Math.max(hb,q.y);top=Math.max(top,-q.y)}
 return{parts,R,hw,hb,top}}
const SHAPES={};for(const id in SHAPE_SPECS)SHAPES[id]=SHAPE_SPECS[id].map(buildShape);
// 그리기용 path (단위 모양을 r배, ang만큼 돌려서)
function shapePath(g,S,r,ang=0){g.beginPath();if(S.circle){g.arc(0,0,r,0,7);return}
 const c=Math.cos(ang),s=Math.sin(ang);for(const v of S.parts){v.forEach((q,i)=>{const x=(q.x*c-q.y*s)*r,y=(q.x*s+q.y*c)*r;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}}
