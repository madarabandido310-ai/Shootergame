(()=> {
const primary=[
['ASSAULT RIFLES','MTAR',30,90,150,25,30],['ASSAULT RIFLES','M27',30,90,180,24,32],['ASSAULT RIFLES','TYPE 25',30,90,100,22,28],['ASSAULT RIFLES','AN-94',30,90,140,28,35],['ASSAULT RIFLES','SWAT-556',30,90,210,33,38],['ASSAULT RIFLES','SCAR-H',20,60,180,34,37],['ASSAULT RIFLES','SMR',20,60,250,40,42],['ASSAULT RIFLES','M8A1',32,96,230,25,34],['ASSAULT RIFLES','FAL OSW',20,60,220,36,39],
['SMGS','MP7',40,120,90,20,25],['SMGS','PDW-57',50,150,110,21,27],['SMGS','VECTOR K10',36,108,75,19,23],['SMGS','MSMC',30,90,85,24,27],['SMGS','SKORPION EVO',32,96,65,19,22],['SMGS','CHICOM CQB',36,108,230,24,29],
['LMGS','LSAT',60,180,150,29,38],['LMGS','QBB LSW',75,225,125,25,34],['LMGS','HAMR',75,225,110,27,36],
['SNIPER RIFLES','DSR 50',5,25,850,95,60],['SNIPER RIFLES','BALLISTA',7,35,620,82,58],['SNIPER RIFLES','XPR-50',8,40,280,45,54],['SNIPER RIFLES','SVU-AS',12,60,170,35,48],
['SHOTGUNS','R-870 MCS',8,32,700,75,16],['SHOTGUNS','S12',10,40,170,34,17],['SHOTGUNS','KSG',14,56,500,58,20],
['LAUNCHERS','RPG',1,4,900,100,20],['LAUNCHERS','SMAW',1,4,900,100,20]
].map((w,i)=>({id:'p'+i,category:w[0],name:w[1],mag:w[2],reserve:w[3],rate:w[4],damage:w[5],range:w[6]}));
const secondary=[
['PISTOLS','FIVE-SEVEN',20,60,170,22,23],['PISTOLS','TAC-45',10,40,220,35,22],['PISTOLS','B23R',15,60,280,27,22],['PISTOLS','EXECUTIONER',5,25,400,48,16],['PISTOLS','KAP-40',15,60,110,20,20],['LAUNCHERS','FHJ-18 AA',2,6,950,100,20]
].map((w,i)=>({id:'s'+i,category:w[0],name:w[1],mag:w[2],reserve:w[3],rate:w[4],damage:w[5],range:w[6]}));
const utilities=[
{id:'frag',name:'FRAG GRENADE',kind:'explosive'},{id:'flash',name:'FLASH GRENADE',kind:'flash'},{id:'smoke',name:'SMOKE GRENADE',kind:'smoke'},{id:'concussion',name:'CONCUSSION',kind:'stun'},{id:'emp',name:'EMP GRENADE',kind:'emp'},{id:'sensor',name:'TACTICAL SENSOR',kind:'sensor'}
];
const defaults={primary:'p0',secondary:'s0',utility1:'frag',utility2:'flash'};
let saved={...defaults};try{saved={...saved,...JSON.parse(localStorage.getItem('bo2-class')||'{}')}}catch{}
const $=id=>document.getElementById(id);
function fill(id,items){const el=$(id);if(!el)return;el.innerHTML='';let group='';let og;items.forEach(item=>{if(item.category&&item.category!==group){group=item.category;og=document.createElement('optgroup');og.label=group;el.appendChild(og)}const op=document.createElement('option');op.value=item.id;op.textContent=item.name;(og||el).appendChild(op)})}
function fillUtility(id){const el=$(id);if(!el)return;el.innerHTML='';utilities.forEach(u=>{const o=document.createElement('option');o.value=u.id;o.textContent=u.name;el.appendChild(o)})}
function valid(id,key){const el=$(id);if(el&&Array.from(el.options).some(o=>o.value===saved[key]))el.value=saved[key]}
function read(){return{primary:$('primary').value,secondary:$('secondary').value,utility1:$('utility1').value,utility2:$('utility2').value}}
function save(){saved=read();localStorage.setItem('bo2-class',JSON.stringify(saved));$('classStatus').textContent='Classe salva neste dispositivo.';updateHud();return saved}
function get(){return {...saved}}
function weapon(slot){const id=slot==='secondary'?saved.secondary:saved.primary;return (slot==='secondary'?secondary:primary).find(w=>w.id===id)||primary[0]}
function utility(slot){return utilities.find(u=>u.id===saved[slot])||utilities[0]}
function updateHud(){const u1=utility('utility1'),u2=utility('utility2'),h=$('utilityHud');if(h)h.textContent=u1.name+' · '+u2.name}
function init(){fill('primary',primary);fill('secondary',secondary);fillUtility('utility1');fillUtility('utility2');valid('primary','primary');valid('secondary','secondary');valid('utility1','utility1');valid('utility2','utility2');['primary','secondary','utility1','utility2'].forEach(id=>$(id).addEventListener('change',()=>{saved=read();updateHud()}));$('saveLoadout').addEventListener('click',save);updateHud()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.BO2Loadout={primary,secondary,utilities,get,save,weapon,utility,updateHud,defaults};
})();
