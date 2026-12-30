const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const speedEl=document.getElementById('speed'),livesEl=document.getElementById('lives');
const startScreen=document.getElementById('startScreen'),messageScreen=document.getElementById('messageScreen');
const levelTag=document.getElementById('levelTag'),levelTitle=document.getElementById('levelTitle');
let level=0,running=false,lives=3,speed=0,distance=0,roadOffset=0,playerX=0,boost=false,last=0,invincible=0,shake=0,countdown=0;
const keys={};
const stages=[
 {title:'Jaynagar Outskirts',tag:'STAGE 01 · BIHAR',sky:'#efb0a1',road:'#3c454e',side:'#d9a16a',goal:900,traffic:5},
 {title:'Madhubani Highway',tag:'STAGE 02 · BIHAR',sky:'#9db9d3',road:'#37445a',side:'#718c64',goal:1100,traffic:7},
 {title:'Mithouli Finish',tag:'STAGE 03 · MADHUBANI',sky:'#e0a0ae',road:'#343842',side:'#bc7181',goal:1300,traffic:9}
];
let traffic=[];
function resetStage(){distance=0;speed=0;playerX=0;traffic=[];const s=stages[level];for(let i=0;i<s.traffic;i++)traffic.push({lane:(i%3-1)+((Math.random()-.5)*.15),z:120+i*180/s.traffic+Math.random()*120,passed:false});levelTag.textContent=s.tag;levelTitle.textContent=s.title}
function updateHud(){speedEl.textContent=String(Math.round(speed)).padStart(3,'0')+' KM/H';livesEl.textContent='♥ '.repeat(lives).trim()}
function showMessage(eye,title,text,restart=false){running=false;document.getElementById('messageEyebrow').textContent=eye;document.getElementById('messageTitle').textContent=title;document.getElementById('messageText').textContent=text;document.getElementById('nextBtn').querySelector('span').textContent=restart?'TRY AGAIN':level===2?'PLAY AGAIN':'NEXT STAGE';messageScreen.classList.remove('hidden');messageScreen.dataset.restart=restart?'1':'0'}
function loseLife(){if(invincible>0)return;lives--;invincible=1.5;updateHud();if(lives<=0)showMessage('RACE OVER','Out of fuel','Rahul needs another try.',true)}
function project(z,lane){const horizon=190,depth=Math.max(.02,1-z/1100);const y=horizon+(540-horizon)*(1-depth);const half=70+(330*depth);return{x:480+lane*half,y,half,scale:.15+depth*1.05}}
function drawCar(x,y,scale,color,player=false){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='rgba(18,28,43,.18)';ctx.beginPath();ctx.ellipse(0,42,52,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#202938';ctx.fillRect(-48,18,18,28);ctx.fillRect(30,18,18,28);
const police=!player;
ctx.fillStyle=police?'#f5f4e9':color;ctx.beginPath();ctx.moveTo(-42,28);ctx.lineTo(-34,-18);ctx.lineTo(-22,-38);ctx.lineTo(22,-38);ctx.lineTo(34,-18);ctx.lineTo(42,28);ctx.closePath();ctx.fill();
if(police){ctx.fillStyle='#1d2b3a';ctx.fillRect(-42,-8,84,25);ctx.fillStyle='#f5f4e9';ctx.fillRect(-42,-8,84,8)}
ctx.fillStyle='#7da8b8';ctx.beginPath();ctx.moveTo(-24,-31);ctx.lineTo(24,-31);ctx.lineTo(28,-16);ctx.lineTo(-28,-16);ctx.closePath();ctx.fill();ctx.fillStyle=player?'#f56f62':'#fff4cb';ctx.fillRect(-38,-3,12,7);ctx.fillRect(26,-3,12,7);
if(police){const flash=Math.floor(performance.now()/220)%2;ctx.fillStyle=flash?'#e94b52':'#4e72dc';ctx.fillRect(-15,-43,15,7);ctx.fillStyle=flash?'#4e72dc':'#e94b52';ctx.fillRect(0,-43,15,7);ctx.fillStyle='#fff';ctx.font='800 11px DM Sans';ctx.fillText('POLICE',-30,-48)}
if(player){ctx.fillStyle='#fff';ctx.font='800 14px DM Sans';ctx.fillText('RAHUL',-28,-48)}ctx.restore()}
function update(dt){if(!running)return;if(invincible>0)invincible-=dt;const left=keys.ArrowLeft||keys.KeyA,right=keys.ArrowRight||keys.KeyD;const accelerating=keys.ArrowUp||keys.KeyW||boost||true;if(left)playerX-=dt*1.25;if(right)playerX+=dt*1.25;playerX=Math.max(-1,Math.min(1,playerX));
boost=keys.Space||keys.ShiftLeft;const target=boost?260:170+level*20;speed+=(target-speed)*dt*1.5;distance+=speed*dt*.035;roadOffset+=speed*dt*.016;
if(speed>220){shake=Math.sin(performance.now()/45)*1.5}else shake*=.8;
const s=stages[level];for(const t of traffic){t.z-=speed*dt*.62;if(t.z<20){t.z+=260+Math.random()*500;t.passed=false;t.lane=(Math.random()*2-1)*.78}if(t.z<90&&t.z>35&&Math.abs(t.lane-playerX)<.32&&invincible<=0){loseLife();t.z=500}if(t.z<40&&!t.passed){t.passed=true}}
if(distance>=s.goal){speed=0;if(level===2)showMessage('ROAD TRIP COMPLETE','Sakshi + Rahul','The finish line is love. Forever starts now.');else showMessage('STAGE CLEARED',level===0?'Trust the highway!':'The road is yours','Rahul is getting closer to Sakshi.')}
}
function drawRoad(){const s=stages[level];ctx.save();ctx.translate(shake,0);ctx.fillStyle=s.sky;ctx.fillRect(0,0,960,540);ctx.fillStyle='#f9d1a7';ctx.beginPath();ctx.arc(760,105,54,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(150,90,38,0,Math.PI*2);ctx.arc(190,90,48,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
// mountains
ctx.fillStyle='#7f9ba8';ctx.beginPath();ctx.moveTo(0,190);ctx.lineTo(170,80);ctx.lineTo(330,190);ctx.lineTo(520,55);ctx.lineTo(700,190);ctx.closePath();ctx.fill();ctx.fillStyle=s.side;ctx.beginPath();ctx.moveTo(0,190);ctx.lineTo(0,540);ctx.lineTo(960,540);ctx.lineTo(960,190);ctx.closePath();ctx.fill();
// perspective road
ctx.fillStyle=s.road;ctx.beginPath();ctx.moveTo(420,190);ctx.lineTo(540,190);ctx.lineTo(870,540);ctx.lineTo(90,540);ctx.closePath();ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=5;
for(let i=-1;i<=1;i+=2){ctx.beginPath();ctx.moveTo(480+i*120,190);ctx.lineTo(480+i*390,540);ctx.stroke()}
ctx.strokeStyle='#f4d9a4';ctx.lineWidth=3;ctx.setLineDash([30,38]);ctx.lineDashOffset=-roadOffset*90;ctx.beginPath();ctx.moveTo(480,190);ctx.lineTo(480,540);ctx.stroke();ctx.setLineDash([]);
// roadside barriers
ctx.fillStyle='#f7eee1';for(let i=0;i<12;i++){const z=((i*95-roadOffset*75)%900+900)%900;const p=project(z,0);const side=i%2?'left':'right';ctx.fillRect(side==='left'?p.x-p.half-32:p.x+p.half+5,p.y-8,22,12)}
// traffic sorted far to near
traffic.sort((a,b)=>b.z-a.z);for(const t of traffic){if(t.z>15&&t.z<1000){const p=project(t.z,t.lane);drawCar(p.x,p.y,p.scale,t.color)}}
// finish arch near destination
const progress=Math.min(distance/stages[level].goal,1);if(progress>.78){const z=(1-progress)*900+50,p=project(z,0);ctx.fillStyle='#fff8eb';ctx.fillRect(p.x-p.half*.8,p.y-150*p.scale,12*p.scale,150*p.scale);ctx.fillRect(p.x+p.half*.8,p.y-150*p.scale,12*p.scale,150*p.scale);ctx.fillRect(p.x-p.half*.8,p.y-150*p.scale,p.half*1.6,24*p.scale);ctx.fillStyle='#f56f62';ctx.font='800 '+18*p.scale+'px DM Sans';ctx.fillText('SAKSHI',p.x-36*p.scale,p.y-132*p.scale)}
// player
const yp=470,xp=480+playerX*330;drawCar(xp,yp,1.05,'#e8e6df',true);
// progress
ctx.fillStyle='#17243a99';ctx.fillRect(26,510,908,8);ctx.fillStyle='#f56f62';ctx.fillRect(26,510,908*progress,8);
if(boost&&running){ctx.save();ctx.globalAlpha=.22;ctx.strokeStyle='#cceeff';ctx.lineWidth=2;for(let i=0;i<24;i++){const x=(i*137+roadOffset*900)%960;ctx.beginPath();ctx.moveTo(x,300+(i%5)*38);ctx.lineTo(x+(x<480?-90:90),520);ctx.stroke()}ctx.restore()}
ctx.restore();
}
function loop(t){const dt=Math.min((t-last)/1000,.032);last=t;update(dt);drawRoad();requestAnimationFrame(loop)}
function setKey(code,on){keys[code]=on}
addEventListener('keydown',e=>{setKey(e.code,true);if(e.code==='Space')e.preventDefault()});addEventListener('keyup',e=>setKey(e.code,false));
for(const [id,key] of [['leftBtn','ArrowLeft'],['rightBtn','ArrowRight']]){const el=document.getElementById(id);el.addEventListener('pointerdown',()=>setKey(key,true));el.addEventListener('pointerup',()=>setKey(key,false));el.addEventListener('pointerleave',()=>setKey(key,false))}
document.getElementById('boostBtn').addEventListener('pointerdown',()=>boost=true);document.getElementById('boostBtn').addEventListener('pointerup',()=>boost=false);
document.getElementById('startBtn').onclick=()=>{startScreen.classList.add('hidden');running=true;resetStage();updateHud()};
document.getElementById('nextBtn').onclick=()=>{messageScreen.classList.add('hidden');if(messageScreen.dataset.restart==='1'||level===2){level=0;lives=3}else level++;resetStage();updateHud();running=true};
resetStage();updateHud();requestAnimationFrame(loop);
