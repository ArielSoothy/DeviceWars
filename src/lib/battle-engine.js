import { getThermalMultiplier } from './stats';

const SPELL_COST = 40;
const SPELL_CHANCE = 0.4;
const DAMAGE_SPREAD = 0.5; // every hit lands between 50% and 150% of its power
const CRIT_CHANCE = 0.22;
const CRIT_MULTIPLIER = 2;

function dodgeChance(attacker, defender) {
  return Math.max(0.02, Math.min(0.25, 0.06 + (defender.speed - attacker.speed) * 0.004));
}

function rollAttack(attacker, defender, mana, thermal) {
  const isSpell = mana >= SPELL_COST && Math.random() < SPELL_CHANCE;
  const type = isSpell ? 'spell' : 'physical';

  // Spells never miss; that is what the mana pays for.
  if (!isSpell && Math.random() < dodgeChance(attacker, defender)) {
    return { type, damage: 0, isDodged: true, isCritical: false, manaCost: 0, defenseBlocked: 0 };
  }

  const power = isSpell ? attacker.spellPower : attacker.strength;
  const defense = isSpell ? defender.magicDefense : defender.physicalDefense;
  const isCritical = Math.random() < CRIT_CHANCE;
  const luck = 1 - DAMAGE_SPREAD + Math.random() * 2 * DAMAGE_SPREAD;
  const damage = Math.round(power * thermal * luck * (isCritical ? CRIT_MULTIPLIER : 1) - defense);

  return {
    type,
    damage: Math.max(1, damage),
    isDodged: false,
    isCritical,
    manaCost: isSpell ? SPELL_COST : 0,
    defenseBlocked: defense,
  };
}

// Plays one round: both sides recover a little, then the faster one strikes
// first. Every event carries hp/mana as they stand after it ([side 1, side 2]),
// so the screen can play the strikes one by one.
export function executeTurn({ fighter1, fighter2, hp, mana, round }) {
  const fighters = [fighter1, fighter2];
  const thermal = fighters.map(f => getThermalMultiplier(f.cooling, round));
  let newHP = fighters.map((f, i) => Math.min(f.maxHP, hp[i] + f.hpRegen));
  let newMana = fighters.map((f, i) => Math.min(f.maxMana, mana[i] + f.manaRegen));

  const speed = fighters.map((f, i) => f.speed * thermal[i]);
  const first = speed[0] === speed[1] ? Number(Math.random() < 0.5) : Number(speed[1] > speed[0]);

  const events = [];
  let winner = null;

  for (const a of [first, 1 - first]) {
    const d = 1 - a;
    const attack = rollAttack(fighters[a], fighters[d], newMana[a], thermal[a]);

    newHP = newHP.map((v, i) => (i === d ? Math.max(0, v - attack.damage) : v));
    newMana = newMana.map((v, i) => (i === a ? v - attack.manaCost : v));

    events.push({
      ...attack,
      attacker: fighters[a].name,
      attackerNum: a + 1,
      defender: fighters[d].name,
      defenderNum: d + 1,
      hp: newHP,
      mana: newMana,
    });

    if (newHP[d] === 0) {
      winner = a + 1;
      events.push({ type: 'victory', attacker: fighters[a].name, attackerNum: a + 1, hp: newHP, mana: newMana });
      break;
    }
  }

  return { hp: newHP, mana: newMana, events, winner };
}
