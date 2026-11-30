/* Clean BO2-inspired HUD. Reads live state from client.js; it never owns gameplay counts. */
(()=>{
 if(window.__bo2HudInstalled)return;window.__bo2HudInstalled=true;
 const css=`
 #bo2Hud{position:fixed;inset:0;z-index:5;pointer-events:none;display:none;color:#f0f1ed;font:700 12px Arial,sans-serif;text-shadow:0 2px 5px #000}
 #bo2Hud *{box-sizing:border-box}
 #bo2Hud .top{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:13px;align-items:center;padding:8px 14px;background:linear-gradient(90deg,#05090de8,#101820d9);border:1px solid #ffffff2c;border-top:2px solid #d77b32;letter-spacing:1px;white-space:nowrap}
 #bo2Hud .brand{color:#e9954e;font-size:14px}
 #bo2Hud .radar{position:absolute;top:14px;left:14px;width:132px;height:132px;background:#071217e8;border:1px solid #a9b9bd66;box-shadow:0 8px 24px #0006}
 #bo2Hud .radar canvas{display:block;width:100%;height:100%}
 #bo2Hud .radar label{position:absolute;bottom:-17px;left:0;font-size:9px;letter-spacing:1.5px;color:#cbd2d4}
 #bo2Hud .health{position:absolute;left:14px;bottom:14px;width:148px;padding:9px 11px;background:#071018e8;border-left:3px solid #d77b32}
 #bo2Hud .muted{font-size:9px;letter-spacing:1.5px;color:#b6c0c6}
 #bo2Hud .hp{font-size:26px;margin:3px 0}
 #bo2Hud .bar{height:4px;background:#454d52}
 #bo2Hud .bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#d77b32,#efb46b);transition:width .12s}
 #bo2Hud .right{position:absolute;right:14px;bottom:14px;display:flex;gap:5px;align-items:stretch}
 #bo2Hud .slot,#bo2Hud .ammo{background:#071018e8;padding:9px 10px;text-align:center;border-top:2px solid #9aa5ab;min-width:70px}
 #bo2Hud .slot.active{border-color:#e9954e;background:#17140fe8}
 #bo2Hud .slot strong{display:block;font-size:9px;max-width:80px;overflow:hidden;text-overflow:ellipsis}
 #bo2Hud .slot small{display:block;color:#e9954e;margin-top:4px;font-size:9px}
 #bo2Hud .ammo{min-width:156px;text-align:right;border-top:0;border-right:3px solid #d77b32}
 #bo2Hud .weapon{font-size:10px;letter-spacing:1.5px;color:#d9dfe2}
 #bo2Hud .rounds{font-size:29px;line-height:1.2}
 #bo2Hud .reserve{font-size:13px;color:#adb8bf}
 #bo2Hud .utils{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:5px}
 #bo2Hud .util{padding:6px 9px;min-width:76px;text-align:center;background:#071018dc;border:1px solid #ffffff30}
 #bo2Hud .util b{display:block;font-size:9px;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #bo2Hud .util small{display:block;color:#e9954e;font-size:9px;margin-top:3px}
 #bo2Hud .util.empty{opacity:.42}
 #bo2Hud .cross{position:absolute;left:50%;top:50%;width:14px;height:14px;transform:translate(-50%,-50%)}
 #bo2Hud .cross:before,#bo2Hud .cross:after{content:'';position:absolute;background:#fff;opacity:.85}
 #bo2Hud .cross:before{width:2px;height:12px;left:6px;top:1px}
 #bo2Hud .cross:after{height:2px;width:12px;top:6px;left:1px}
 #bo2Hud .toast{position:absolute;top:27%;left:50%;transform:translateX(-50%);font-size:18px;letter-spacing:1px;text-align:center;color:#fff}
 @media(max-width:700px){
  #bo2Hud .radar{top:9px;left:9px;width:88px;height:88px}
  #bo2Hud .radar label{font-size:7px;bottom:-13px;letter-spacing:1px}
  #bo2Hud .top{top:9px;left:auto;right:9px;transform:none;gap:6px;padding:6px 8px;font-size:8px}
  #bo2Hud .brand{font-size:10px}
  #bo2Hud .health{left:9px;top:105px;bottom:auto;width:82px;padding:6px}
  #bo2Hud .muted{font-size:7px;letter-spacing:.8px}
  #bo2Hud .hp{font-size:19px;margin:2px 0}
  #bo2Hud .bar{height:3px}
  #bo2Hud .right{right:8px;bottom:9px;gap:3px}
  #bo2Hud .slot{min-width:43px;padding:6px 3px}
  #bo2Hud .slot strong{font-size:7px;max-width:43px}
  #bo2Hud .slot small{font-size:7px}
  #bo2Hud .ammo{min-width:95px;padding:6px 7px}
  #bo2Hud .weapon{font-size:8px;letter-spacing:.4px}
  #bo2Hud .rounds{font-size:23px}
  #bo2Hud .reserve{font-size:10px}
  #bo2Hud .utils{bottom:102px;gap:3px}
  #bo2Hud .util{min-width:54px;padding:5px 4px}
  #bo2Hud .util b,#bo2Hud .util small{font-size:7px}
  #bo2Hud .toast{font-size:14px;top:25%}
 }
 `;
 const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
 const h=document.createElement('div');h.id='bo2Hud';h.innerHTML=`
 <div class="radar"><canvas id="bo2Radar" width="192" height="192"></canvas><label>TACTICAL RADAR</label></div>
 <div class="top"><span class="brand">BO2</span><span id="bo2Room">LOCAL</span><span id="bo2Net">TRAINING</span><span id="bo2Score">0</span></div>
 <div class="cross"></div><div class="toast" id="bo2Toast"></div>
 <div class="health"><div class="muted">VITALIDADE</div><div class="hp"><span id="bo2Hp">100</span><small style="font-size:10px;color:#aeb9c0"> HP</small></div><div class="bar"><i id="bo2HpBar"></i></div></div>
 <div class="utils">
 <div class="util" id="bo2U0"><b id="bo2U0Name">FRAG</b><small>Q · <span id="bo2U0Count">1</span></small></div>
 <div class="util" id="bo2U1"><b id="bo2U1Name">FLASH</b><small>E · <span id="bo2U1Count">1</span></small></div>
 <div class="util"><b>COMBAT KNIFE</b><small>V · READY</small></div></div>
 <div class="right"><div class="slot" id="bo2P"><strong id="bo2PName">PRIMARY</strong><small>1</small></div><div class="slot" id="bo2S"><strong id="bo2SName">SECONDARY</strong><small>2</small></div>
 <div class="ammo"><div class="weapon" id="bo2Weapon">MTAR</div><div class="rounds"><span id="bo2Ammo">30</span><span class="reserve"> / <span id="bo2Reserve">90</span></span></div></div></div>`;
 document.body.appendChild(h);
 const $=id=>document.getElementById(id),old=$('hud'),game=$('game'),cv=$('bo2Radar'),ctx=cv.getContext('2d');
 if(old)old.style.display='none';
 // Mobile controls remain labeled and translucent; gameplay bindings stay in client.js.
 document.querySelectorAll('#mobileControls button').forEach(b=>{b.style.fontSize='9px';b.style.opacity='.68'});
 function mapPoint(x,z){return {x:96+x*3.35,y:96+z*3.35}}
 function drawRadar(state){
  ctx.clearRect(0,0,192,192);ctx.fillStyle='#091519';ctx.fillRect(0,0,192,192);
  ctx.strokeStyle='#28413e';ctx.lineWidth=1;for(let n=0;n<=8;n++){let p=n*24;ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,192);ctx.moveTo(0,p);ctx.lineTo(192,p);ctx.stroke()}
  ctx.strokeStyle='#7b8a7e';ctx.lineWidth=3;ctx.strokeRect(12,12,168,168);
  ctx.fillStyle='#455148';[[0,-13,7,3],[0,13,7,3],[-13,0,3,7],[13,0,3,7]].forEach(([x,z,w,d])=>{let p=mapPoint(x,z);ctx.fillRect(p.x-w*3.35/2,p.y-d*3.35/2,w*3.35,d*3.35)});
  // Arena cover blocks and central barricades.
  ctx.fillStyle='#394943';[[-18,-13,3.5,3],[-12,-13,3.5,3],[-6,-13,3.5,3],[0,-13,3.5,3],[6,-13,3.5,3],[12,-13,3.5,3],[18,-13,3.5,3],[-18,13,3.8,3.2],[-12,13,3.8,3.2],[-6,13,3.8,3.2],[0,13,3.8,3.2],[6,13,3.8,3.2],[12,13,3.8,3.2],[18,13,3.8,3.2]].forEach(([x,z,w,d])=>{let p=mapPoint(x,z);ctx.fillRect(p.x-w*3.35/2,p.y-d*3.35/2,w*3.35,d*3.35)});
  ctx.fillStyle='#5b6252';for(let xx=-20;xx<=16;xx+=4){if(Math.abs(xx)<3)continue;let pp=mapPoint(xx,5.5);ctx.fillRect(pp.x-4.7,pp.y-1.8,9.4,3.6)}
  if(state?.bots)state.bots.filter(b=>b.alive).forEach(b=>{let p=mapPoint(b.x,b.z);ctx.fillStyle='#d66b55';ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill()});
  if(state?.player){let p=mapPoint(state.player.x,state.player.z),yaw=state.player.yaw;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-yaw);ctx.fillStyle='#e59a52';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,7);ctx.lineTo(0,4);ctx.lineTo(-6,7);ctx.closePath();ctx.fill();ctx.restore();ctx.strokeStyle='#e59a5266';ctx.beginPath();ctx.arc(p.x,p.y,11,0,Math.PI*2);ctx.stroke()}
 }
 function sync(){
  const ingame=!!(game&&game.style.display==='block');h.style.display=ingame?'block':'none';if(old)old.style.display='none';if(!ingame)return;
  const s=window.BO2GameState?.()||{};const api=window.BO2Loadout;
  $('bo2Hp').textContent=Math.max(0,s.hp??100);$('bo2HpBar').style.width=Math.max(0,Math.min(100,s.hp??100))+'%';
  $('bo2Ammo').textContent=s.ammo??30;$('bo2Reserve').textContent=s.reserve??90;$('bo2Score').textContent=s.score??0;
  $('bo2Room').textContent=s.online?('ROOM '+(s.room||'----')):'LOCAL';$('bo2Net').textContent=s.online?'MULTIPLAYER':'TRAINING';
  const w=api?.weapon(s.secondary?'secondary':'primary'),p=api?.weapon('primary'),sec=api?.weapon('secondary');
  $('bo2Weapon').textContent=w?.name||'EQUIPPED';$('bo2PName').textContent=p?.name||'PRIMARY';$('bo2SName').textContent=sec?.name||'SECONDARY';
  $('bo2P').classList.toggle('active',!s.secondary);$('bo2S').classList.toggle('active',!!s.secondary);
  const u0=api?.utility('utility1'),u1=api?.utility('utility2');
  $('bo2U0Name').textContent=(u0?.name||'FRAG').replace(/ GRENADE$/,'');$('bo2U1Name').textContent=(u1?.name||'FLASH').replace(/ GRENADE$/,'');
  const counts=s.utilityCount||[1,1];[0,1].forEach(i=>{$('bo2U'+i+'Count').textContent=counts[i]??0;$('bo2U'+i).classList.toggle('empty',(counts[i]??0)<=0)});
  const t=$('toast');$('bo2Toast').textContent=t?.textContent|| (s.alive===false?'ELIMINATED · PRESS ENTER':'');
  drawRadar(s);
 }
 const syncTimer=setInterval(sync,100);sync();
 window.addEventListener('pagehide',()=>clearInterval(syncTimer),{once:true});
})();
