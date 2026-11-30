// Build-time patch for server-side weapon balance. Safe to rerun.
const fs=require('fs'),path=require('path');
const candidates=['server.js'];
const file=candidates.map(p=>path.join(__dirname,p)).find(p=>fs.existsSync(p));
if(!file)throw new Error('server.js not found');
let s=fs.readFileSync(file,'utf8');
if(s.includes('__bo2WeaponStatsPatch')){console.log('Server weapon patch already applied');process.exit(0)}
s=s.replace('const rooms = new Map();',`const rooms = new Map();
// __bo2WeaponStatsPatch: simplified browser-prototype weapon tuning.
const WEAPON_STATS={
mtar:{rate:170,damage:25,range:32},m27:{rate:190,damage:24,range:34},type25:{rate:105,damage:22,range:29},an94:{rate:145,damage:28,range:36},swat556:{rate:220,damage:34,range:38},scarh:{rate:190,damage:32,range:36},smr:{rate:260,damage:38,range:40},m8a1:{rate:240,damage:24,range:35},falosw:{rate:220,damage:35,range:38},
mp7:{rate:90,damage:20,range:26},pdw57:{rate:115,damage:21,range:27},vector:{rate:75,damage:19,range:24},msmc:{rate:85,damage:24,range:27},skorpion:{rate:65,damage:19,range:23},chicom:{rate:230,damage:23,range:28},
lsat:{rate:155,damage:28,range:38},qbb:{rate:130,damage:24,range:34},hamr:{rate:115,damage:26,range:36},
dsr50:{rate:900,damage:90,range:60},ballista:{rate:650,damage:80,range:58},xpr50:{rate:300,damage:45,range:55},svuas:{rate:180,damage:34,range:50},
r870:{rate:750,damage:70,range:16},s12:{rate:180,damage:32,range:17},ksg:{rate:520,damage:55,range:20},
rpg:{rate:1000,damage:100,range:18},fiveseven:{rate:180,damage:22,range:24},tac45:{rate:230,damage:35,range:24},b23r:{rate:300,damage:26,range:23},executioner:{rate:420,damage:45,range:18},kap40:{rate:120,damage:20,range:22},fhj18:{rate:1000,damage:100,range:18}
};`);
s=s.replace('if (now - ws.lastShot < 180) return;\n      ws.lastShot = now;',`const weaponId = String(message.weapon || 'mtar');
      const weaponStats = WEAPON_STATS[weaponId] || WEAPON_STATS.mtar;
      if (now - ws.lastShot < weaponStats.rate) return;
      ws.lastShot = now;`);
s=s.replace('if (distance < 32 && Math.abs(difference) < 0.13) {','if (distance < weaponStats.range && Math.abs(difference) < 0.13) {');
s=s.replace('target.hp = Math.max(0, target.hp - 25);','target.hp = Math.max(0, target.hp - weaponStats.damage);');
fs.writeFileSync(file,s);
console.log('Applied server weapon balance patch to '+file);