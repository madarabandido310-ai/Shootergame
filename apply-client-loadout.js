// Build-time patcher for the existing BO2 prototype. Safe to rerun.
const fs=require('fs'),path=require('path');
const candidates=['Public/client.js','public/client.js'];
const file=candidates.map(p=>path.join(__dirname,p)).find(p=>fs.existsSync(p));
if(!file)throw new Error('client.js not found under Public/ or public/');
let s=fs.readFileSync(file,'utf8');
if(s.includes('__bo2ClassPatchApplied')){console.log('Class patch already applied');process.exit(0)}
const insert=`const __bo2ClassPatchApplied=true;
const __classData=(()=>{try{return JSON.parse(localStorage.getItem('bo2Loadout')||'{}')}catch{return {}}})();
const __weaponDB={
mtar:{id:'mtar',mag:30,reserve:90,rate:170,damage:25,range:32},m27:{id:'m27',mag:30,reserve:90,rate:190,damage:24,range:34},type25:{id:'type25',mag:30,reserve:90,rate:105,damage:22,range:29},an94:{id:'an94',mag:30,reserve:90,rate:145,damage:28,range:36},swat556:{id:'swat556',mag:30,reserve:90,rate:220,damage:34,range:38},scarh:{id:'scarh',mag:30,reserve:90,rate:190,damage:32,range:36},smr:{id:'smr',mag:20,reserve:60,rate:260,damage:38,range:40},m8a1:{id:'m8a1',mag:32,reserve:96,rate:240,damage:24,range:35},falosw:{id:'falosw',mag:20,reserve:60,rate:220,damage:35,range:38},
mp7:{id:'mp7',mag:40,reserve:120,rate:90,damage:20,range:26},pdw57:{id:'pdw57',mag:50,reserve:150,rate:115,damage:21,range:27},vector:{id:'vector',mag:36,reserve:108,rate:75,damage:19,range:24},msmc:{id:'msmc',mag:30,reserve:90,rate:85,damage:24,range:27},skorpion:{id:'skorpion',mag:32,reserve:96,rate:65,damage:19,range:23},chicom:{id:'chicom',mag:36,reserve:108,rate:230,damage:23,range:28},
lsat:{id:'lsat',mag:60,reserve:180,rate:155,damage:28,range:38},qbb:{id:'qbb',mag:75,reserve:225,rate:130,damage:24,range:34},hamr:{id:'hamr',mag:75,reserve:225,rate:115,damage:26,range:36},
dsr50:{id:'dsr50',mag:5,reserve:25,rate:900,damage:90,range:60},ballista:{id:'ballista',mag:7,reserve:35,rate:650,damage:80,range:58},xpr50:{id:'xpr50',mag:8,reserve:40,rate:300,damage:45,range:55},svuas:{id:'svuas',mag:12,reserve:60,rate:180,damage:34,range:50},
r870:{id:'r870',mag:8,reserve:32,rate:750,damage:70,range:16},s12:{id:'s12',mag:10,reserve:40,rate:180,damage:32,range:17},ksg:{id:'ksg',mag:14,reserve:56,rate:520,damage:55,range:20},
rpg:{id:'rpg',mag:1,reserve:4,rate:1000,damage:100,range:18},fiveseven:{id:'fiveseven',mag:20,reserve:60,rate:180,damage:22,range:24},tac45:{id:'tac45',mag:10,reserve:40,rate:230,damage:35,range:24},b23r:{id:'b23r',mag:15,reserve:60,rate:300,damage:26,range:23},executioner:{id:'executioner',mag:5,reserve:25,rate:420,damage:45,range:18},kap40:{id:'kap40',mag:15,reserve:60,rate:120,damage:20,range:22},fhj18:{id:'fhj18',mag:2,reserve:6,rate:1000,damage:100,range:18}
};
const __primary=__weaponDB[__classData.primary]||__weaponDB.mtar;
const __secondary=__weaponDB[__classData.secondary]||__weaponDB.fiveseven;
let __activeWeapon=__primary;
`;
s=s.replace('(()=>{', '(()=>{'+insert);
s=s.replace('ammo=30,reserve=90,reloadT=0,lastFire=0','ammo=__primary.mag,reserve=__primary.reserve,reloadT=0,lastFire=0');
s=s.replace('Math.min(30-ammo,reserve)','Math.min(__activeWeapon.mag-ammo,reserve)');
s=s.replace('now-lastFire<170','now-lastFire<__activeWeapon.rate');
s=s.replace("send({type:'shot'})","send({type:'shot',weapon:__activeWeapon.id})");
s=s.replace("ammo=30;reserve=90;toast('RESPAWN')","ammo=__activeWeapon.mag;reserve=__activeWeapon.reserve;toast('RESPAWN')");
s=s.replace("keys[e.code]=true;if(e.code==='Escape'","keys[e.code]=true;if(e.code==='Digit1'){__activeWeapon=__primary;ammo=Math.min(ammo,__activeWeapon.mag);toast('PRIMARY')}if(e.code==='Digit2'){__activeWeapon=__secondary;ammo=Math.min(ammo,__activeWeapon.mag);toast('SECONDARY')}if(e.code==='Escape'");
fs.writeFileSync(file,s);
console.log('Applied class/loadout patch to '+file);