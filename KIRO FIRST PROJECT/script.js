/* ═══════════════════════════════════════════════════════
   TIC TAC TOE  —  Realistic Edition
   ═══════════════════════════════════════════════════════ */

/* ── Defaults ──────────────────────────────────────────── */
const DP1 = 'https://api.dicebear.com/8.x/adventurer/svg?seed=warrior';
const DP2 = 'https://api.dicebear.com/8.x/adventurer/svg?seed=ocean';

/* ── State ─────────────────────────────────────────────── */
const S = {
  p1:'Player 1', p2:'Player 2',
  ph1:DP1, ph2:DP2,
  board:Array(9).fill(null),
  cur:'X',
  scores:{X:0,O:0},
  round:1, history:[], locked:false
};
const WINS=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

/* ── DOM ───────────────────────────────────────────────── */
const $  = id=>document.getElementById(id);
const el = {
  page1:$('page1'), page2:$('page2'), pageVS:$('pageVS'), pageGame:$('pageGame'),
  photo1:$('photo1'), photo2:$('photo2'),
  file1:$('file1'), file2:$('file2'),
  name1:$('name1'), name2:$('name2'),
  status1:$('status1'), status2:$('status2'),
  btnP1Next:$('btnP1Next'), btnP2Back:$('btnP2Back'), btnP2Done:$('btnP2Done'),
  btnVSBack:$('btnVSBack'), btnFight:$('btnFight'),
  vsP1Photo:$('vsP1Photo'), vsP2Photo:$('vsP2Photo'),
  vsP1Name:$('vsP1Name'), vsP2Name:$('vsP2Name'),
  vsEmojis:$('vsEmojis'),
  sbP1:$('sbP1'), sbP2:$('sbP2'),
  sbPhoto1:$('sbPhoto1'), sbPhoto2:$('sbPhoto2'),
  sbName1:$('sbName1'), sbName2:$('sbName2'),
  sbScore1:$('sbScore1'), sbScore2:$('sbScore2'),
  sbPips1:$('sbPips1'), sbPips2:$('sbPips2'),
  sbRound:$('sbRound'),
  dots:[0,1,2].map(i=>$(`dot${i}`)),
  turnStrip:$('turnStrip'),
  turnFace:$('turnFace'), turnText:$('turnText'), turnMarker:$('turnMarker'),
  board:$('board'), cells:document.querySelectorAll('.cell'),
  btnNextRound:$('btnNextRound'), btnToMenu:$('btnToMenu'),
  roundModal:$('roundModal'), roundConf:$('roundConf'),
  modalFaces:$('modalFaces'), modalEmoji:$('modalEmoji'),
  modalTitle:$('modalTitle'), modalSub:$('modalSub'),
  roundModalMenu:$('roundModalMenu'), roundModalNext:$('roundModalNext'),
  champModal:$('champModal'), champConf:$('champConf'),
  champFace:$('champFace'), champPName:$('champPName'), champInfo:$('champInfo'),
  loserBlock:$('loserBlock'),
  champModalMenu:$('champModalMenu'), champModalAgain:$('champModalAgain'),
  burst:$('burstCanvas'), shatter:$('shatterCanvas'),
  dustCanvas:$('dustCanvas'),
};

/* ════════════════════════════════════════════════════════
   BACKGROUND — warm dust particles
════════════════════════════════════════════════════════ */
(function dustField(){
  const cv=el.dustCanvas, cx=cv.getContext('2d');
  let W,H,motes=[];
  function resize(){
    W=cv.width=window.innerWidth;
    H=cv.height=window.innerHeight;
    motes=[];
    for(let i=0;i<120;i++) motes.push(makeMote());
  }
  function makeMote(){
    return{
      x:Math.random()*W, y:Math.random()*H,
      r:.5+Math.random()*1.8,
      vx:(Math.random()-.5)*.25,
      vy:-.05-Math.random()*.25,
      alpha:Math.random()*.5+.1,
      col:['#ffe8a0','#ffd060','#a0d0ff','#ffffff','#ffb040'][~~(Math.random()*5)]
    };
  }
  resize(); window.addEventListener('resize',resize);
  function loop(){
    cx.clearRect(0,0,W,H);
    motes.forEach(m=>{
      m.x+=m.vx; m.y+=m.vy;
      if(m.y<-5||m.x<-5||m.x>W+5){ Object.assign(m,makeMote()); m.y=H+5; }
      cx.save();
      cx.globalAlpha=m.alpha;
      cx.shadowColor=m.col; cx.shadowBlur=m.r*3;
      cx.fillStyle=m.col;
      cx.beginPath(); cx.arc(m.x,m.y,m.r,0,Math.PI*2); cx.fill();
      cx.restore();
    });
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ════════════════════════════════════════════════════════
   FLOATING EMOJIS
════════════════════════════════════════════════════════ */
(function floatEmojis(){
  const wrap=$('floatingEmojis');
  const pool=['🏆','⭐','🎮','🔥','💥','⚡','🎯','💫','🎊','🎉',
              '👑','🌟','💎','🎲','🎪','🎭','🌈','🚀','✨','🤩',
              '🎸','🦁','🐯','⚔️','🛡️','🏅','🥊','🎖️','💪','🌺'];
  for(let i=0;i<35;i++){
    const e=document.createElement('div');
    e.className='fe';
    const dy=-(100+Math.random()*200);
    const dr=(Math.random()-.5)*60;
    e.textContent=pool[~~(Math.random()*pool.length)];
    e.style.cssText=`
      left:${Math.random()*100}%;
      top:${20+Math.random()*80}%;
      font-size:${1+Math.random()*1.4}rem;
      --dy:${dy}px;--dr:${dr}deg;
      animation-duration:${14+Math.random()*20}s;
      animation-delay:${Math.random()*18}s;
    `;
    wrap.appendChild(e);
  }
})();

/* ════════════════════════════════════════════════════════
   AUDIO
════════════════════════════════════════════════════════ */
const AC=new(window.AudioContext||window.webkitAudioContext)();
function tone(type,notes,dur,vol=0.24){
  notes.forEach(([t,f,f2])=>{
    const o=AC.createOscillator(),g=AC.createGain();
    o.connect(g);g.connect(AC.destination);
    o.type=type;
    o.frequency.setValueAtTime(f,AC.currentTime+t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,AC.currentTime+t+dur);
    g.gain.setValueAtTime(vol,AC.currentTime+t);
    g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t+dur+.05);
    o.start(AC.currentTime+t);o.stop(AC.currentTime+t+dur+.1);
  });
}
const snd={
  x:    ()=>tone('sawtooth',[[0,180,500],[0,500,160]],.22,.22),
  o:    ()=>tone('sine',    [[0,580,880],[.06,880,620]],.38,.26),
  win:  ()=>tone('sine',    [[0,523],[.13,659],[.26,784],[.42,1046]],.34,.2),
  champ:()=>tone('sine',    [[0,392],[.1,523],[.22,659],[.36,784],[.5,1046],[.65,1318]],.38,.18),
  draw: ()=>tone('triangle',[[0,310,170]],.5,.18),
  glass:()=>{
    tone('sawtooth',[[0,80,40]],.55,.16);
    tone('triangle',[[.05,180,90]],.48,.12);
    tone('sine',    [[.1,1100,280]],.3,.09);
  },
};

/* ════════════════════════════════════════════════════════
   BURST CANVAS
════════════════════════════════════════════════════════ */
const bc=el.burst,bctx=bc.getContext('2d');
const bursts=[];
function resizeCanvases(){
  bc.width=el.shatter.width=window.innerWidth;
  bc.height=el.shatter.height=window.innerHeight;
}
resizeCanvases(); window.addEventListener('resize',resizeCanvases);

function doBurst(x,y,type){
  const col=type==='X'?'#FFD84D':'#33BAEE';
  const n=type==='X'?24:20;
  for(let i=0;i<n;i++){
    const a=(Math.PI*2/n)*i+(Math.random()-.5)*.6;
    const v=4+Math.random()*6;
    bursts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+Math.random()*3.5,col,life:1,grav:.17});
  }
}
(function burstLoop(){
  bctx.clearRect(0,0,bc.width,bc.height);
  for(let i=bursts.length-1;i>=0;i--){
    const b=bursts[i];
    b.x+=b.vx;b.y+=b.vy;b.vy+=b.grav;b.life-=.024;
    if(b.life<=0){bursts.splice(i,1);continue}
    bctx.save();
    bctx.globalAlpha=Math.max(0,b.life);
    bctx.shadowColor=b.col;bctx.shadowBlur=7;
    bctx.fillStyle=b.col;
    bctx.beginPath();bctx.arc(b.x,b.y,b.r,0,Math.PI*2);bctx.fill();
    bctx.restore();
  }
  requestAnimationFrame(burstLoop);
})();

/* ════════════════════════════════════════════════════════
   GLASS SHATTER
════════════════════════════════════════════════════════ */
function shatter(winner){
  const sc=el.shatter,sctx=sc.getContext('2d');
  const r=el.board.getBoundingClientRect();
  const col=winner==='X'?'#FFD84D':'#33BAEE';
  const cx=r.left+r.width/2, cy=r.top+r.height/2;
  const cracks=[], chunks=[];
  for(let i=0;i<16;i++){
    const a=(Math.PI*2/16)*i+(Math.random()-.5)*.4;
    const len=r.width/2*(.5+Math.random()*.8);
    const jags=3+~~(Math.random()*4);
    const pts=[{x:cx,y:cy}];
    for(let j=1;j<=jags;j++){
      const t=j/jags;
      pts.push({x:cx+Math.cos(a)*len*t+(Math.random()-.5)*18,
                y:cy+Math.sin(a)*len*t+(Math.random()-.5)*18});
    }
    cracks.push({pts,alpha:1});
  }
  for(let i=0;i<28;i++){
    const sx=r.left+Math.random()*r.width, sy=r.top+Math.random()*r.height;
    const sz=10+Math.random()*26, sides=3+~~(Math.random()*3);
    const pts=[];
    for(let j=0;j<sides;j++){
      const a=(Math.PI*2/sides)*j+(Math.random()-.5)*.5;
      pts.push({x:sx+Math.cos(a)*sz,y:sy+Math.sin(a)*sz});
    }
    chunks.push({pts,alpha:1,
      vx:(sx-cx)/r.width*(3+Math.random()*5),
      vy:(sy-cy)/r.height*(3+Math.random()*5)+(-2-Math.random()*3),
      vr:(Math.random()-.5)*.2,rot:0,grav:.14});
  }
  let f=0;
  function draw(){
    sctx.clearRect(0,0,sc.width,sc.height);f++;
    cracks.forEach(c=>{
      c.alpha-=.017;if(c.alpha<0)return;
      sctx.save();sctx.globalAlpha=Math.max(0,c.alpha);
      sctx.strokeStyle=col;sctx.lineWidth=1.5+c.alpha;
      sctx.shadowColor=col;sctx.shadowBlur=5;
      sctx.beginPath();sctx.moveTo(c.pts[0].x,c.pts[0].y);
      c.pts.slice(1).forEach(p=>sctx.lineTo(p.x,p.y));
      sctx.stroke();sctx.restore();
    });
    chunks.forEach(c=>{
      c.alpha-=.013;if(c.alpha<0)return;
      c.pts=c.pts.map(p=>({x:p.x+c.vx,y:p.y+c.vy}));
      c.vy+=c.grav;c.rot+=c.vr;
      const mx=c.pts.reduce((s,p)=>s+p.x,0)/c.pts.length;
      const my=c.pts.reduce((s,p)=>s+p.y,0)/c.pts.length;
      sctx.save();
      sctx.globalAlpha=Math.max(0,c.alpha*.65);
      sctx.fillStyle=`rgba(255,255,255,${c.alpha*.25})`;
      sctx.strokeStyle=col;sctx.lineWidth=1;
      sctx.shadowColor=col;sctx.shadowBlur=3;
      sctx.translate(mx,my);sctx.rotate(c.rot);sctx.translate(-mx,-my);
      sctx.beginPath();sctx.moveTo(c.pts[0].x,c.pts[0].y);
      c.pts.slice(1).forEach(p=>sctx.lineTo(p.x,p.y));
      sctx.closePath();sctx.fill();sctx.stroke();sctx.restore();
    });
    if(f<115)requestAnimationFrame(draw);
    else sctx.clearRect(0,0,sc.width,sc.height);
  }
  draw();
}

/* ════════════════════════════════════════════════════════
   CONFETTI
════════════════════════════════════════════════════════ */
function confetti(layer){
  layer.innerHTML='';
  const cols=['#FFD84D','#FFA500','#33BAEE','#ff44aa','#44ffcc','#ffffff','#ff5533'];
  for(let i=0;i<60;i++){
    const c=document.createElement('div');
    c.className='cp';
    c.style.cssText=`
      left:${Math.random()*100}%;
      background:${cols[~~(Math.random()*cols.length)]};
      animation-duration:${.6+Math.random()*1.5}s;
      animation-delay:${Math.random()*.45}s;
      border-radius:${Math.random()>.5?'50%':'2px'};
      width:${4+Math.random()*8}px;height:${4+Math.random()*8}px;
    `;
    layer.appendChild(c);
  }
}

/* ════════════════════════════════════════════════════════
   PHOTO UPLOAD
════════════════════════════════════════════════════════ */
function wireUpload(fileEl, imgEl, stateKey, statusEl, statusClass){
  fileEl.addEventListener('change',e=>{
    const f=e.target.files[0]; if(!f)return;
    const r=new FileReader();
    r.onload=ev=>{
      imgEl.src=ev.target.result;
      S[stateKey]=ev.target.result;
      statusEl.textContent='✅ Photo ready!';
      statusEl.className=`photo-status ${statusClass}`;
      imgEl.style.animation='none';void imgEl.offsetWidth;
      imgEl.style.animation='sbPhotoIn .4s cubic-bezier(.34,1.56,.64,1) both';
    };
    r.readAsDataURL(f);
  });
}
wireUpload(el.file1,el.photo1,'ph1',el.status1,'status-gold');
wireUpload(el.file2,el.photo2,'ph2',el.status2,'status-blue');

$('skipP1').addEventListener('click',()=>{
  S.ph1=DP1;el.photo1.src=DP1;
  el.status1.textContent='Using default avatar';el.status1.className='photo-status';
});
$('skipP2').addEventListener('click',()=>{
  S.ph2=DP2;el.photo2.src=DP2;
  el.status2.textContent='Using default avatar';el.status2.className='photo-status';
});

/* ════════════════════════════════════════════════════════
   PAGE NAV
════════════════════════════════════════════════════════ */
function show(page){
  [el.page1,el.page2,el.pageVS,el.pageGame].forEach(p=>p.classList.remove('active'));
  page.classList.add('active');
}

el.btnP1Next.addEventListener('click',()=>{
  S.p1=el.name1.value.trim()||'Player 1';
  show(el.page2);
});
el.name1.addEventListener('keydown',e=>{if(e.key==='Enter')el.btnP1Next.click()});

el.btnP2Back.addEventListener('click',()=>show(el.page1));
el.btnP2Done.addEventListener('click',()=>{
  S.p2=el.name2.value.trim()||'Player 2';
  buildVS(); show(el.pageVS);
});
el.name2.addEventListener('keydown',e=>{if(e.key==='Enter')el.btnP2Done.click()});

el.btnVSBack.addEventListener('click',()=>show(el.page2));
el.btnFight.addEventListener('click',startGame);

function buildVS(){
  el.vsP1Photo.src=S.ph1; el.vsP2Photo.src=S.ph2;
  el.vsP1Name.textContent=S.p1; el.vsP2Name.textContent=S.p2;
  // emoji carousel in the divider
  const emos=['⚡','🔥','💥','⚔️','🏆','🌟','💫','🎯'];
  el.vsEmojis.textContent=emos[~~(Math.random()*emos.length)]+' '+emos[~~(Math.random()*emos.length)];
}

/* ════════════════════════════════════════════════════════
   GAME
════════════════════════════════════════════════════════ */
function startGame(){
  Object.assign(S,{board:Array(9).fill(null),cur:'X',scores:{X:0,O:0},round:1,history:[],locked:false});
  el.sbPhoto1.src=S.ph1; el.sbPhoto2.src=S.ph2;
  el.sbName1.textContent=S.p1; el.sbName2.textContent=S.p2;
  el.sbScore1.textContent='0'; el.sbScore2.textContent='0';
  el.sbRound.textContent='Round 1';
  el.sbPips1.innerHTML=''; el.sbPips2.innerHTML='';
  refreshDots(); show(el.pageGame);
  renderBoard(); refreshActive();
}

function refreshDots(){
  el.dots.forEach((d,i)=>{
    d.className='sb-dot';
    const r=S.history[i];
    if(r==='X')d.classList.add('dx');
    else if(r==='O')d.classList.add('do');
    else if(r==='D')d.classList.add('dd');
  });
}
function refreshPips(){
  el.sbPips1.innerHTML=''; el.sbPips2.innerHTML='';
  for(let i=0;i<S.scores.X;i++){const p=document.createElement('div');p.className='pip pip-x';p.style.animationDelay=`${i*.08}s`;el.sbPips1.appendChild(p);}
  for(let i=0;i<S.scores.O;i++){const p=document.createElement('div');p.className='pip pip-o';p.style.animationDelay=`${i*.08}s`;el.sbPips2.appendChild(p);}
}
function refreshActive(){
  el.sbP1.classList.toggle('active',S.cur==='X');
  el.sbP2.classList.toggle('active',S.cur==='O');
  const isX=S.cur==='X';
  el.turnStrip.style.borderColor=isX?'rgba(232,181,0,.5)':'rgba(0,148,204,.5)';
  el.turnStrip.style.boxShadow=isX?'0 0 16px rgba(232,181,0,.2)':'0 0 16px rgba(0,148,204,.2)';
  el.turnMarker.textContent=S.cur;
  el.turnMarker.style.color=isX?'#FFD84D':'#33BAEE';
  el.turnText.textContent=`${isX?S.p1:S.p2}'s Turn`;
  el.turnFace.style.animation='none';void el.turnFace.offsetWidth;el.turnFace.style.animation='';
  el.turnFace.src=isX?S.ph1:S.ph2;
  el.cells.forEach(c=>{
    if(c.classList.contains('taken'))return;
    const gp=c.querySelector('.ghost-ph');
    if(gp)gp.src=isX?S.ph1:S.ph2;
  });
}
function renderBoard(){
  el.cells.forEach((cell,i)=>{
    cell.className='cell'; cell.innerHTML='';
    const ghost=document.createElement('img');
    ghost.className='ghost-ph';
    ghost.src=S.cur==='X'?S.ph1:S.ph2;
    cell.appendChild(ghost);
    if(S.board[i]){
      const isX=S.board[i]==='X';
      cell.classList.add('taken',isX?'cx':'co');
      ghost.remove();
      const img=document.createElement('img');
      img.className='placed-ph';
      img.src=isX?S.ph1:S.ph2;
      cell.appendChild(img);
    }
  });
}
function checkWinner(){
  for(const[a,b,c]of WINS){
    if(S.board[a]&&S.board[a]===S.board[b]&&S.board[a]===S.board[c])
      return{winner:S.board[a],line:[a,b,c]};
  }
  if(S.board.every(v=>v))return{winner:null,line:null};
  return null;
}
function onCell(e){
  const cell=e.currentTarget, idx=parseInt(cell.dataset.i);
  if(S.locked||S.board[idx])return;
  if(AC.state==='suspended')AC.resume();
  S.board[idx]=S.cur;
  S.cur==='X'?snd.x():snd.o();
  const r=cell.getBoundingClientRect();
  doBurst(r.left+r.width/2,r.top+r.height/2,S.cur);
  const rip=document.createElement('div');
  rip.className=`rip ${S.cur==='X'?'rip-x':'rip-o'}`;
  cell.appendChild(rip);setTimeout(()=>rip.remove(),600);
  renderBoard();
  const res=checkWinner();
  if(res){
    S.locked=true;
    if(res.winner){
      res.line.forEach(i=>el.cells[i].classList.add('win'));
      S.scores[res.winner]++;S.history.push(res.winner);
      refreshPips();refreshDots();bumpScore(res.winner);
      setTimeout(()=>{
        snd.glass();shatter(res.winner);
        setTimeout(()=>{snd.win();showRoundModal(res.winner);},600);
      },280);
    }else{
      S.history.push('D');refreshDots();
      setTimeout(()=>{snd.draw();showRoundModal(null);},320);
    }
  }else{
    S.cur=S.cur==='X'?'O':'X';refreshActive();
  }
}
function bumpScore(w){
  const sc=w==='X'?el.sbScore1:el.sbScore2;
  sc.textContent=S.scores[w];
  sc.classList.remove('bump');void sc.offsetWidth;sc.classList.add('bump');
  setTimeout(()=>sc.classList.remove('bump'),420);
}

/* ════════════════════════════════════════════════════════
   ROUND MODAL
════════════════════════════════════════════════════════ */
function showRoundModal(winner){
  el.roundModal.style.display='flex';
  const matchDone=S.scores.X===2||S.scores.O===2||S.history.length===3;

  if(winner){
    const wn=winner==='X'?S.p1:S.p2, ln=winner==='X'?S.p2:S.p1;
    const wp=winner==='X'?S.ph1:S.ph2, lp=winner==='X'?S.ph2:S.ph1;
    const wc=winner==='X'?'mw-gold':'mw-blue', wl=winner==='X'?'ml-win-gold':'ml-win-blue';
    el.modalFaces.innerHTML=`
      <div class="mf-item">
        <img class="mf-photo ${wc}" src="${wp}" alt="${wn}"/>
        <div class="mf-label ${wl}">Winner 🏆</div>
        <div style="font-size:.7rem;font-weight:700;margin-top:2px">${wn}</div>
      </div>
      <div class="mf-item">
        <img class="mf-photo mw-lose" src="${lp}" alt="${ln}"/>
        <div class="mf-label ml-lose">Loser 💀</div>
        <div style="font-size:.7rem;font-weight:600;color:#666;margin-top:2px">${ln}</div>
      </div>`;
    el.modalEmoji.textContent='🏆';
    el.modalTitle.textContent=`${wn} Wins!`;
    el.modalTitle.style.color=winner==='X'?'#FFD84D':'#33BAEE';
    el.modalSub.textContent=`Round ${S.round} complete  ·  ${S.p1} ${S.scores.X} – ${S.scores.O} ${S.p2}`;
    confetti(el.roundConf);
  }else{
    el.modalFaces.innerHTML=`
      <div class="mf-item">
        <img class="mf-photo" style="border-color:#888" src="${S.ph1}" alt="${S.p1}"/>
        <div class="mf-label ml-draw">Draw</div>
        <div style="font-size:.7rem;font-weight:700;margin-top:2px">${S.p1}</div>
      </div>
      <div class="mf-item">
        <img class="mf-photo" style="border-color:#888" src="${S.ph2}" alt="${S.p2}"/>
        <div class="mf-label ml-draw">Draw</div>
        <div style="font-size:.7rem;font-weight:700;margin-top:2px">${S.p2}</div>
      </div>`;
    el.modalEmoji.textContent='🤝';
    el.modalTitle.textContent="It's a Draw";
    el.modalTitle.style.color='#aaa';
    el.modalSub.textContent=`Round ${S.round} complete  ·  ${S.p1} ${S.scores.X} – ${S.scores.O} ${S.p2}`;
    el.roundConf.innerHTML='';
  }

  if(matchDone){
    el.roundModalNext.textContent='👑 See Champion';
    el.roundModalNext.onclick=()=>{el.roundModal.style.display='none';showChampModal();};
  }else{
    el.roundModalNext.textContent=`Round ${S.round+1} →`;
    el.roundModalNext.onclick=nextRound;
  }
}

/* ════════════════════════════════════════════════════════
   CHAMPION MODAL
════════════════════════════════════════════════════════ */
function showChampModal(){
  const xW=S.scores.X,oW=S.scores.O;
  if(xW===oW){
    el.champFace.src=S.ph1;
    el.champFace.style.borderColor='#888';
    el.champFace.style.boxShadow='0 0 24px rgba(200,200,200,.5)';
    document.querySelector('.champ-title').textContent='TIE GAME';
    document.querySelector('.champ-title').style.color='#aaa';
    el.champPName.textContent=`${S.p1} & ${S.p2}`;
    el.champInfo.textContent='Both warriors — perfectly matched!';
    el.loserBlock.innerHTML='';
  }else{
    const isX=xW>oW;
    const cn=isX?S.p1:S.p2, ln=isX?S.p2:S.p1;
    const cp=isX?S.ph1:S.ph2, lp=isX?S.ph2:S.ph1;
    const cW=isX?xW:oW, lW=isX?oW:xW;
    el.champFace.src=cp;
    el.champFace.style.borderColor=isX?'#E8B500':'#0094CC';
    el.champFace.style.boxShadow=isX?'0 0 32px rgba(232,181,0,.7)':'0 0 32px rgba(0,148,204,.7)';
    document.querySelector('.champ-title').textContent='CHAMPION';
    document.querySelector('.champ-title').style.color=isX?'#FFD84D':'#33BAEE';
    el.champPName.textContent=cn;
    el.champInfo.textContent=`Won ${cW} of 3 rounds 🔥`;
    el.loserBlock.innerHTML=`
      <img class="loser-face" src="${lp}" alt="${ln}"/>
      <div class="loser-info">
        <div class="loser-label">Loser</div>
        <div class="loser-pname">${ln}</div>
      </div>
      <div class="loser-tally">${lW} win${lW!==1?'s':''}</div>`;
  }
  el.champModal.style.display='flex';
  confetti(el.champConf);
  setTimeout(snd.champ,250);
}

/* ════════════════════════════════════════════════════════
   ROUND FLOW
════════════════════════════════════════════════════════ */
function nextRound(){
  el.roundModal.style.display='none';
  S.board=Array(9).fill(null);S.locked=false;S.round++;
  const last=S.history[S.history.length-1];
  S.cur=last==='X'?'O':last==='O'?'X':'X';
  el.sbRound.textContent=`Round ${S.round}`;
  renderBoard();refreshActive();
  el.board.style.animation='none';void el.board.offsetWidth;el.board.style.animation='';
}

function goMenu(){
  el.roundModal.style.display='none';
  el.champModal.style.display='none';
  show(el.page1);
  S.ph1=DP1;S.ph2=DP2;
  el.photo1.src=DP1;el.photo2.src=DP2;
  el.name1.value='';el.name2.value='';
  el.status1.textContent='Tap the circle or button to upload';el.status1.className='photo-status';
  el.status2.textContent='Tap the circle or button to upload';el.status2.className='photo-status';
}
function rematch(){
  el.champModal.style.display='none';
  Object.assign(S,{board:Array(9).fill(null),cur:'X',scores:{X:0,O:0},round:1,history:[],locked:false});
  el.sbScore1.textContent='0';el.sbScore2.textContent='0';
  el.sbRound.textContent='Round 1';
  el.sbPips1.innerHTML='';el.sbPips2.innerHTML='';
  refreshDots();renderBoard();refreshActive();
  el.board.style.animation='none';void el.board.offsetWidth;el.board.style.animation='';
}

/* ── Wire events ── */
el.cells.forEach(c=>c.addEventListener('click',onCell));
el.btnNextRound.addEventListener('click',nextRound);
el.btnToMenu.addEventListener('click',goMenu);
el.roundModalMenu.addEventListener('click',goMenu);
el.champModalMenu.addEventListener('click',goMenu);
el.champModalAgain.addEventListener('click',rematch);
