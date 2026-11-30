(()=> {
const $=id=>document.getElementById(id);
const screens=['titleScreen','mainMenu','onlineScreen','loadoutScreen','optionsScreen'];
function show(id){screens.forEach(s=>$(s).classList.toggle('active',s===id));}
const weapons=[
['ASSAULT RIFLES','MTAR','mtar',30,90,170,25,32],['ASSAULT RIFLES','M27','m27',30,90,190,24,34],['ASSAULT RIFLES','TYPE 25','type25',30,90,105,22,29],['ASSAULT RIFLES','AN-94','an94',30,90,145,28,36],['ASSAULT RIFLES','SWAT-556','swat556',30,90,220,34,38],['ASSAULT RIFLES','SCAR-H','scarh',30,90,190,32,36],['ASSAULT RIFLES','SMR','smr',20,60,260,38,40],['ASSAULT RIFLES','M8A1','m8a1',32,96,240,24,35],['ASSAULT RIFLES','FAL OSW','falosw',20,60,220,35,38],
['SMGS','MP7','mp7',40,120,90,20,26],['SMGS','PDW-57','pdw57',50,150,115,21,27],['SMGS','VECTOR K10','vector',36,108,75,19,24],['SMGS','MSMC','msmc',30,90,85,24,27],['SMGS','SKORPION EVO','skorpion',32,96,65,19,23],['SMGS','CHICOM CQB','chicom',36,108,230,23,28],
['LMGS','LSAT','lsat',60,180,155,28,38],['LMGS','QBB LSW','qbb',75,225,130,24,34],['LMGS','HAMR','hamr',75,225,115,26,36],
['SNIPER RIFLES','DSR 50','dsr50',5,25,900,90,60],['SNIPER RIFLES','BALLISTA','ballista',7,35,650,80,58],['SNIPER RIFLES','XPR-50','xpr50',8,40,300,45,55],['SNIPER RIFLES','SVU-AS','svuas',12,60,180,34,50],
['SHOTGUNS','R-870 MCS','r870',8,32,750,70,16],['SHOTGUNS','S12','s12',10,40,180,32,17],['SHOTGUNS','KSG','ksg',14,56,520,55,20],
['LAUNCHERS','RPG','rpg',1,4,1000,100,18],['LAUNCHERS','SMAW','smaw',1,4,1000,100,18]
];
const pistols=[
['PISTOLS','FIVE-SEVEN','fiveseven',20,60,180,22,24],['PISTOLS','TAC-45','tac45',10,40,230,35,24],['PISTOLS','B23R','b23r',15,60,300,26,23],['PISTOLS','EXECUTIONER','executioner',5,25,420,45,18],['PISTOLS','KAP-40','kap40',15,60,120,20,22],['LAUNCHERS','FHJ-18 AA','fhj18',2,6,1000,100,18]
];
const util=[['FRAG GRENADE','frag'],['FLASH GRENADE','flash'],['SMOKE GRENADE','smoke'],['CONCUSSION','concussion'],['EMP GRENADE','emp'],['TACTICAL SENSOR','sensor']];
function fill(id,list){const el=$(id);el.innerHTML='';let group='';let optgroup=null;list.forEach(w=>{if(w[0]!==group){group=w[0];optgroup=document.createElement('optgroup');optgroup.label=group;el.appendChild(optgroup)}const o=document.createElement('option');o.value=w[2];o.textContent=w[1];optgroup.appendChild(o)})}
function fillUtil(id){const el=$(id);el.innerHTML='';util.forEach(u=>{let o=document.createElement('option');o.value=u[1];o.textContent=u[0];el.appendChild(o)})}
fill('primary',weapons);fill('secondary',pistols);fillUtil('utility1');fillUtil('utility2');
const defaults={primary:'mtar',secondary:'fiveseven',utility1:'frag',utility2:'flash'};
let saved={...defaults};try{saved={...saved,...JSON.parse(localStorage.getItem('bo2Loadout')||'{}')}}catch{}
Object.keys(defaults).forEach(k=>{if($(k)&&Array.from($(k).options).some(o=>o.value===saved[k]))$(k).value=saved[k]});
function getClass(){return{primary:$('primary').value,secondary:$('secondary').value,utility1:$('utility1').value,utility2:$('utility2').value}}
function save(){saved=getClass();localStorage.setItem('bo2Loadout',JSON.stringify(saved));updateHud();$('status').textContent='Equipamento salvo.';tone(660,.09,'square')}
function updateHud(){const p=weapons.concat(pistols).find(w=>w[2]===saved.primary);const s=pistols.find(w=>w[2]===saved.secondary);$('weaponName').textContent=(p?p[1]:'MTAR')+' / '+(s?s[1]:'FIVE-SEVEN');$('util1Hud').textContent=(util.find(u=>u[1]===saved.utility1)||util[0])[0];$('util2Hud').textContent=(util.find(u=>u[1]===saved.utility2)||util[1])[0]}
function back(){if($('loadoutScreen').classList.contains('active'))show('mainMenu');else if($('optionsScreen').classList.contains('active'))show('mainMenu');else if($('onlineScreen').classList.contains('active'))show('mainMenu');else if($('mainMenu').classList.contains('active'))show('titleScreen')}
$('pressStart').onclick=()=>{show('mainMenu');startMusic()};
$('goOnline').onclick=()=>show('onlineScreen');$('goLoadout').onclick=()=>show('loadoutScreen');$('onlineLoadout').onclick=()=>show('loadoutScreen');$('goOptions').onclick=()=>show('optionsScreen');$('backTitle').onclick=()=>show('titleScreen');$('onlineBack').onclick=()=>show('mainMenu');$('loadoutBack').onclick=()=>show('mainMenu');$('optionsBack').onclick=()=>show('mainMenu');$('saveLoadout').onclick=save;
$('primary').onchange=updateHud;$('secondary').onchange=updateHud;$('utility1').onchange=updateHud;$('utility2').onchange=updateHud;updateHud();
let audio=null,master=null,musicOn=false,vol=.55;
function audioInit(){if(audio)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();master=audio.createGain();master.gain.value=vol;master.connect(audio.destination)}
function tone(freq,duration,type='sine',gain=.06){audioInit();if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(master);o.start();o.stop(audio.currentTime+duration)}
function startMusic(){audioInit();if(!audio||musicOn)return;musicOn=true;if(audio.state==='suspended')audio.resume();const notes=[55,65.4,82.4,73.4];notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=i===0?'triangle':'sine';o.frequency.value=f;g.gain.value=.018/(i+1);o.connect(g);g.connect(master);o.start()});}
$('volume').oninput=e=>{vol=Number(e.target.value)/100;if(master)master.gain.value=vol};$('testAudio').onclick=()=>{startMusic();tone(110,.35,'sawtooth',.09);setTimeout(()=>tone(220,.18,'triangle',.05),120)};
function toast(t){const el=$('toast');if(el){el.textContent=t;setTimeout(()=>{if(el.textContent===t)el.textContent=''},900)}}
let utilCount=[1,1];function useUtility(slot){const key=slot===0?'utility1':'utility2',v=saved[key];if(!utilCount[slot]){toast('UTILITÁRIO ESGOTADO');return}utilCount[slot]--;tone(slot?480:360,.12,'triangle',.07);toast('USOU '+(util.find(u=>u[1]===v)||util[0])[0]);const fx=document.createElement('div');fx.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:20;background:'+(v==='flash'?'#ffffffaa':v==='smoke'?'radial-gradient(#7779,transparent 65%)':'radial-gradient(#d8a56b55,transparent 55%)');document.body.appendChild(fx);setTimeout(()=>fx.remove(),v==='flash'?180:900)}
addEventListener('keydown',e=>{if(e.code==='Escape'){back();return}if(e.code==='Enter'&&$('titleScreen').classList.contains('active'))$('pressStart').click();if(e.code==='KeyQ'&&$('hud').style.display==='block')useUtility(0);if(e.code==='KeyE'&&$('hud').style.display==='block')useUtility(1);if(e.code==='KeyV'&&$('hud').style.display==='block'){tone(180,.07,'sawtooth',.07);toast('COMBAT KNIFE')}});
addEventListener('mousedown',e=>{if(e.button===0&&$('hud').style.display==='block'){tone(92,.085,'sawtooth',.055);const flash=document.createElement('div');flash.style.cssText='position:fixed;right:18%;bottom:18%;width:34px;height:34px;border-radius:50%;background:radial-gradient(#fff,#ffce70aa,transparent 70%);filter:blur(2px);pointer-events:none;z-index:9';document.body.appendChild(flash);setTimeout(()=>flash.remove(),55)}});
addEventListener('gamepadconnected',()=>{});
window.BO2Class={get:getClass,save,updateHud,weaponCatalog:weapons.concat(pistols)};
})();