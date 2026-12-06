{
const {Engine,Bodies,Body,Composite,Events,Vertices}=Matter;
/* ---------- 테마 (skin). 물리값(r, 질량)은 모든 테마가 같음 ---------- */
const P=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const puffs=(g,r,c,n,k)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P(g,Math.cos(a)*r*k,Math.sin(a)*r*k,r*.38,c)}};

function decoStar(g,t,r,c){switch(t){
 case 0:g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=r*.18;g.beginPath();g.moveTo(-r,-r*.3);g.lineTo(r,r*.3);g.stroke();break;
 case 2:[[.3,-.3,.18],[-.35,.2,.14],[.1,.45,.1]].forEach(([x,y,s])=>P(g,x*r,y*r,s*r,shade(c,-.3)));eyes(g,r);break;
 case 3:g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=r*.1;for(const y of[-.4,.1,.5]){g.beginPath();g.moveTo(-r,y*r);g.lineTo(r,y*r+r*.1);g.stroke()}eyes(g,r);break;
 case 6:g.strokeStyle=shade(c,-.25);g.lineWidth=r*.12;for(const y of[-.55,-.15,.25,.6]){g.beginPath();g.moveTo(-r,y*r);g.bezierCurveTo(-r*.3,y*r-r*.1,r*.3,y*r+r*.1,r,y*r);g.stroke()}P(g,r*.35,r*.35,r*.14,shade(c,-.35));eyes(g,r*.85);break;
 case 7:g.strokeStyle='rgba(120,90,50,.7)';g.lineWidth=r*.1;g.beginPath();g.ellipse(0,0,r*.95,r*.25,-.3,0,7);g.stroke();eyes(g,r*.7);break;
 case 8:for(let i=0;i<9;i++){const a=i*2.3,q=.2+.7*((i*41)%10)/10;P(g,Math.cos(a)*r*q,Math.sin(a)*r*q,r*.12,'rgba(255,220,120,.35)')}eyes(g,r*.8,'o');break;
 case 9:g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=r*.07;for(let i=0;i<3;i++){g.beginPath();g.arc(0,0,r*(.3+i*.22),i,i+4);g.stroke()}eyes(g,r*.5);break;
 case 10:g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=r*.09;for(const s of[0,Math.PI]){g.beginPath();for(let k=0;k<40;k++){const a=s+k*.15,rr=r*.08+k*r*.022;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.stroke()}P(g,0,0,r*.14,'#fff');break;
 default:eyes(g,r,t===1?'o':'')}}
function decoBread(g,t,r,c){switch(t){
 case 0:g.strokeStyle=shade(c,-.3);g.lineWidth=r*.12;g.beginPath();g.moveTo(0,-r*.6);g.lineTo(0,r*.6);g.stroke();break;
 case 1:g.fillStyle=shade(c,.2);g.beginPath();g.moveTo(0,-r);g.lineTo(r*.5,-r*.4);g.lineTo(-r*.5,-r*.4);g.fill();eyes(g,r);break;
 case 2:for(let i=0;i<8;i++){const a=i*2.4,q=.3+.5*((i*37)%10)/10;P(g,Math.cos(a)*r*q,Math.sin(a)*r*q,r*.06,'rgba(255,255,255,.9)')}eyes(g,r);break;
 case 3:g.fillStyle='rgba(255,255,255,.8)';g.fillRect(-r,-r,2*r,r*.5);eyes(g,r);break;
 case 4:g.fillStyle='#fff3e0';g.fillRect(-r,-r*.12,2*r,r*.24);g.strokeStyle=shade(c,-.2);g.lineWidth=r*.05;for(const y of[-.12,.12]){g.beginPath();g.moveTo(-r,y*r);g.lineTo(r,y*r);g.stroke()}eyes(g,r*.9);break;
 case 5:P(g,0,0,r*.72,'#ff9ec4');P(g,0,0,r*.26,shade(c,-.45));for(let i=0;i<10;i++){const a=i*.63;g.fillStyle=`hsl(${i*36},80%,65%)`;g.fillRect(Math.cos(a)*r*.5-2,Math.sin(a)*r*.5-1,r*.12,r*.05)}break;
 case 6:P(g,0,-r*.1,r*.22,shade(c,-.3));for(let i=0;i<6;i++)P(g,(i-2.5)*r*.08,-r*.1+(i%2)*r*.06,r*.03,'#fff4d6');eyes(g,r*.9);break;
 case 7:g.strokeStyle=shade(c,-.2);g.lineWidth=r*.05;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*r*.3-r,-r);g.lineTo(i*r*.3+r,r);g.stroke();g.beginPath();g.moveTo(i*r*.3+r,-r);g.lineTo(i*r*.3-r,r);g.stroke()}eyes(g,r*.85);break;
 case 8:for(const[x,y,s]of[[0,-.45,.45],[-.4,.1,.5],[.4,.1,.5]])P(g,x*r,y*r,s*r,shade(c,.12));eyes(g,r*.75);break;
 case 9:g.strokeStyle=shade(c,-.2);g.lineWidth=r*.05;for(let i=1;i<4;i++){g.beginPath();g.arc(0,0,r*i*.25,0,7);g.stroke()}P(g,0,0,r*.12,'#fff');eyes(g,r*.6,'o');break;
 case 10:g.fillStyle=shade(c,-.25);g.fillRect(-r,r*.3,2*r,r);g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(0,-r*.75,r*.5,r*.18,0,0,7);g.fill();eyes(g,r*.7);break}}
const leaf=(g,r,x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#4caf50';g.beginPath();g.ellipse(0,0,r*.28,r*.12,0,0,7);g.fill();g.restore()};
function decoFruit(g,t,r,c){switch(t){
 case 0:g.fillStyle=shade(c,-.45);for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;g.beginPath();g.moveTo(0,-r*.6);g.lineTo(Math.cos(a)*r*.28,-r*.6+Math.sin(a)*r*.28);g.lineTo(Math.cos(a+.6)*r*.1,-r*.6+Math.sin(a+.6)*r*.1);g.fill()}P(g,r*.3,r*.3,r*.12,'rgba(200,210,255,.4)');break;
 case 1:for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const px=(x+(y%2?.5:0))*r*.38,py=y*r*.36;if(px*px+py*py<r*r*.9)P(g,px,py,r*.17,shade(c,(x+y)%2?.15:-.08))}eyes(g,r);break;
 case 2:for(let i=0;i<14;i++){const a=i*2.4,q=.2+.7*((i*37)%10)/10;P(g,Math.cos(a)*r*q,Math.sin(a)*r*q,r*.035,shade(c,-.2))}leaf(g,r,r*.15,-r*.85,-.4);eyes(g,r);break;
 case 3:g.strokeStyle=shade(c,-.3);g.lineWidth=r*.05;for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){g.beginPath();g.arc((x+(y%2?.5:0))*r*.3,y*r*.28,r*.12,0,Math.PI);g.stroke()}eyes(g,r);break;
 case 4:g.strokeStyle=shade(c,-.35);g.lineWidth=r*.06;g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.35,0,0,r);g.stroke();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(-r,-r,2*r,2*r);eyes(g,r*.9);break;
 case 5:P(g,0,0,r,'#7a5a32');P(g,0,0,r*.86,c);P(g,0,0,r*.28,'#f3f6d8');g.fillStyle='#1f1a10';for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.beginPath();g.ellipse(Math.cos(a)*r*.42,Math.sin(a)*r*.42,r*.05,r*.025,a,0,7);g.fill()}eyes(g,r*.55);break;
 case 6:g.fillStyle=shade(c,-.25);for(const a of[-.35,0,.35]){g.beginPath();g.moveTo(Math.sin(a)*r*.25-r*.1,-r*.8);g.lineTo(Math.sin(a)*r*.6,-r*1.05);g.lineTo(Math.sin(a)*r*.25+r*.1,-r*.8);g.fill()}P(g,-r*.4,r*.3,r*.1,'rgba(255,200,200,.35)');eyes(g,r*.85);break;
 case 7:g.strokeStyle=shade(c,.2);g.lineWidth=r*.025;for(let i=0;i<26;i++){const x=(i/26-.5)*2*r,y=((i*53)%20/20-.5)*2*r;g.beginPath();g.moveTo(x,y);g.lineTo(x+r*.25,y+r*.1);g.stroke()}for(const[x,y]of[[-.18,-.55],[.18,-.55],[0,-.36]])P(g,x*r,y*r,r*.07,'#3a2212');eyes(g,r*.75);break;
 case 8:P(g,0,0,r*.9,'#fff1e0');P(g,0,0,r*.82,'#ff7f7f');g.strokeStyle='#fff1e0';g.lineWidth=r*.05;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*r*.82,Math.sin(a)*r*.82);g.stroke()}P(g,0,0,r*.1,'#fff1e0');eyes(g,r*.6,'o');break;
 case 9:g.fillStyle=shade(c,-.25);for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const px=(x+(y%2?.5:0))*r*.24,py=y*r*.22;if(px*px+py*py<r*r){g.beginPath();g.moveTo(px,py-r*.09);g.lineTo(px+r*.07,py+r*.05);g.lineTo(px-r*.07,py+r*.05);g.fill()}}eyes(g,r*.7);break;
 case 10:g.strokeStyle=shade(c,-.25);g.lineWidth=r*.05;for(const k of[-.6,-.3,0,.3,.6]){g.beginPath();g.ellipse(0,0,r*Math.abs(k)+r*.02,r,0,0,7);g.stroke()}g.fillStyle='#5b7a2a';g.fillRect(-r*.08,-r,r*.16,r*.25);eyes(g,r*.7);break}}
function decoBall(g,t,r,c){switch(t){
 case 0:P(g,-r*.2,-r*.2,r*.45,'rgba(255,255,255,.25)');break;
 case 1:g.strokeStyle='rgba(255,80,120,.8)';g.lineWidth=r*.18;g.beginPath();g.moveTo(-r*.8,r*.2);g.bezierCurveTo(-r*.2,-r*.6,r*.2,r*.6,r*.8,-r*.2);g.stroke();break;
 case 2:for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const px=(x+(y%2?.5:0))*r*.28,py=y*r*.26;if(px*px+py*py<r*r*.85)P(g,px,py,r*.07,'rgba(150,160,170,.45)')}eyes(g,r);break;
 case 3:P(g,0,-r*.05,r*.42,'#fff');g.fillStyle='#222';g.font=`bold ${r*.5}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('8',0,-r*.02);break;
 case 4:g.strokeStyle='#fff';g.lineWidth=r*.07;g.beginPath();g.arc(-r*1.05,0,r*.85,-.9,.9);g.stroke();g.beginPath();g.arc(r*1.05,0,r*.85,Math.PI-.9,Math.PI+.9);g.stroke();eyes(g,r*.8);break;
 case 5:g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(0,0,r*.6,0,7);g.fill();g.fillStyle='#ffe066';for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;g.beginPath();g.arc(Math.cos(a)*r*.45,Math.sin(a)*r*.45,r*.09,0,7);g.fill()}eyes(g,r*.8);break;
 case 6:{const cs=['#ff5a5a','#ffffff','#3fa7ff','#ffffff','#ffd23f','#ffffff'];for(let i=0;i<6;i++){g.fillStyle=cs[i];g.beginPath();g.moveTo(0,0);g.arc(0,0,r,i/6*Math.PI*2,(i+1)/6*Math.PI*2);g.fill()}P(g,0,0,r*.14,'#fff');eyes(g,r*.75);break}
 case 7:g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=r*.04;g.beginPath();g.arc(0,0,r*.9,3.6,4.6);g.stroke();for(let i=0;i<6;i++){g.strokeStyle=`hsla(${i*60},90%,70%,.35)`;g.lineWidth=r*.05;g.beginPath();g.arc(0,0,r*.95,i*1.05,i*1.05+.9);g.stroke()}eyes(g,r*.6,'o');break;
 case 8:g.fillStyle=shade(c,-.2);g.beginPath();g.moveTo(-r*.1,r*.92);g.lineTo(r*.1,r*.92);g.lineTo(0,r*.8);g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=r*.06;g.beginPath();g.arc(0,0,r*.7,3.5,4.3);g.stroke();eyes(g,r*.8);break;
 case 9:for(const[x,y,cc]of[[-.4,-.25,'#ff6b9d'],[.4,-.25,'#6bc5ff'],[0,.35,'#ffd23f'],[0,-.55,'#7ee081']])P(g,x*r,y*r,r*.42,cc);eyes(g,r*.6);break;
 case 10:{const cs=['#ff5a5a','#ffd23f','#3fa7ff','#7ee081'];for(let i=-3;i<=3;i++){g.fillStyle=cs[(i+4)%4];g.beginPath();g.ellipse(i*r*.28,0,r*.16,r,0,0,7);g.fill()}g.fillStyle='#8a5a2b';g.fillRect(-r*.25,r*.72,r*.5,r*.28);eyes(g,r*.6);break}}}
function decoCloud(g,t,r,c){switch(t){
 case 0:g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=r*.08;g.beginPath();g.moveTo(-r*.6,-r*.2);g.lineTo(0,-r*.6);g.lineTo(r*.6,-r*.1);g.stroke();break;
 case 1:g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=r*.08;for(let i=0;i<3;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(-r*.7,0);g.lineTo(r*.7,0);g.stroke();g.restore()}break;
 case 2:case 3:case 4:P(g,r*.35,r*.35,r*.12,'rgba(255,255,255,.5)');eyes(g,r);break;
 case 5:eyes(g,r*.8,'o');break;
 case 6:g.strokeStyle='rgba(180,200,230,.8)';g.lineWidth=r*.08;g.lineCap='round';for(const x of[-.35,0,.35]){g.beginPath();g.moveTo(x*r,r*.6);g.bezierCurveTo(x*r-r*.2,r*.2,x*r+r*.2,-r*.1,x*r,-r*.5);g.stroke()}eyes(g,r*.6);break;
 case 7:case 8:case 10:puffs(g,r,t===8?'#ffffff':'#eef6ff',t===7?6:8,.72);P(g,0,0,r*.6,'#fff');if(t===10){for(let i=0;i<5;i++){g.strokeStyle=`hsl(${i*55},90%,65%)`;g.lineWidth=r*.07;g.beginPath();g.arc(0,r*.55,r*(.75-i*.08),Math.PI,0);g.stroke()}}eyes(g,r*.6);break;
 case 9:puffs(g,r,shade(c,-.15),8,.72);g.strokeStyle='#3f8fe8';g.lineWidth=r*.05;for(const x of[-.4,0,.4]){g.beginPath();g.moveTo(x*r,r*.45);g.lineTo(x*r-r*.08,r*.75);g.stroke()}eyes(g,r*.6);break}}

let themeId='sea',th=THEMES.sea;
const MASSES=T.map(d=>4*Math.pow(T[0].r/d.r,MASS_P)); // tier 0 질량 4, 클수록 가벼움
const PTS=T.map((_,i)=>(i+1)*(i+2)/2);
const $=id=>document.getElementById(id);
const cv=$('c');let ctx=cv.getContext('2d');const ctxSwap=g=>{ctx=g};
let scale=1,dpr=1;

/* ---------- 그리기 ---------- */
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(r)},${f(g)},${f(b)})`}
// 얼굴은 장식(deco)이 요청만 하고, ball()이 몸 회전과 상관없이 똑바로 그린다
let faceReq=null;
function eyes(g,r,o){faceReq={s:r,o}}
function face(g,r,o,mood){// 눈·입·볼터치는 기존 버전 그대로 (작은 점 눈). mood는 깜빡임/웃음만 더함
 const y=-r*.05,er=Math.max(1.6,r*.13*.55);g.fillStyle='#1b2430';g.strokeStyle='#1b2430';g.lineCap='round';
 for(const k of[-1,1]){if(mood==='happy'||mood==='blink'){g.lineWidth=Math.max(1.2,r*.04);g.beginPath();if(mood==='happy')g.arc(k*r*.32,y+er*.6,er*1.1,Math.PI*1.15,Math.PI*1.85);else{g.moveTo(k*r*.32-er,y);g.lineTo(k*r*.32+er,y)}g.stroke()}else{g.beginPath();g.arc(k*r*.32,y,er,0,7);g.fill()}}
 if(o==='o'){g.beginPath();g.arc(0,r*.2,r*.09,0,7);g.fill()}else{g.lineWidth=Math.max(1.2,r*.05);g.beginPath();g.arc(0,r*.12,r*.12,.3,Math.PI-.3);g.stroke()}
 g.fillStyle='rgba(255,120,140,.45)';for(const k of[-1,1]){g.beginPath();g.ellipse(k*r*.5,r*.15,r*.11,r*.06,0,0,7);g.fill()}}
// 장식에 눈을 안 넣은 단계도 같은 얼굴 규칙: [크기 비율, 세로 위치] 또는 null(얼굴 없음)
// 눈이 원래 없던 단계는 그대로 둔다 (기존 버전 유지)
const FACE_FILL={};
// 공 그리기는 세 겹: 몸통(똑바로) → 무늬(공과 같이 회전) → 그늘·얼굴·외곽선(똑바로).
// 화면의 공은 겹마다 미리 그려 둔 그림(sprite)을 찍고, 미리보기·사슬 등은 ball()로 바로 그린다.
function ballBody(g,t,r){const d=T[t],a=g.globalAlpha;
 const clear=th.cl[t]!==undefined;
 // 몸통: 유리 느낌 없이 말랑한 무광. 위는 살짝 밝게, 아래는 살짝 어둡게
 const gr=g.createLinearGradient(0,-r,0,r);
 gr.addColorStop(0,shade(d.c,.14));gr.addColorStop(.55,d.c);gr.addColorStop(1,shade(d.c,-.14));
 g.beginPath();g.arc(0,0,r,0,7);
 if(clear){g.globalAlpha=a*th.cl[t]}
 g.fillStyle=gr;g.fill();g.globalAlpha=a}
function ballDeco(g,t,r,ang,S){const d=T[t];
 faceReq=null;
 // 무늬는 몸 모양 안에서만. 아이템을 바꾼 칸(PLAIN)은 무늬 없이 얼굴만
 g.save();if(S&&!S.circle)shapePath(g,S,r,ang);else{g.beginPath();g.arc(0,0,r,0,7)}g.clip();g.rotate(ang);
 if((PLAIN[themeId]||[]).includes(t)){g.rotate(-ang);eyes(g,r*.8)}else if(themeId!=='sea'){({star:decoStar,bread:decoBread,cloud:decoCloud,fruit:decoFruit,ball:decoBall})[themeId](g,t,r,d.c)}else switch(t){
 case 0:g.fillStyle='rgba(220,235,245,.7)';[[.3,-.2],[-.35,.3],[.1,.45],[-.2,-.45]].forEach(([x,y])=>{g.beginPath();g.arc(x*r,y*r,r*.12,0,7);g.fill()});break;
 case 1:g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=r*.12;g.beginPath();g.ellipse(0,r*.15,r*.95,r*.35,.2,Math.PI*.1,Math.PI*.9);g.stroke();eyes(g,r);break;
 case 2:g.strokeStyle=shade(d.c,-.25);g.lineWidth=r*.07;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(0,r*.95);g.lineTo(Math.sin(i*.42)*r*1.1,-Math.cos(i*.42)*r*1.1);g.stroke()}eyes(g,r*.9);break;
 case 3:{const s=g.createLinearGradient(-r,-r,r,r);s.addColorStop(0,'rgba(255,190,220,.35)');s.addColorStop(.5,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(150,210,255,.4)');g.fillStyle=s;g.fillRect(-r,-r,2*r,2*r);eyes(g,r);break}
 case 4:g.strokeStyle=shade(d.c,.35);g.lineWidth=Math.max(1.5,r*.06);g.lineCap='round';for(let i=0;i<20;i++){const a=i/20*Math.PI*2;g.beginPath();g.moveTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);g.lineTo(Math.cos(a)*r*.98,Math.sin(a)*r*.98);g.stroke()}eyes(g,r*.85,'o');break;
 case 5:g.fillStyle=shade(d.c,-.3);for(let i=0;i<14;i++){const a=i*2.4,q=.25+.6*((i*37)%10)/10;g.beginPath();g.arc(Math.cos(a)*r*q,Math.sin(a)*r*q+r*.1,r*.045,0,7);g.fill()}g.fillStyle='#fff7d6';g.beginPath();g.ellipse(0,r*.55,r*.7,r*.35,0,0,7);g.fill();eyes(g,r,'o');break;
 case 6:g.fillStyle=shade(d.c,.3);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.arc(Math.cos(a)*r*.85,Math.sin(a)*r*.85,r*.2,0,7);g.fill()}g.fillStyle=shade(d.c,-.25);[[.2,-.4],[-.45,-.1],[.45,.3],[-.1,.5]].forEach(([x,y])=>{g.beginPath();g.arc(x*r,y*r,r*.07,0,7);g.fill()});eyes(g,r*.8);break;
 case 7:g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2+.78);g.beginPath();g.ellipse(r*.3,0,r*.22,r*.1,0,0,7);g.fill();g.restore()}g.strokeStyle=shade(d.c,-.15);g.lineWidth=r*.06;g.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,rr=r*(.62+.05*Math.sin(i*Math.PI));g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.stroke();eyes(g,r*.75);break;
 case 8:g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=r*.05;for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;g.beginPath();g.arc(Math.cos(a)*r*.3,Math.sin(a)*r*.3,r*.16,0,7);g.stroke()}g.strokeStyle='rgba(60,120,200,.35)';g.beginPath();g.arc(0,0,r*.88,0,7);g.stroke();eyes(g,r*.6);break;
 case 9:g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=r*.05;g.beginPath();g.arc(0,0,r*.92,Math.PI*.15,Math.PI*.55);g.stroke();eyes(g,r*.55,'o');break;
 case 10:{g.fillStyle='rgba(30,90,120,.55)';g.beginPath();g.ellipse(-r*.05,r*.1,r*.45,r*.24,0,0,7);g.fill();g.beginPath();g.moveTo(r*.35,r*.08);g.lineTo(r*.62,-r*.12);g.lineTo(r*.58,r*.3);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-r*.28,r*.05,r*.04,0,7);g.fill();
  for(let i=0;i<6;i++){g.strokeStyle=`hsla(${i*60},90%,70%,.6)`;g.lineWidth=r*.05;g.beginPath();g.arc(0,0,r*.93,i*1.05,i*1.05+.9);g.stroke()}break}}
 g.restore();return faceReq}
function ballTop(g,t,r,mood,fr){const d=T[t],clear=th.cl[t]!==undefined;
 // 공통 음영: 아래쪽만 부드러운 그늘 (반사광·광택 없음)
 g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip();
 const sh=g.createRadialGradient(0,-r*.35,r*.55,0,-r*.1,r*1.25);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(20,10,40,.14)');g.fillStyle=sh;g.fillRect(-r,-r,2*r,2*r);
 g.restore();
 // 얼굴 (항상 똑바로)
 const ff=FACE_FILL[themeId],ov=ff==='skip'?null:(ff||{})[t];
 if(!fr&&ov){fr={s:r*ov[0],dy:ov[1]*r}}
 if(fr){g.save();g.translate(0,fr.dy||0);face(g,fr.s,fr.o,mood==='worry'?'':mood);g.restore()}
 // 외곽선: 테마 공통 두께
 {g.strokeStyle=clear?'rgba(255,255,255,.75)':shade(d.c,-.5);g.lineWidth=Math.max(1.6,r*.065);g.beginPath();g.arc(0,0,r*(1-.032),0,7);g.stroke()}
 }
// 원이 아닌 모양(테마별 실제 모양): 덧붙이·몸·무늬·그늘·외곽선을 모양 경로로. face=false 면 얼굴은 빼고 fr 만 돌려줌
function ballShape(g,t,r,alpha=1,ang=0,mood='',withFace=true){const d=T[t];g.save();g.globalAlpha=alpha;
 const clear=th.cl[t]!==undefined,S=SHAPES[themeId][t],multi=S.main.length>1;
 const acc=list=>{if(!list.length)return;g.lineJoin='round';const by={};for(const a of list)(by[a.c+(a.flat?'f':'')]=by[a.c+(a.flat?'f':'')]||{c:a.c,flat:a.flat,v:[]}).v.push(a.v);
  for(const k in by){const o=by[k];g.fillStyle=o.c;if(!o.flat){g.lineWidth=2*Math.max(1.4,r*.05);g.strokeStyle=shade(o.c,-.45);shapePath(g,S,r,ang,o.v);g.stroke()}shapePath(g,S,r,ang,o.v);g.fill()}};
 acc(S.back||[]);
 // 여러 조각은 외곽선을 먼저 두껍게 긋고 위를 채워서 안쪽 이음선이 안 보이게
 if(multi&&!clear){g.strokeStyle=shade(d.c,-.5);g.lineWidth=2*Math.max(1.6,r*.065);g.lineJoin='round';shapePath(g,S,r,ang);g.stroke()}
 const gr=g.createLinearGradient(0,-r,0,r);
 gr.addColorStop(0,shade(d.c,.14));gr.addColorStop(.55,d.c);gr.addColorStop(1,shade(d.c,-.14));
 shapePath(g,S,r,ang);if(clear){g.globalAlpha=alpha*th.cl[t]}g.fillStyle=gr;g.fill();g.globalAlpha=alpha;
 let fr=ballDeco(g,t,r,ang,S);
 g.save();shapePath(g,S,r,ang);g.clip();
 const sh=g.createRadialGradient(0,-r*.35,r*.55,0,-r*.1,r*1.25);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(20,10,40,.14)');g.fillStyle=sh;g.fillRect(-2*r,-2*r,4*r,4*r);
 g.restore();
 const ff=FACE_FILL[themeId],ov=ff==='skip'?null:(ff||{})[t];
 if(!fr&&ov){fr={s:r*ov[0],dy:ov[1]*r}}
 if(fr&&withFace){g.save();g.translate(0,fr.dy||0);face(g,fr.s,fr.o,mood==='worry'?'':mood);g.restore()}
 g.strokeStyle=clear?'rgba(255,255,255,.75)':shade(d.c,-.5);g.lineWidth=Math.max(1.6,r*.065);g.lineJoin='round';if(!multi){shapePath(g,S,r*(1-.032),ang);g.stroke()} // 투명한 여러 조각은 이음선이 비쳐서 외곽선 생략
 acc(S.front||[]);
 for(const L of S.lines||[]){g.strokeStyle=L.lc||shade(d.c,-.22);g.lineWidth=Math.max(1.4,r*.045);g.lineCap='round';g.beginPath();L.forEach((q,i)=>{const x=(q.x*Math.cos(ang)-q.y*Math.sin(ang))*r,y=(q.x*Math.sin(ang)+q.y*Math.cos(ang))*r;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
 g.restore();return fr}
function faceOnly(g,fr,mood){if(!fr)return;g.save();g.translate(0,fr.dy||0);face(g,fr.s,fr.o,mood==='worry'?'':mood);g.restore()}
function ball(g,t,r,alpha=1,ang=0,mood=''){if(!SHAPES[themeId][t].circle){ballShape(g,t,r,alpha,ang,mood);return}g.save();g.globalAlpha=alpha;ballBody(g,t,r);const fr=ballDeco(g,t,r,ang);ballTop(g,t,r,mood,fr);g.restore()}
/* 미리 그린 그림(sprite): 테마·단계·화면 배율이 같으면 다시 쓰고, 바뀌면 버린다 */
const SPR=new Map();let sprKey=''; // 메모리: 단계당 그림 3장(몸통·무늬·얼굴), 깜빡임·웃음 얼굴은 잠깐이라 직접 그림
function sprite(kind,t,mood){const k=themeId+'|'+scale+'|'+dpr;if(k!==sprKey){SPR.clear();sprKey=k}
 const id=kind+t+mood;let s=SPR.get(id);if(s)return s;
 const r=T[t].r,px=scale*dpr,S=SHAPES[themeId][t],half=Math.ceil(r*(S.circle?1:S.R*1.12)*px)+4,c=document.createElement('canvas');c.width=c.height=half*2;
 const g=c.getContext('2d');g.translate(half,half);g.scale(px,px);
 if(kind==='w')s={c,half,px,fr:ballShape(g,t,r,1,0,'',false)};else if(kind==='f')faceOnly(g,sprite('w',t,'').fr,mood);else if(kind==='b')ballBody(g,t,r);else if(kind==='d')s={c,half,px,fr:ballDeco(g,t,r,0)};else ballTop(g,t,r,mood,sprite('d',t,'').fr);
 if(!s)s={c,half,px};SPR.set(id,s);return s}
function stamp(s){ctx.drawImage(s.c,-s.half/s.px,-s.half/s.px,s.c.width/s.px,s.c.height/s.px)}
function drawBallFast(t,r,ang,mood){if(mood&&mood!=='worry'){ball(ctx,t,r,1,ang,mood);return}const k=r/T[t].r;ctx.save();ctx.scale(k,k);if(!SHAPES[themeId][t].circle){ctx.rotate(ang);stamp(sprite('w',t,''));ctx.rotate(-ang);stamp(sprite('f',t,''));ctx.restore();return}stamp(sprite('b',t,''));ctx.rotate(ang);stamp(sprite('d',t,''));ctx.rotate(-ang);stamp(sprite('t',t,''));ctx.restore()}

/* ---------- 물리 ---------- */
const engine=Engine.create({positionIterations:10,velocityIterations:8});
engine.gravity.y=1;engine.gravity.scale=.0016; // 기본 .001보다 빠르게 가라앉고 떠오름
const world=engine.world;
const wallOpt={isStatic:true,friction:.1};
Composite.add(world,[Bodies.rectangle(W/2,H+40,W+200,80,wallOpt),Bodies.rectangle(-40,H/2-300,80,H*2,wallOpt),Bodies.rectangle(W+40,H/2-300,80,H*2,wallOpt)]);
let balls=[],simT=0;
// 모양 몸체: 원이면 원, 아니면 볼록 조각들의 합(compound). x,y 는 모양의 기준점(넓이 무게중심)
function makeBody(t,x,y){const S=SHAPES[themeId][t],r=T[t].r,o=Object.assign({density:.001},material(themeId,t));let b;
 if(S.circle)b=Bodies.circle(x,y,r,o);else{const ps=S.parts.map(v=>{const vv=v.map(q=>({x:x+q.x*r,y:y+q.y*r}));const c=Vertices.centre(vv);return Bodies.fromVertices(c.x,c.y,[vv],o)});b=ps.length>1?Body.create(Object.assign({parts:ps},o)):ps[0]}
 b.off={x:b.position.x-x,y:b.position.y-y};Body.setMass(b,MASSES[t]);b.tier=t;return b}
// 그릴 때 기준점 (몸체 무게중심에서 돌아간 만큼 되돌림)
function org(b){const c=Math.cos(b.angle),s=Math.sin(b.angle),o=b.off;return{x:b.position.x-(o.x*c-o.y*s),y:b.position.y-(o.x*s+o.y*c)}}
function makeBall(t,x,y){const b=makeBody(t,x,y);markSeen(t);b.born=simT;b.pop=0;Composite.add(world,b);balls.push(b);return b}
// 테마를 바꾸면 판 위 아이템도 그 테마 모양으로 바꿔 끼운다 (자리·각도·속도 유지)
function reshapeAll(){if(typeof world==='undefined')return;balls=balls.map(b=>{const o=org(b),nb=makeBody(b.tier,o.x,o.y);if(b.angle)Body.rotate(nb,b.angle,o);Body.setVelocity(nb,b.velocity);Body.setAngularVelocity(nb,b.angularVelocity);for(const k of['born','pop','merged'])nb[k]=b[k];Composite.remove(world,b);Composite.add(world,nb);return nb})}
let pairs=[];
const onPairs=e=>{for(const p of e.pairs){const a=p.bodyA.parent,b=p.bodyB.parent;if(a.tier!==undefined&&a.tier===b.tier)pairs.push([a,b])}};
Events.on(engine,'collisionStart',onPairs);Events.on(engine,'collisionActive',onPairs);

/* ---------- 게임 상태 ---------- */
let score=0,best=0,over=false,hold=null,next=0,maxTier=0,dropLock=0,dangerT=0,fx=[],started=false,queued=null,bestAtStart=0,paused=false;
const QUEUE_MS=150; // 투하 잠금이 이만큼 남았을 때 누른 탭은 버리지 않고 잠금이 풀리면 바로 떨어뜨림
try{best=+localStorage.getItem('sinkrise-best')||0}catch(e){}
$('best').textContent=best;
// 나오는 순서 규칙: 첫 공은 늘 가장 작은 단계, 다음 공은 바로 전 공보다 최대 한 단계만 클 수 있다 (1→3 같은 건너뛰기 없음)
let lastSpawn=-1,seenMax=0;
function rollTier(){const W=(THEME_RULES[themeId]||{}).w||DIFF.weights;const cap=Math.min(W.length-1,Math.max(DIFF.minCap,maxTier),lastSpawn+1);const w=W.slice(0,cap+1);let s=w.reduce((a,b)=>a+b),x=Math.random()*s;let r=w.length-1;for(let i=0;i<w.length;i++){if((x-=w[i])<0){r=i;break}}lastSpawn=r;return r}
let aimX=W/2;
function newHold(){hold={t:next};seenMax=Math.max(seenMax,hold.t);markSeen(hold.t);next=rollTier();drawNext()}
function reset(){bestAtStart=best;seen=Object.create(null);for(const b of balls)Composite.remove(world,b);balls=[];queued=null;dropLock=0;score=0;over=false;dangerT=0;maxTier=0;fx=[];pairs=[];$('score').textContent=0;lastSpawn=-1;seenMax=0;next=rollTier();newHold();$('ov').classList.remove('on');{const e=$('egg');if(e)e.classList.remove('on')}}
function addScore(p){score+=p;const s=$('score');s.textContent=score;s.classList.remove('bump');void s.offsetWidth;s.classList.add('bump');checkClear()}
/* ---------- 테마 진행 (잠금·깨기) ---------- */
// 저장: 'merge-unlocked' 열린 테마 목록, 'merge-cleared' 깬 테마 목록 (JSON 배열)
const loadList=(k,def)=>{try{const v=JSON.parse(localStorage.getItem(k));if(Array.isArray(v))return v.filter(x=>PROGRESS.order.includes(x))}catch(e){}return def};
let unlocked=loadList('merge-unlocked',[PROGRESS.order[0]]),cleared=loadList('merge-cleared',[]);
if(!unlocked.includes(PROGRESS.order[0]))unlocked.unshift(PROGRESS.order[0]);
function saveProgress(){try{localStorage.setItem('merge-unlocked',JSON.stringify(unlocked));localStorage.setItem('merge-cleared',JSON.stringify(cleared))}catch(e){}}
function isUnlocked(id){return unlocked.includes(id)}
function unlockedList(){return unlocked.slice()}
function nextOf(id){const i=PROGRESS.order.indexOf(id);return i>=0&&i<PROGRESS.order.length-1?PROGRESS.order[i+1]:null}
function nextLocked(){return PROGRESS.order.find(id=>!unlocked.includes(id))||null}
// 잠긴 테마의 열리는 조건 문구 (바로 앞 테마 기준)
function unlockHint(id){const i=PROGRESS.order.indexOf(id);if(i<=0)return'';const p=PROGRESS.order[i-1],P=THEMES[p];return`${P.label} 테마에서 ${P.tiers[PROGRESS.goalTier][0]} 만들기 또는 ${PROGRESS.target[p].toLocaleString()}점`}
function checkClear(){if(over||cleared.includes(themeId))return;if(maxTier<PROGRESS.goalTier&&score<(PROGRESS.target[themeId]||Infinity))return;
 cleared.push(themeId);const nx=nextOf(themeId);if(nx&&!unlocked.includes(nx))unlocked.push(nx);saveProgress();
 showClear(themeId,nx);if($('sheet').classList.contains('on'))buildSheet();try{dispatchEvent(new CustomEvent('theme-cleared',{detail:{cleared:themeId,next:nx}}))}catch(e){}}
// 기본 축하 화면 (꾸미기는 UI 쪽). 게임은 멈추지 않고 이어서 할 수 있다
function showClear(id,nx){const el=$('clear');if(!el)return;$('clt').textContent=`${THEMES[id].label} 테마 깼다!`;
 $('cln').textContent=nx?`${THEMES[nx].label} 테마가 열렸어요`:'모든 테마를 깼어요!';$('clgo').hidden=!nx;$('clgo').dataset.t=nx||'';el.classList.add('on')}
/* ---------- 소리: Web Audio로 즉석 합성한 오리지널 BGM + 효과음 ---------- */
let ac=null,master=null,dsend=null,soundOn=true,nextT=0,beat=0;
try{soundOn=localStorage.getItem('merge-sound')!=='off'}catch(e){}
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(f,t0,dur,type,vol){v(f,t0,dur,type,vol)}
function v(f,t0,dur,type,vol,o={}){const os=ac.createOscillator(),g=ac.createGain();os.type=type;os.frequency.setValueAtTime(o.from?f*o.from:f,t0);if(o.from)os.frequency.exponentialRampToValueAtTime(f,t0+(o.slide||.05));if(o.det)os.detune.value=o.det;
 const at=o.att||.01;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+at);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);let n=os;
 if(o.cut){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.cut;fl.Q.value=o.q||1;n.connect(fl);n=fl}
 n.connect(g);g.connect(master);if(o.echo&&dsend)g.connect(dsend);os.start(t0);os.stop(t0+dur+.05)}
const STYLE={
 calm(m,i,bar,ch,t,sp){if(i%2)return;const j=i/2;
  if(j===0){for(const n of ch)v(hz(m.root-12+n),t,sp*16,'sine',.05,{att:.1});v(hz(m.root-24+ch[0]),t,sp*6,'triangle',.09)}
  if(j===4)v(hz(m.root-24+ch[0]+7),t,sp*6,'triangle',.07);
  const a=[0,1,2,1,0,2,1,2][j];if(j!==7||bar%2)v(hz(m.root+ch[a]+(j>3?12:0)),t,sp*3.2,m.wave,.06)},
 scifi(m,i,bar,ch,t,sp){const cut=500+2600*(.5+.5*Math.sin((beat/64)*Math.PI*2));
  if(i===0)for(const n of ch){v(hz(m.root-12+n),t,sp*16,'sawtooth',.018,{att:.4,cut:900,det:-8});v(hz(m.root-12+n),t,sp*16,'sawtooth',.018,{att:.4,cut:900,det:8})}
  if(i%2===0)v(hz(m.root-24+ch[0]),t,sp*1.6,'sawtooth',.06,{cut:420,q:4});
  v(hz(m.root+ch[[0,1,2,1][i%4]]+(i>=8?12:0)),t,sp*.9,'sawtooth',.022,{cut,q:6,echo:1});
  if(i===12&&bar%2)v(hz(m.root+24+ch[2]),t,sp*6,'sine',.03,{from:.5,slide:.3,echo:1})},
 cutespace(m,i,bar,ch,t,sp){const box=(f,vol)=>{v(f,t,sp*6,'sine',vol,{att:.03,echo:1,cut:1000})};
  if(i===0)for(const n of ch)v(hz(m.root-12+n),t,sp*16,'sine',.03,{att:.5});
  if(i%4===0)v(hz(m.root-24+ch[0]+(i===8?7:0)),t,sp*3,'sine',.07,{att:.02});
  const mel=[0,null,2,null,1,null,2,3,null,2,null,1,0,null,null,null],j=mel[i];
  if(j!==null)box(hz(m.root+(j===3?ch[0]+12:ch[j])),.06)},
 warm(m,i,bar,ch,t,sp){const ep=(f,d,vol)=>{v(f,t,d,'sine',vol,{att:.015});v(f*2,t,d*.35,'sine',vol*.25)};
  if(i===0||i===6||i===10)for(const n of ch)ep(hz(m.root+n),sp*(i===0?6:4),.035);
  if(i%4===0)v(hz(m.root-24+ch[0]+[0,7,12,7][i/4]),t,sp*3.5,'triangle',.08,{cut:700});
  if(i===2||i===14)ep(hz(m.root+12+ch[(bar+i)%ch.length]),sp*5,.045)},
 bouncy(m,i,bar,ch,t,sp){if(i%2===0)v(hz(m.root-24+ch[0]+(i%4?12:0)),t,sp*1.1,'triangle',.09,{cut:700,att:.008});
  if(i===0||i===8)v(55,t,.18,'sine',.22,{from:3,slide:.08});
  if(i===4||i===12)noise(t,.08,.05,'bandpass',900,600);
  const mel={0:0,3:1,6:2,10:1,12:2,14:0};if(i in mel)v(hz(m.root+ch[mel[i]]),t,sp*1.6,'triangle',.07,{from:.85,slide:.05,cut:1200,att:.01})},
 fresh(m,i,bar,ch,t,sp){const mar=(f,vol)=>{v(f,t,sp*2.4,'sine',vol,{att:.012});v(f*2,t,sp*.8,'triangle',vol*.15,{att:.01,cut:1500})};
  const pent=[0,2,4,7,9];const pat=[0,2,1,3,2,4,3,2,4,3,1,2,0,1,2,4];if(i%2===0||i===7||i===15)mar(hz(m.root+12+pent[pat[(i+bar*3)%16]]+ (ch[0]>6?-1:0)*0),.06);
  if(i%4===0)mar(hz(m.root-12+ch[0]),.09);if(i%4===2)mar(hz(m.root-12+ch[1]),.05);
  if(i%2===0)noise(t,.05,i%4?.015:.025,'bandpass',2500,1800)}};
function schedule(){if(!ac)return;const m=MUS[themeId]||MUS.sea,sp=60/m.bpm/4;
 if(nextT<ac.currentTime-.02){const k=Math.ceil((ac.currentTime-nextT)/sp);beat+=k;nextT+=k*sp} // 밀린 음은 건너뜀
 while(nextT<ac.currentTime+.2){const bar=Math.floor(beat/16)%4,ch=m.prog[bar],i=beat%16;
  try{STYLE[m.style](m,i,bar,ch,nextT,sp)}catch(e){}
  nextT+=sp;beat++}}
function buildGraph(c){ac=c;master=c.createGain();master.gain.value=.55;
 const lim=c.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.15;master.connect(lim).connect(c.destination);
 const dl=c.createDelay(1);dl.delayTime.value=.33;const fb=c.createGain();fb.gain.value=.35;dsend=c.createGain();dsend.gain.value=.5;dsend.connect(dl);dl.connect(fb).connect(dl);dl.connect(master)}
async function renderOffline(theme,secs){const sr=44100,c=new OfflineAudioContext(1,sr*secs,sr),keep=[ac,master,dsend,themeId];buildGraph(c);themeId=theme;noiseBuf=null;
 const m=MUS[theme],sp=60/m.bpm/4;let b=0;for(let t=.05;t<secs-1;t+=sp,b++){beat=b;STYLE[m.style](m,b%16,Math.floor(b/16)%4,m.prog[Math.floor(b/16)%4],t,sp)}
 for(let t=.3;t<secs-1.5;t+=.45){SFX[theme].drop(t,Math.pow(2,-(b%5)/14));SFX[theme].merge(t+.2,Math.pow(2,-((t*7|0)%11)/14))}
 const buf=await c.startRendering();[ac,master,dsend,themeId]=keep;noiseBuf=null;const d=buf.getChannelData(0);let pk=0,clip=0,ss=0;for(const x of d){const a=Math.abs(x);if(a>pk)pk=a;if(a>=.99)clip++;ss+=x*x}
 return{theme,peak_dBFS:+(20*Math.log10(pk)).toFixed(1),rms_dBFS:+(10*Math.log10(ss/d.length)).toFixed(1),clipped:clip}}
function audioStart(){if(!soundOn)return;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();buildGraph(ac);setInterval(schedule,60)}
 if(ac.state!=='running')ac.resume();if(nextT<ac.currentTime)nextT=ac.currentTime+.05}catch(e){}}
let noiseBuf=null;
function noise(t0,dur,vol,type,f0,f1){if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+dur);f.Q.value=2;
 g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f).connect(g).connect(master);s.start(t0);s.stop(t0+dur+.05)}
function sweep(f0,f1,t0,dur,type,vol){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(master);o.start(t0);o.stop(t0+dur+.05)}
// 테마별 효과음. t=단계(클수록 낮은 음), 모두 즉석 합성
const SFX={
 sea:{drop:(t,k)=>sweep(700*k,220*k,t,.16,'sine',.16),
  merge:(t,k)=>{sweep(260*k,900*k,t,.12,'sine',.16);sweep(400*k,1300*k,t+.07,.1,'sine',.1)}},
 star:{drop:(t,k)=>v(392*k,t,.22,'sine',.12,{from:.7,slide:.08,att:.015}),
  merge:(t,k)=>{[0,4,7].forEach((n,i)=>v(392*k*Math.pow(2,n/12),t+i*.08,.45,'sine',.08,{att:.02,cut:1000}))}},
 bread:{drop:(t,k)=>{noise(t,.12,.25,'lowpass',500,120);tone(110*k,t,.15,'sine',.18)},
  merge:(t,k)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(180*k,t);o.frequency.linearRampToValueAtTime(420*k,t+.12);o.frequency.linearRampToValueAtTime(320*k,t+.25);g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g).connect(master);o.start(t);o.stop(t+.35);noise(t,.2,.08,'bandpass',2000,600)}},
 fruit:{drop:(t,k)=>v(330*k,t,.14,'sine',.13,{from:1.3,slide:.05,att:.008}),
  merge:(t,k)=>{v(392*k,t,.22,'sine',.12,{att:.01});v(523*k,t+.09,.3,'sine',.11,{att:.01});noise(t,.06,.04,'bandpass',1600,900)}},
 cloud:{drop:(t,k)=>sweep(1500*k,450*k,t,.09,'sine',.13),
  merge:(t,k)=>{noise(t,.5,.12,'bandpass',300,2400);tone(1320*k,t+.25,.5,'sine',.05)}},
 ball:{drop:(t,k)=>{sweep(320*k,140*k,t,.12,'sine',.16);sweep(260*k,130*k,t+.13,.08,'sine',.08)},
  merge:(t,k)=>{v(392*k,t,.12,'sine',.12,{from:.8,slide:.05,att:.008});v(523*k,t+.1,.25,'sine',.11,{from:.8,slide:.05,att:.008})}}};
function sfxMerge(t){if(!ac||!soundOn||ac.state!=='running')return;(SFX[themeId]||SFX.sea).merge(ac.currentTime,Math.pow(2,-t/14))}
function sfxDrop(t){if(!ac||!soundOn||ac.state!=='running')return;(SFX[themeId]||SFX.sea).drop(ac.currentTime,Math.pow(2,-(t||0)/14))}
function setSound(on){soundOn=on;try{localStorage.setItem('merge-sound',on?'on':'off')}catch(e){}$('snd').setAttribute('aria-label',on?'소리 켜짐':'소리 꺼짐');$('snd').setAttribute('aria-pressed',on);
 if(on)audioStart();else if(ac)ac.suspend()}
function drop(){if(over||paused)return;if(!hold||dropLock>0){if(dropLock>0&&dropLock<=QUEUE_MS)queued=aimX;return}queued=null;const hw=SHAPES[themeId][hold.t].hw*T[hold.t].r;const x=Math.max(hw+2,Math.min(W-hw-2,aimX));makeBall(hold.t,x,DROP_Y);sfxDrop(hold.t);hold=null;dropLock=250;
 if(!started){started=true;$('hint').style.opacity=0}}
function drawConf(p){const r=p.r*(.5+p.l*.5);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot||0);ctx.fillStyle=p.c;ctx.strokeStyle=p.c;ctx.beginPath();
 if(p.sh==='star'){for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.closePath();ctx.fill()}
 else if(p.sh==='heart'){ctx.moveTo(0,r*.8);ctx.bezierCurveTo(-r*1.4,-r*.1,-r*.6,-r*1.1,0,-r*.4);ctx.bezierCurveTo(r*.6,-r*1.1,r*1.4,-r*.1,0,r*.8);ctx.fill()}
 else if(p.sh==='drop'){ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.9,r*.2,0,r);ctx.quadraticCurveTo(-r*.9,r*.2,0,-r);ctx.fill()}
 else if(p.sh==='bub'){ctx.lineWidth=2;ctx.arc(0,0,r,0,7);ctx.stroke()}
 else{ctx.arc(0,0,r,0,7);ctx.fill()}
 ctx.restore()}
function burst(x,y,t){const c=T[t].c;for(let i=0;i<14;i++){const a=Math.random()*7,s=1+Math.random()*3;fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,l:1,r:2+Math.random()*4,c})}fx.push({x,y,ring:T[t].r,l:1,c:'#fff'})}
function popText(x,y,p){fx.push({x,y:y-10,txt:'+'+p,l:1})}
/* ---------- 히든 미션: 마지막(11번째) 단계 두 개를 합치면 테마마다 작은 축하 ---------- */
// 저장: 'merge-egg' {테마: 1}. 한 번 찾으면 테마 카드에 ★ 배지. 점수·테마 깨기와는 따로 (점수는 원래대로 +200)
let eggs={};try{const o=JSON.parse(localStorage.getItem('merge-egg'));if(o&&typeof o==='object')for(const k of PROGRESS.order)if(o[k]===1)eggs[k]=1}catch(e){}
const EGG={
 ball:{name:'통통 대폭발',col:['#ff6b8a','#ffd166','#7fc8ff','#9be3c9'],sh:'dot'},
 sea:{name:'고래의 노래',col:['#d6f5ff','#9fd2ff','#b4fbe9','#ffffff'],sh:'bub',g:-.07},
 bread:{name:'갓 구운 빵 파티',col:['#f4c27a','#e8a35a','#fff3d6','#c8743f'],sh:'dot'},
 cloud:{name:'무지개 소나기',col:['#ff8a8a','#ffc56b','#fff08a','#8fe0a0','#8ac4ff','#c9a0ff'],sh:'drop',g:.16},
 fruit:{name:'과일 파티',col:['#ff6b8a','#ffa94d','#a3d977','#c084fc'],sh:'heart'},
 star:{name:'작은 초신성',col:['#ffe38a','#bfe3ff','#ffd0f0','#ffffff'],sh:'star',g:.02}};
function hiddenMission(x,y){const E=EGG[themeId];if(!E)return;const first=!eggs[themeId];
 if(first){eggs[themeId]=1;try{localStorage.setItem('merge-egg',JSON.stringify(eggs))}catch(e){}if($('sheet').classList.contains('on'))buildSheet()}
 for(let i=0;i<46;i++){const a=Math.random()*Math.PI*2,sp=2+Math.random()*5.5;fx.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-3,g:E.g===undefined?.12:E.g,l:1,d:.011+Math.random()*.008,r:6+Math.random()*7,c:E.col[i%E.col.length],sh:E.sh,rot:Math.random()*6,vr:(Math.random()-.5)*.3})}
 fx.push({x,y,ring:T[T.length-1].r,l:1,c:'#fff'},{flash:1,x:0,y:0,vx:0,vy:0,l:1,d:.05});
 sfxEgg();showEgg(E,first);
 try{dispatchEvent(new CustomEvent('hidden-mission',{detail:{theme:themeId,first}}))}catch(e){}}
let eggTimer=0;
function showEgg(E,first){const el=$('egg');if(!el)return;$('eggn').textContent=E.name;$('eggl').textContent=`${T[T.length-1].n} 둘이 만났어요`+(first?' · 처음 발견! 테마 카드에 ★ 배지':'');
 el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(eggTimer);eggTimer=setTimeout(()=>el.classList.remove('on'),3500)}
// 짧은 팡파르 (테마마다 다른 소리, 모두 낮고 둥글게)
function sfxEgg(){if(!ac||!soundOn||ac.state!=='running')return;const t=ac.currentTime;
 const arp=(ns,st,d,ty,vol,o)=>ns.forEach((n,i)=>v(hz(n),t+i*st,d,ty,vol,o)),chord=(b,at,vol)=>[0,4,7].forEach(n=>v(hz(b+n),t+at,.8,'sine',vol,{att:.03}));
 ({ball:()=>{arp([55,59,62,67,71],.09,.2,'sine',.13,{from:.8,slide:.04,att:.008});chord(43,.5,.07)},
  sea:()=>{for(let i=0;i<4;i++)sweep(300+i*40,900+i*60,t+i*.11,.12,'sine',.12);chord(50,.5,.07)},
  bread:()=>{noise(t,.12,.25,'lowpass',500,120);arp([52,56,59,64],.12,.4,'sine',.12,{att:.01});chord(40,.5,.08)},
  cloud:()=>{noise(t,.6,.1,'bandpass',300,2400);arp([62,66,69,74],.13,.5,'sine',.06,{att:.02});chord(50,.55,.05)},
  fruit:()=>{arp([55,57,62,64,67],.08,.18,'sine',.12,{att:.005});noise(t,.08,.05,'bandpass',1600,900);chord(43,.45,.07)},
  star:()=>{arp([55,59,62,67,71,74],.11,.5,'sine',.08,{att:.02,cut:1000});chord(43,.7,.06)}})[themeId]?.()}
function processMerges(){const dead=new Set();for(const[a,b]of pairs){if(dead.has(a)||dead.has(b)||!balls.includes(a)||!balls.includes(b))continue;
 dead.add(a);dead.add(b);const t=a.tier,x=(a.position.x+b.position.x)/2,y=(a.position.y+b.position.y)/2;
 Composite.remove(world,a);Composite.remove(world,b);
 if(t===T.length-1){addScore(200);burst(x,y,t);popText(x,y,200);hiddenMission(x,y);continue}
 const nb=makeBall(t+1,x,y);Body.setVelocity(nb,{x:(a.velocity.x+b.velocity.x)/2,y:(a.velocity.y+b.velocity.y)/2});nb.pop=1;
 nb.merged=1;maxTier=Math.max(maxTier,t+1);sfxMerge(t+1);addScore(PTS[t+1]);burst(x,y,t+1);popText(x,y,PTS[t+1])}
 if(dead.size)balls=balls.filter(b=>!dead.has(b));pairs=[]}
function saveBest(){if(score>best){best=score;try{localStorage.setItem('sinkrise-best',best)}catch(e){}}}
function endGame(){over=true;saveBest();$('best').textContent=best;$('fs').textContent=score;$('fb').textContent=score>bestAtStart&&score>0?'새 최고 기록!':'최고 '+best;/* 이번 판 시작 때 기록을 넘었을 때만 (동점은 아님) */$('ov').classList.add('on');$('again').focus()}
const STEP=1000/60;
// 만유인력(별 테마): 모든 쌍이 m1·m2/d² 로 서로 당김. 가까울 때 너무 세지지 않게 d² 에 (80px)² 를 더함
function attract(G){for(let i=0;i<balls.length;i++){const a=balls[i];for(let j=i+1;j<balls.length;j++){const b=balls[j],dx=b.position.x-a.position.x,dy=b.position.y-a.position.y,d2=dx*dx+dy*dy+6400,d=Math.sqrt(d2),f=G*a.mass*b.mass/d2,fx=f*dx/d,fy=f*dy/d;
 a.force.x+=fx;a.force.y+=fy;b.force.x-=fx;b.force.y-=fy}}}
function step(){if(!over&&!paused){ // paused: 테마 창이 열린 동안 물리·투하·위험 타이머 정지
 simT+=STEP;const R=THEME_RULES[themeId]||{};if(R.G)attract(R.G);Engine.update(engine,STEP);processMerges();
 if(dropLock>0&&(dropLock-=STEP)<=0&&!hold){newHold();if(queued!==null){const a=aimX;aimX=queued;drop();aimX=a}}
 let danger=false;for(const b of balls){if(simT-b.born>1500&&b.bounds.max.y<DANGER){danger=true;break}}
 dangerT=danger?dangerT+STEP:Math.max(0,dangerT-STEP*2);if(dangerT>((THEME_RULES[themeId]||{}).danger||DIFF.dangerMs))endGame()}
 for(const b of balls)if(b.pop>0)b.pop=Math.max(0,b.pop-.06);
 for(const p of fx){p.l-=p.d||.025;if(p.txt){p.y-=.8}else if(!p.ring&&!p.flash){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g===undefined?-.03:p.g;if(p.vr)p.rot+=p.vr}}fx=fx.filter(p=>p.l>0)}

/* ---------- 렌더 ---------- */
const sparks=Array.from({length:70},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+.8}));
const amb=Array.from({length:24},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*3,s:.3+Math.random()*.6}));
const lin=(y0,y1,cs)=>{const g=ctx.createLinearGradient(0,y0,0,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
const glow=(x,y,r,c)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)};
const rr=(x,y,w,h,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()};
// 테마별 배경. 물/수면 없이 상자 전체가 하나의 장면
const SCENES={
 sea(now){ctx.fillStyle=lin(0,H,['#4cc9c0','#1a8a92','#0a4a58']);ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=.08;ctx.fillStyle='#fff';for(let i=0;i<4;i++){const x=60+i*110+Math.sin(now/2000+i)*20;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+40,0);ctx.lineTo(x-20,H);ctx.lineTo(x-80,H);ctx.closePath();ctx.fill()}ctx.restore();
  ctx.strokeStyle='rgba(20,90,60,.55)';ctx.lineWidth=7;ctx.lineCap='round';for(const x0 of[30,120,300,385]){ctx.beginPath();ctx.moveTo(x0,H);for(let y=H;y>H-130;y-=10)ctx.lineTo(x0+Math.sin(y/22+now/900+x0)*8,y);ctx.stroke()}
  ctx.fillStyle='#e9cf92';ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=20)ctx.lineTo(x,H-8-Math.sin(x/50)*4);ctx.lineTo(W,H);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;for(const a of amb){a.y-=a.s;if(a.y<0){a.y=H;a.x=Math.random()*W}ctx.beginPath();ctx.arc(a.x+Math.sin(a.y/20)*3,a.y,a.r,0,7);ctx.stroke()}},
 star(now){ctx.fillStyle=lin(0,H,['#05030f','#140c33','#24184f']);ctx.fillRect(0,0,W,H);
  glow(110,220,190,'rgba(180,90,255,.22)');glow(330,380,170,'rgba(255,110,180,.16)');glow(250,120,120,'rgba(90,160,255,.18)');
  ctx.fillStyle='#fff';for(const a of sparks){ctx.globalAlpha=.3+.7*Math.abs(Math.sin(now/900*a.s+a.x));ctx.fillRect(a.x,a.y,a.s,a.s)}ctx.globalAlpha=1;
  glow(W/2,H+260,330,'rgba(120,160,255,.35)');ctx.fillStyle='#2f2560';ctx.beginPath();ctx.ellipse(W/2,H+250,W*.9,270,0,0,7);ctx.fill();ctx.strokeStyle='rgba(160,190,255,.6)';ctx.lineWidth=2;ctx.stroke()},
 bread(now){ctx.fillStyle=lin(0,H,['#fff6e6','#f8e2c4']);ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(214,150,100,.12)';for(let x=0;x<W;x+=28)ctx.fillRect(x,0,14,H);
  rr(250,30,130,110,60,'#cfe9ff');ctx.strokeStyle='#a06a3e';ctx.lineWidth=6;ctx.beginPath();ctx.roundRect(250,30,130,110,[60,60,4,4]);ctx.stroke();ctx.beginPath();ctx.moveTo(315,30);ctx.lineTo(315,140);ctx.moveTo(250,92);ctx.lineTo(380,92);ctx.stroke();
  for(const[y,n]of[[230,5],[380,4]]){rr(0,y,W,10,3,'#a06a3e');rr(0,y+10,W,5,2,'rgba(80,40,20,.25)');for(let i=0;i<n;i++){const x=30+i*(W-60)/(n-1);ctx.fillStyle='rgba(190,120,60,.35)';ctx.beginPath();ctx.ellipse(x,y-14,30,16,0,Math.PI,0);ctx.fill();ctx.fillRect(x-30,y-14,60,14)}}
  ctx.fillStyle='rgba(255,255,255,.7)';for(const a of amb){a.y+=a.s*.4;if(a.y>H){a.y=0;a.x=Math.random()*W}P(ctx,a.x+Math.sin(a.y/30)*6,a.y,a.r*.7,'rgba(255,255,255,.65)')}
  ctx.fillStyle=lin(H-16,H,['#a8713f','#6e4220']);ctx.fillRect(0,H-16,W,16)},
 cloud(now){ctx.fillStyle=lin(0,H,['#ffc99a','#ffd9c0','#a9d6ff','#5ea6ee']);ctx.fillRect(0,0,W,H);
  glow(330,90,110,'rgba(255,240,170,.8)');P(ctx,330,90,34,'#fff3b8');
  for(const[x,y,s,v]of[[80,140,1,.12],[260,260,1.3,.08],[120,380,.9,.1]]){const dx=((x+now*v/10)%(W+160))-80;ctx.fillStyle='rgba(255,255,255,.55)';for(const[a,b,r]of[[0,0,26],[24,-10,30],[52,0,24],[26,8,26]])P(ctx,dx+a*s,y+b*s,r*s,'rgba(255,255,255,.5)')}
  ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.2;for(const a of amb){a.y+=a.s*2.2;if(a.y>H){a.y=0;a.x=Math.random()*W}ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.x-2,a.y+8);ctx.stroke()}
  ctx.fillStyle='#7cc46a';ctx.beginPath();ctx.ellipse(90,H+30,180,70,0,0,7);ctx.fill();ctx.fillStyle='#4f9e4a';ctx.beginPath();ctx.ellipse(330,H+40,200,75,0,0,7);ctx.fill()},
 ball(now){ctx.fillStyle=lin(0,H,['#8fd3ff','#c9ecff','#fff4d6']);ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(320,330);ctx.rotate(now/9000);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,110,0,7);ctx.stroke();for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*110,Math.sin(a)*110);ctx.stroke();P(ctx,Math.cos(a)*110,Math.sin(a)*110,9,['#ff8fab','#ffd166','#8ecae6','#b5e48c'][i%4])}ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(320,330);ctx.lineTo(270,H);ctx.moveTo(320,330);ctx.lineTo(370,H);ctx.stroke();
  for(const[y0,amp]of[[34,22],[120,18]]){ctx.strokeStyle='rgba(120,90,60,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,y0);ctx.quadraticCurveTo(W/2,y0+amp*2,W,y0);ctx.stroke();for(let i=1;i<10;i++){const x=i*W/10,y=y0+amp*2*2*(i/10)*(1-i/10)*1;ctx.fillStyle=['#ff6b6b','#ffd23f','#4dabf7','#69db7c'][i%4];ctx.beginPath();ctx.moveTo(x-9,y);ctx.lineTo(x+9,y);ctx.lineTo(x,y+18);ctx.fill()}}
  ctx.fillStyle='#7bc96f';ctx.fillRect(0,H-14,W,14);ctx.fillStyle='rgba(255,255,255,.5)';for(let x=0;x<W;x+=40)ctx.fillRect(x,H-14,20,3)},
 fruit(now){ctx.fillStyle=lin(0,H,['#fff4c9','#e6f5c0','#c4e79a']);ctx.fillRect(0,0,W,H);
  for(const[x,y,s]of[[60,300,1],[210,250,1.2],[360,310,.95]]){rr(x-8*s,y,16*s,H-y,4,'rgba(120,80,40,.22)');ctx.fillStyle='rgba(80,150,60,.22)';for(const[a,b,r]of[[0,-20,55],[-40,10,40],[40,10,42],[0,25,40]]){ctx.beginPath();ctx.arc(x+a*s,y+b*s,r*s,0,7);ctx.fill()}for(const[a,b]of[[-20,0],[25,-25],[10,30]])P(ctx,x+a*s,y+b*s,6*s,'rgba(240,90,60,.35)')}
  ctx.fillStyle='rgba(255,255,255,.75)';for(const a of amb){a.y+=a.s*.5;a.x+=Math.sin(now/700+a.r)*.4;if(a.y>H){a.y=0;a.x=Math.random()*W}ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.y/40);ctx.fillStyle='rgba(255,200,215,.7)';ctx.beginPath();ctx.ellipse(0,0,a.r*1.3,a.r*.7,0,0,7);ctx.fill();ctx.restore()}
  ctx.fillStyle='#6aa83f';ctx.fillRect(0,H-14,W,14);ctx.strokeStyle='#4f8a2e';ctx.lineWidth=2;for(let x=4;x<W;x+=9){ctx.beginPath();ctx.moveTo(x,H-12);ctx.lineTo(x+3,H-22-(x*7)%8);ctx.stroke()}}};
let VIG=null;
function draw(now){ctx.setTransform(scale*dpr,0,0,scale*dpr,0,0);
 if(themeId+seenTier()+'/'+maxTier!==chainKey)drawChain();
 SCENES[themeId](now);
 ctx.fillStyle=VIG||(VIG=(()=>{const v=ctx.createRadialGradient(W/2,H*.45,H*.3,W/2,H*.5,H*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.22)');return v})());ctx.fillRect(0,0,W,H);
 // 위험선
 const warn=dangerT>0;
 // 투하 영역을 살짝 밝게 구분
 ctx.fillStyle='rgba(255,255,255,.10)';ctx.fillRect(0,0,W,DANGER);
 ctx.lineCap='round';ctx.setLineDash([1,10]);ctx.strokeStyle=warn&&Math.floor(now/180)%2?'#ff3b30':'rgba(255,80,80,.65)';ctx.lineWidth=warn?5:3.5;ctx.beginPath();ctx.moveTo(6,DANGER);ctx.lineTo(W-6,DANGER);ctx.stroke();ctx.setLineDash([]);
 if(warn){const k=Math.min(1,dangerT/2200);const v=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.75);v.addColorStop(0,'rgba(255,0,0,0)');v.addColorStop(1,`rgba(255,40,40,${.15+.35*k*(.6+.4*Math.sin(now/120))})`);ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
 // 조준
 if(hold&&!over){const S=SHAPES[themeId][hold.t],r=T[hold.t].r,hw=S.hw*r,x=Math.max(hw+2,Math.min(W-hw-2,aimX));ctx.strokeStyle=(themeId==='bread'||themeId==='fruit')?'rgba(90,50,20,.45)':'rgba(255,255,255,.55)';ctx.setLineDash([3,7]);ctx.beginPath();ctx.moveTo(x,DROP_Y+S.hb*r);ctx.lineTo(x,H);ctx.stroke();ctx.setLineDash([]);ctx.save();ctx.translate(x,DROP_Y+Math.sin(now/260)*2);ball(ctx,hold.t,r);ctx.restore()}
 // 공
 for(const b of balls){const r=T[b.tier].r*(1+b.pop*.18);const ph=(now/1000+b.id*.73)%4.2;const mood=b.pop>0||simT-b.born<500&&b.born>0&&b.merged?'happy':ph<.13?'blink':(b.bounds.max.y<DANGER+30&&dangerT>0?'worry':'');
  // 살짝 눌리는 squash: 합쳐진 직후 통통
  const sq=1+b.pop*.08;ctx.save();{const o=org(b);ctx.translate(o.x,o.y)}ctx.scale(sq,2-sq);if(window.NO_SPRITE)ball(ctx,b.tier,r,1,b.angle,mood);else drawBallFast(b.tier,r,b.angle,mood);ctx.restore()}
 // 효과
 for(const p of fx){ctx.globalAlpha=Math.max(0,p.l);if(p.flash){ctx.fillStyle='#fff';ctx.globalAlpha=p.l*.5;ctx.fillRect(0,0,W,H)}else if(p.sh)drawConf(p);else if(p.txt){ctx.font='bold 22px Jua,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.35)';ctx.strokeText(p.txt,p.x,p.y);ctx.fillStyle='#fff';ctx.fillText(p.txt,p.x,p.y)}else if(p.ring){ctx.strokeStyle=p.c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,p.ring*(1.6-p.l*.6),0,7);ctx.stroke()}else{ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r*p.l,0,7);ctx.fill()}}ctx.globalAlpha=1}

/* ---------- 화면 맞춤, 입력 ---------- */
function fit(){const st=$('stage');const aw=st.clientWidth-4,ah=st.clientHeight-4;let w=Math.min(aw,460,ah*W/H);scale=w/W;dpr=window.devicePixelRatio||1;cv.style.width=w+'px';cv.style.height=w*H/W+'px';$('tank').style.width=w+'px';$('tank').style.height=w*H/W+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(w*H/W*dpr)}
const ro=new ResizeObserver(fit);ro.observe($('stage'));
const toX=e=>{const rc=cv.getBoundingClientRect();return(e.clientX-rc.left)/rc.width*W};
let down=false,pid=null; // 첫 손가락(pointerId)만 조준·투하. 두 번째 손가락은 무시
addEventListener('pointerdown',audioStart);addEventListener('keydown',audioStart);
$('snd').addEventListener('click',()=>setSound(!soundOn));
cv.addEventListener('pointerdown',e=>{if(down)return;down=true;pid=e.pointerId;aimX=toX(e);cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(down?e.pointerId===pid:e.pointerType==='mouse')aimX=toX(e)});
cv.addEventListener('pointerup',e=>{if(down&&e.pointerId===pid){aimX=toX(e);down=false;pid=null;drop()}});
cv.addEventListener('pointercancel',e=>{if(e.pointerId===pid){down=false;pid=null}});
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('button'))return;if(e.key==='ArrowLeft')aimX-=14;else if(e.key==='ArrowRight')aimX+=14;else if(e.key===' '||e.key==='ArrowDown'){e.preventDefault();drop()}aimX=Math.max(0,Math.min(W,aimX))});
$('again').addEventListener('click',reset);
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveBest();if(ac&&ac.state==='running')ac.suspend()}else if(soundOn&&ac)audioStart()});
addEventListener('pagehide',saveBest);

function mini(c,t,size,mood){const g=c.getContext('2d');const s=c.width;g.clearRect(0,0,s,s);g.save();g.translate(s/2,s/2);ball(g,t,size/Math.max(1,SHAPES[themeId][t].R),1,0,mood);g.restore()}
function drawNext(){mini($('nx'),next,38)}
// 진화 사슬: 아직 나오거나 만들어지지 않은 단계는 실루엣으로 숨긴다
// 이번 판에서 테마마다 나왔던 가장 큰 단계. 다른 테마에서 깬 단계는 보이지 않고, 새 판(다시 하기, 새로고침)이면 모두 처음부터
let seen=Object.create(null);try{localStorage.removeItem('merge-seen')}catch(e){} // 예전 버전이 남긴 저장값 정리
const seenTier=()=>seen[themeId]??-1;
function markSeen(t){if(seenTier()<t)seen[themeId]=t}
let chainKey='';
function drawChain(){const reach=seenTier();chainKey=themeId+reach+'/'+maxTier;
 if(!$('chain').children.length)$('chain').innerHTML=T.map(()=>`<canvas width="64" height="64"></canvas>`).join('');
 [...$('chain').children].forEach((c,i)=>{const sz=13+i*1.75;c.title=i<=reach?T[i].n:'???';c.classList.toggle('now',i===maxTier&&maxTier>0&&i<=reach);
  if(i<=reach)mini(c,i,sz);else{const g=c.getContext('2d');g.clearRect(0,0,64,64);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(32,32,sz,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;g.setLineDash([3,4]);g.stroke();g.setLineDash([]);g.fillStyle='rgba(255,255,255,.55)';g.font='bold 20px Jua,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',32,33)}})}
// 다른 테마 색으로 잠깐 바꿔 그리기 (테마 카드 미리보기용)
function withTheme(id,fn){const sid=themeId,sth=th,sc=T.map(d=>d.c);themeId=id;th=THEMES[id];T.forEach((d,i)=>d.c=th.tiers[i][1]);try{fn()}finally{themeId=sid;th=sth;T.forEach((d,i)=>d.c=sc[i])}}
function sheetCard(c,id){const g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);
 // 장면을 축소해서 배경으로
 g.save();g.beginPath();g.roundRect(0,0,w,h,20);g.clip();g.scale(w/W,w/W);g.translate(0,-(H-h*W/w)+10);
 withTheme(id,()=>{const real=ctx;ctxSwap(g);try{SCENES[id](performance.now())}finally{ctxSwap(real)}});g.restore();
 withTheme(id,()=>{for(const[t,x,y,s]of[[2,.2,.66,30],[5,.5,.55,44],[8,.82,.62,36]]){g.save();g.translate(x*w,y*h);ball(g,t,s,1,0,t===5?'happy':'');g.restore()}})}
function setTheme(id){if(!Object.prototype.hasOwnProperty.call(THEMES,id))id='sea';themeId=id;th=THEMES[id];T.forEach((d,i)=>{d.n=th.tiers[i][0];d.c=th.tiers[i][1]});reshapeAll();
 $('ttl').textContent=th.title;$('ovt').textContent=th.over;document.body.style.backgroundColor=th.bg.page;document.documentElement.style.setProperty('--bg',th.bg.page);document.documentElement.style.setProperty('--card',th.bg.card);
 $('menu').setAttribute('aria-label','테마 바꾸기, 지금 '+th.label);
 for(const b of $('themes').children)b.setAttribute('aria-pressed',b.dataset.t===id);drawChain();drawNext();mini($('ticon'),6,30,'happy');VIG=null;try{localStorage.setItem('merge-theme',id)}catch(e){}}
// 테마 카드는 깨는 점수가 낮은(쉬운) 순서대로
const THEME_ORDER=Object.keys(THEMES).sort((a,b)=>(PROGRESS.target[a]||0)-(PROGRESS.target[b]||0));
$('themes').innerHTML=THEME_ORDER.map(k=>[k,THEMES[k]]).map(([k,v])=>`<button class="tcard" type="button" data-t="${k}" aria-pressed="false"><canvas width="240" height="138"></canvas>${v.label}<small>${v.title}</small></button>`).join('');
function buildSheet(){for(const b of $('themes').children){sheetCard(b.querySelector('canvas'),b.dataset.t);
 // 잠긴 테마: 흐리게 + 열리는 조건 (기본 표시, 꾸미기는 UI 쪽)
 {const eg=!!eggs[b.dataset.t];let e=b.querySelector('.eggb');if(eg&&!e){e=document.createElement('i');e.className='eggb';e.setAttribute('role','img');e.setAttribute('aria-label','히든 미션 성공');e.textContent='★';b.appendChild(e)}else if(!eg&&e)e.remove()}
 const lk=!isUnlocked(b.dataset.t);b.classList.toggle('locked',lk);b.setAttribute('aria-disabled',lk);let h=b.querySelector('.lockhint');
 if(lk){if(!h){h=document.createElement('em');h.className='lockhint';b.appendChild(h)}h.textContent='🔒 '+unlockHint(b.dataset.t)}else if(h)h.remove()}}
// 게임 도중 다시 시작: 실수로 눌리지 않게 한 번 더 눌러야 시작 (3초 안에)
let askT=0;
function restartAsk(on){clearTimeout(askT);$('restart').classList.toggle('ask',on);$('askTip').hidden=!on;$('restart').setAttribute('aria-label',on?'한 번 더 누르면 처음부터':'다시 시작');if(on)askT=setTimeout(()=>restartAsk(false),3000)}
$('restart').addEventListener('click',()=>{if(!$('restart').classList.contains('ask')){restartAsk(true);return}restartAsk(false);saveBest();$('best').textContent=best;reset()});
function openSheet(on){paused=on;$('sheet').classList.toggle('on',on);if(on){buildSheet();($('themes').querySelector('[aria-pressed=true]')||$('themes').firstChild).focus()}else if(lastKey)$('menu').focus();else document.activeElement?.blur?.()} // 손가락으로 닫으면 메뉴 버튼에 포커스 테두리를 남기지 않음
let lastKey=false;addEventListener('keydown',()=>lastKey=true,true);addEventListener('pointerdown',()=>lastKey=false,true);
$('menu').addEventListener('click',()=>openSheet(true));
$('sheet').addEventListener('click',e=>{const b=e.target.closest('.tcard');if(b){if(!isUnlocked(b.dataset.t))return; /* 잠긴 테마: 고르지 않음 (안내 표시는 UI 쪽) */setTheme(b.dataset.t);openSheet(false)}else if(e.target===$('sheet'))openSheet(false)});
addEventListener('keydown',e=>{if(!$('sheet').classList.contains('on'))return;
 if(e.key==='Escape'){openSheet(false);return}
 if(e.key==='Tab'){// 포커스를 창 안에 가둔다
  const f=[...$('sheet').querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;
  const i=f.indexOf(document.activeElement);e.preventDefault();f[(i<0?0:i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
let last=performance.now(),acc=0;
function frame(now){acc+=Math.min(now-last,100);last=now;while(acc>=STEP){step();acc-=STEP}draw(now);requestAnimationFrame(frame)}
let saved=PROGRESS.order[0];try{saved=localStorage.getItem('merge-theme')||saved}catch(e){}
if(!isUnlocked(saved))saved=PROGRESS.order[0]; // 저장된 테마가 잠겨 있으면 첫 테마로
fit();reset();setTheme(saved);buildSheet();setSound(soundOn);requestAnimationFrame(frame);
window.__game={T,DANGER,get eggs(){return{...eggs}},setTheme,isUnlocked,unlockedList,nextLocked,unlockHint,get cleared(){return cleared.slice()},renderOffline,drop,setAim:x=>aimX=x,get hold(){return hold},reset,get balls(){return balls},makeBall,get score(){return score},get maxTier(){return maxTier},get over(){return over},step,engine,addScore};
$('clgo')?.addEventListener('click',e=>{const t=e.currentTarget.dataset.t;$('clear').classList.remove('on');if(t){setTheme(t);reset()}});
$('clstay')?.addEventListener('click',()=>$('clear').classList.remove('on'));
}
