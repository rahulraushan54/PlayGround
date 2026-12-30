const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const scoreEl=document.getElementById('score'),livesEl=document.getElementById('lives');
const startScreen=document.getElementById('startScreen'),messageScreen=document.getElementById('messageScreen');
const levelTag=document.getElementById('levelTag'),levelTitle=document.getElementById('levelTitle');
let level=0,score=0,lives=3,running=false,won=false,last=0;
const keys={};
const player={x:70,y:0,vx:0,vy:0,w:30,h:46,onGround:false,dir:1};
const levels=[
 {title:'Cross the Sunset Lake',tag:'STAGE 01',color:'#b8dce7',ground:430,platforms:[{x:0,y:430,w:220,h:110},{x:290,y:430,w:180,h:110},{x:535,y:430,w:425,h:110}],hazards:[{x:220,y:430,w:70,h:110},{x:470,y:430,w:65,h:110}],goal:{x:860,y:384},hearts:[{x:260,y:340},{x:510,y:340}]},
 {title:'Climb the Mountain of Trust',tag:'STAGE 02',color:'#bfcde2',ground:430,platforms:[{x:0,y:430,w:170,h:110},{x:220,y:350,w:150,h:24},{x:430,y:275,w:150,h:24},{x:650,y:205,w:310,h:24},{x:700,y:430,w:260,h:110}],hazards:[{x:170,y:430,w:530,h:110}],goal:{x:890,y:159},hearts:[{x:295,y:310},{x:505,y:235},{x:780,y:165}]},
 {title:'Reach for the Forever Promise',tag:'STAGE 03',color:'#e2b4ad',ground:430,platforms:[{x:0,y:430,w:960,h:110},{x:190,y:350,w:140,h:20},{x:390,y:290,w:140,h:20},{x:590,y:230,w:140,h:20}],hazards:[{x:310,y:410,w:20,h:20},{x:500,y:410,w:20,h:20},{x:700,y:410,w:20,h:20}],goal:{x:860,y:384},hearts:[{x:260,y:310},{x:460,y:250},{x:660,y:190}]}
];

function resetPlayer(){Object.assign(player,{x:60,y:380,vx:0,vy:0,onGround:false,dir:1})}
function setupLevel(){resetPlayer();const l=levels[level];levelTag.textContent=l.tag;levelTitle.textContent=l.title;l.collected=new Set();}
function rectsOverlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function loseLife(){lives--;updateHud();if(lives<=0){showMessage('GAME OVER','The journey awaits','Rahul needs another try.',true)}else resetPlayer()}
function updateHud(){scoreEl.textContent=String(score).padStart(3,'0');livesEl.textContent='♥ '.repeat(lives).trim()}
function showMessage(eye,title,text,restart=false){running=false;document.getElementById('messageEyebrow').textContent=eye;document.getElementById('messageTitle').textContent=title;document.getElementById('messageText').textContent=text;document.getElementById('nextBtn').querySelector('span').textContent=restart?'TRY AGAIN':level===2?'PLAY AGAIN':'NEXT STAGE';messageScreen.classList.remove('hidden');messageScreen.dataset.restart=restart?'1':'0'}

function update(dt){if(!running)return;const l=levels[level];let move=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);player.vx=move*260;if(move)player.dir=move;player.vy+=1500*dt;player.x+=player.vx*dt;player.y+=player.vy*dt;player.onGround=false;
for(const p of l.platforms){if(player.vy>=0&&rectsOverlap(player,p)&&player.y+player.h-p.y<24){player.y=p.y-player.h;player.vy=0;player.onGround=true}}
if(player.x<0)player.x=0;if(player.x+player.w>960)player.x=960-player.w;if(player.y>570)loseLife();
for(const h of l.hazards){if(rectsOverlap(player,h))loseLife()}
l.hearts.forEach((h,i)=>{if(!l.collected.has(i)&&Math.abs(player.x-h.x)<24&&Math.abs(player.y-h.y)<32){l.collected.add(i);score+=50;updateHud()}});
if(rectsOverlap(player,{x:l.goal.x,y:l.goal.y,w:40,h:46}))completeLevel();
}
function completeLevel(){score+=100;updateHud();running=false;if(level===2)showMessage('JOURNEY COMPLETE','Sakshi + Rahul','Every barrier was worth crossing. Forever starts here.');else showMessage('STAGE CLEARED',level===0?'Trust the leap!':'Love climbed higher','Rahul is one step closer to Sakshi.')}

function draw(){const l=levels[level];ctx.clearRect(0,0,960,540);ctx.fillStyle=l.color;ctx.fillRect(0,0,960,540);
// sky details
ctx.fillStyle='#f7c7a0';ctx.beginPath();ctx.arc(760,105,55,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#fff5e4';ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(190,92,38,0,Math.PI*2);ctx.arc(230,92,48,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
// distant mountains
ctx.fillStyle=level===1?'#8aa6b8':'#91b2bc';ctx.beginPath();ctx.moveTo(0,430);ctx.lineTo(150,255);ctx.lineTo(280,430);ctx.lineTo(450,210);ctx.lineTo(650,430);ctx.closePath();ctx.fill();
ctx.fillStyle='#6f96a5';ctx.beginPath();ctx.moveTo(0,430);ctx.lineTo(330,300);ctx.lineTo(520,430);ctx.lineTo(710,270);ctx.lineTo(960,430);ctx.closePath();ctx.fill();
// water / ground
for(const p of l.platforms){ctx.fillStyle=level===2?'#b8756d':'#d69d67';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle=level===2?'#f1d2a8':'#f2d49e';ctx.fillRect(p.x,p.y,p.w,8)}
// hazards
ctx.fillStyle='#5d6c75';for(const h of l.hazards){ctx.fillRect(h.x,h.y,h.w,h.h)}
// hearts
l.hearts.forEach((h,i)=>{if(!l.collected.has(i)){ctx.fillStyle='#ef6b62';ctx.save();ctx.translate(h.x,h.y);ctx.rotate(Math.PI/4);ctx.fillRect(-10,-10,20,20);ctx.restore();ctx.beginPath();ctx.arc(h.x-7,h.y-7,10,0,Math.PI*2);ctx.arc(h.x+7,h.y-7,10,0,Math.PI*2);ctx.fill()}});
// goal / Sakshi
const g=l.goal;ctx.fillStyle='#fff1e7';ctx.beginPath();ctx.arc(g.x+20,g.y,16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#18283b';ctx.beginPath();ctx.arc(g.x+20,g.y-2,13,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#f56f62';ctx.fillRect(g.x+5,g.y+14,30,32);ctx.fillStyle='#fff';ctx.font='700 11px DM Sans';ctx.fillText('SAKSHI',g.x-2,g.y-25);
// Rahul
ctx.save();ctx.translate(player.x+player.w/2,player.y);ctx.scale(player.dir,1);ctx.fillStyle='#26384d';ctx.fillRect(-12,18,24,28);ctx.fillStyle='#e6a27d';ctx.beginPath();ctx.arc(0,10,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#26384d';ctx.beginPath();ctx.arc(0,8,12,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#f7f1df';ctx.fillRect(-13,20,26,8);ctx.restore();ctx.fillStyle='#fff';ctx.font='700 10px DM Sans';ctx.fillText('RAHUL',player.x-2,player.y-12);
}
function loop(t){const dt=Math.min((t-last)/1000,.032);last=t;update(dt);draw();requestAnimationFrame(loop)}

function jump(){if(running&&player.onGround){player.vy=-650;player.onGround=false}}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){e.prevent?e.preventDefault():0;jump()}if(e.code==='KeyR')resetPlayer()});addEventListener('keyup',e=>keys[e.code]=false);
document.getElementById('jumpBtn').addEventListener('pointerdown',jump);
let touchMove=0;canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingRect?canvas.getBoundingClientRect():canvas.getBoundingClientRect();const x=e.clientX-r.left;if(e.pointerType==='touch')touchMove=x<r.width/2?-1:1});canvas.addEventListener('pointermove',e=>{if(touchMove)keys.ArrowRight=touchMove>0,keys.ArrowLeft=touchMove<0});canvas.addEventListener('pointerup',()=>{touchMove=0;keys.ArrowRight=false;keys.ArrowLeft=false});
document.getElementById('startBtn').onclick=()=>{startScreen.classList.add('hidden');running=true;setupLevel();updateHud();};
document.getElementById('nextBtn').onclick=()=>{messageScreen.classList.add('hidden');if(messageScreen.dataset.restart==='1'||level===2){level=0;lives=3;score=0}else level++;setupLevel();updateHud();running=true};
setupLevel();updateHud();requestAnimationFrame(loop);
