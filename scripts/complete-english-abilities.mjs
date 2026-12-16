import fs from 'node:fs/promises'
const path='src/data/hero-abilities.en.json'
const data=JSON.parse(await fs.readFile(path,'utf8'))
const fallbacks={
 nevermore_shadowraze2:['Shadowraze','Shadow Fiend scorches the ground in front of him, dealing damage to enemies in the area.'],
 nevermore_shadowraze3:['Shadowraze','Shadow Fiend scorches the ground at long range, dealing damage to enemies in the area.'],
 puck_ethereal_jaunt:['Ethereal Jaunt','Teleports Puck to the Illusory Orb.'],
 windrunner_focusfire_cancel:['Cancel Focus Fire','Ends Focus Fire early.'],
 tinker_keen_teleport:['Keen Conveyance','CHANNELING. Teleports Tinker to an allied structure. At higher levels, it can target allied units and heroes.'],
 templar_assassin_trap:['Psionic Trap','Activates a nearby Psionic Trap, slowing enemies around it. Can also activate the trap closest to the cursor.'],
 spectre_reality:['Reality','Spectre instantly swaps places with a Haunt or Shadow Step illusion, destroying it.'],
 doom_bringer_empty1:['Empty Ability Slot','This slot is replaced by abilities acquired through Devour.'],
 doom_bringer_empty2:['Empty Ability Slot','This slot is replaced by abilities acquired through Devour.'],
 invoker_empty1:['Invoked Spell Slot','This slot is replaced by one of Invoker’s invoked spells.'],
 invoker_empty2:['Invoked Spell Slot','This slot is replaced by one of Invoker’s invoked spells.'],
 shadow_demon_shadow_poison_release:['Release Shadow Poison','Releases Shadow Poison, damaging all affected enemies.'],
 rubick_empty1:['Stolen Spell Slot','This slot is replaced by a spell stolen with Spell Steal.'],
 rubick_empty2:['Stolen Spell Slot','This slot is replaced by a spell stolen with Spell Steal.'],
 naga_siren_reel_in:['Reel In','CHANNELING. Naga Siren pulls ensnared enemies in the area toward her. The channel ends when an enemy reaches her.'],
 visage_stone_form_self_cast:['Stone Form','Commands a nearby Familiar to turn to stone, stunning and damaging nearby enemies while becoming invulnerable and rapidly restoring health.'],
 centaur_mount:['Hitch a Ride','Centaur Warrunner places an ally in a cart behind him. The passenger is invulnerable and can cast spells and attack, but cannot move independently.'],
 elder_titan_move_spirit:['Move Astral Spirit','Moves the Astral Spirit to the target location.'],
 phoenix_sun_ray_toggle_move:['Toggle Movement','Starts or stops Phoenix’s forward movement while Sun Ray is active.'],
 oracle_diviners_deck:['Diviner’s Deck','A collection of divination cards.'],
 monkey_king_primal_spring:['Primal Spring','CHANNELING. Monkey King leaps from the trees and damages and slows enemies where he lands. Damage and slow scale with channel time.'],
 ringmaster_empty_souvenir:['Souvenir Slot','Collect souvenirs from kills and assists.'],
 dawnbreaker_converge:['Converge','Dawnbreaker calls her hammer back to her, and the two meet halfway.'],
 primal_beast_onslaught_release:['Release Onslaught','Begins charging in the chosen direction.']
}
for(const [id,[title,description]] of Object.entries(fallbacks)) data.abilities[id]={title,description,source:'Manual English fallback for a secondary or hidden ability'}
data.abilityCount=Object.keys(data.abilities).length
data.fallbackCount=Object.keys(fallbacks).length
await fs.writeFile(path,JSON.stringify(data,null,2)+'\n','utf8')
console.log(JSON.stringify({abilityCount:data.abilityCount,fallbacks:data.fallbackCount}))
