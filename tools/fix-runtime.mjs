const fs = require('fs');
const p = 'src/game/realmWorld.ts';
let s = fs.readFileSync(p, 'utf8');
s = s.replace('gates.push({id:mode.id,group,ring:halo,disc:inner,light:lamp,angle})', 'gates.push({id:mode.id,group,ring:tint,disc:inner,light:lamp,angle})');
fs.writeFileSync(p, s, 'utf8');
