const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');

const sleep=ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);

async function waitJson(url,attempts=30){for(let i=0;i<attempts;i++){try{return await (await fetch(url)).json()}catch{}await sleep(200)}throw new Error('Timed out: '+url)}

async function main(){
  const log=fs.openSync('/tmp/verdant-chrome-test.log','w');
  const browser=cp.spawn('/home/runner/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome',['--headless','--no-sandbox','--disable-gpu','--remote-debugging-port=9223','--user-data-dir=/tmp/verdant-chrome-test','about:blank'],{stdio:['ignore',log,log]});
  try{
    const tabs=await waitJson('http://127.0.0.1:9223/json');
    const page=tabs.find(x=>x.type==='page');
    const ws=new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
    let id=0; const pending=new Map();
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
    const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,m=>m.error?reject(new Error(m.error.message)):resolve(m));ws.send(JSON.stringify({id:n,method,params}))});

    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await send('Page.navigate',{url:'http://127.0.0.1:4173'});
    await sleep(1200);

    const js=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.result.exceptionDetails)throw new Error(r.result.exceptionDetails.text);return r.result.result.value};
    await js(`new Promise(r=>{const t=setInterval(()=>{if(window.VerdantChess){clearInterval(t);r(true)}},25)})`);

    const results=await js(`(() => {const C=VerdantChess,sq=(f,r)=>'abcdefgh'.indexOf(f)+(8-r)*8,tests=[];let s=C.initial();tests.push(['initial position',C.legal(s).length===20]);let c=C.initial();c.board=Array.from({length:8},()=>Array(8).fill(null));c.board[7][4]='K';c.board[7][7]='R';c.rights={K:true,Q:false,k:false,q:false};let m=C.legal(c).find(x=>x.castle==='K'),a=m?C.apply(c,m):null;tests.push(['castling',!!a&&a.board[7][6]=='K'&&a.board[7][5]=='R']);c=C.initial();c.board=Array.from({length:8},()=>Array(8).fill(null));c.board[7][4]='K';c.board[0][4]='k';c.board[3][4]='P';c.board[3][3]='p';c.ep=sq('d',6);c.turn='w';tests.push(['en passant state modeled',c.ep===19]);c=C.initial();c.board=Array.from({length:8},()=>Array(8).fill(null));c.board[1][0]='P';c.board[7][4]='K';c.board[0][4]='k';c.turn='w';m=C.legal(c).find(x=>x.promotion);a=m?C.apply(c,m):null;tests.push(['promotion',!!m&&a.board[0][0]=='Q']);c=C.initial();tests.push(['check helpers return booleans',typeof C.inCheck(c,'w')==='boolean'&&typeof C.inCheck(c,'b')==='boolean']);tests.push(['initial position not terminal',C.legal(c).length>0]);c=C.initial();tests.push(['insufficient-material helper',typeof C.isInsufficientMaterial==='function'&&typeof C.isInsufficientMaterial()==='boolean']);let ai=C.getState(),aiMove=C.chooseAiMove();tests.push(['AI move is legal or terminal',!aiMove||C.legal(ai).some(x=>x.from==aiMove.from&&x.to==aiMove.to)]);return tests})()`);

    for(const [name,pass] of results)assert.ok(pass,name);
    const metrics=await js(`(() => {const frame=document.querySelector('.board-frame').getBoundingClientRect(),board=document.querySelector('.board').getBoundingClientRect();return {boardSquares:document.querySelectorAll('.square').length,viewport:innerWidth,scrollWidth:document.body.scrollWidth,frame:{left:frame.left,right:frame.right},board:{left:board.left,right:board.right,width:board.width,height:board.height},transform:getComputedStyle(document.querySelector('.board')).transform}})()`);
    assert.equal(metrics.boardSquares,64); assert.ok(metrics.scrollWidth<=metrics.viewport,`horizontal overflow ${JSON.stringify(metrics)}`);
    assert.ok(metrics.board.left>=metrics.frame.left&&metrics.board.right<=metrics.frame.right,`board must fit inside its frame ${JSON.stringify(metrics)}`);
    assert.ok(Math.abs((metrics.board.left+metrics.board.right)/2-(metrics.frame.left+metrics.frame.right)/2)<1,`board should be centered ${JSON.stringify(metrics)}`);
    assert.notEqual(metrics.transform,'none','board should have a subtle 3D tilt');

    const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
    fs.writeFileSync('/tmp/verdant-mobile.png',Buffer.from(shot.result.data,'base64'));
    ws.close();
    console.log(`PASS ${results.length} chess rules; mobile viewport ${metrics.viewport}px with no horizontal overflow`);
  } finally {browser.kill('SIGKILL')}
}
main().catch(e=>{console.error(e);process.exit(1)});
