export const RANKS = [
  { minScore: 3000, title: 'Archangel', multiplier: 2.0, tier: 'legendary', character: 'dragon' },
  { minScore: 2800, title: 'Black Dragon', multiplier: 1.9, tier: 'legendary', character: 'dragon' },
  { minScore: 2600, title: 'Titan', multiplier: 1.8, tier: 'epic', character: 'griffin' },
  { minScore: 2400, title: 'Hydra', multiplier: 1.7, tier: 'epic', character: 'griffin' },
  { minScore: 2200, title: 'Behemoth', multiplier: 1.6, tier: 'epic', character: 'griffin' },
  { minScore: 2000, title: 'Gold Dragon', multiplier: 1.5, tier: 'rare', character: 'dragon' },
  { minScore: 1800, title: 'Phoenix', multiplier: 1.4, tier: 'rare', character: 'phoenix' },
  { minScore: 1600, title: 'Cyclops', multiplier: 1.3, tier: 'common', character: 'unicorn' },
  { minScore: 1400, title: 'Minotaur', multiplier: 1.2, tier: 'common', character: 'unicorn' },
  { minScore: 1200, title: 'Griffin', multiplier: 1.1, tier: 'common', character: 'griffin' },
  { minScore: 1000, title: 'Centaur', multiplier: 1.0, tier: 'low', character: 'unicorn' },
  { minScore: 800, title: 'Goblin', multiplier: 0.9, tier: 'low', character: 'griffin' },
  { minScore: 600, title: 'Peasant', multiplier: 0.8, tier: 'low', character: 'griffin' },
  { minScore: 0, title: 'Skeleton', multiplier: 0.7, tier: 'trash', character: 'griffin' },
];

// Architecture traits — displayed on card, combat bonuses in Phase 2
export const ARCHITECTURES = {
  'apple-silicon': { name: 'Unified Memory', icon: '🔗', description: 'CPU, GPU & Neural Engine share memory' },
  'discrete-gpu':  { name: 'Dedicated VRAM', icon: '💎', description: 'GPU has its own memory pool' },
  'mobile-chip':   { name: 'Burst Mode', icon: '⚡', description: 'Optimized for peak burst performance' },
  'amd-apu':       { name: 'Power Efficient', icon: '♻️', description: 'Sustained performance under load' },
  'legacy-intel':  { name: 'Battle Hardened', icon: '🛡️', description: 'Proven x86 workhorse' },
};

export function calculateRank(geekbench) {
  return RANKS.find(r => geekbench >= r.minScore) || RANKS[RANKS.length - 1];
}

// Each stat has a floor and a ceiling. Specs move it between the two on a log
// scale, so every doubling of a spec is worth the same step. Without this, a
// 4TB laptop had 60x the HP of a Switch and 92% of matchups were decided
// before the first hit. Keep the ranges narrow: small gaps add up over a fight.
const STAT_RANGES = {
  //                 weakest, strongest spec   lowest, highest stat
  maxHP:            { spec: [64, 4000],        stat: [740, 840] },
  hpRegen:          { spec: [0.4, 12],         stat: [2, 6] },
  strength:         { spec: [1200, 28000],     stat: [88, 102] },
  physicalDefense:  { spec: [8, 40],           stat: [12, 20] },
  speed:            { spec: [400, 3900],       stat: [40, 70] },
  maxMana:          { spec: [4, 192],          stat: [80, 160] },
  spellPower:       { spec: [2, 170],          stat: [105, 130] },
  magicDefense:     { spec: [1, 17],           stat: [8, 16] },
};

function specToStat(name, spec) {
  const { spec: [weakest, strongest], stat: [lowest, highest] } = STAT_RANGES[name];
  const position = Math.log(spec / weakest) / Math.log(strongest / weakest);
  return Math.round(lowest + (highest - lowest) * Math.max(0, Math.min(1, position)));
}

export function calculateStats(device) {
  const rank = calculateRank(device.geekbench);
  const efficiencyCores = device.efficiencyCores || 0;
  return {
    // HP from storage, regen from how fast that storage is
    maxHP: specToStat('maxHP', device.storage),
    hpRegen: specToStat('hpRegen', device.storageSpeed),

    // ATK from multi-core benchmark — total combat power
    strength: specToStat('strength', device.geekbenchMulti),

    // DEF from cores — P-cores block hard, E-cores help half as much
    physicalDefense: specToStat('physicalDefense', device.performanceCores * 2 + efficiencyCores),

    // SPD from single-core benchmark — who strikes first, and dodging
    speed: specToStat('speed', device.geekbench),

    // Mana from RAM — how many spells you can afford
    maxMana: specToStat('maxMana', device.ram),
    manaRegen: Math.round(device.ramSpeed),

    // Spell Power from GPU — magic damage
    spellPower: specToStat('spellPower', device.gpu),

    // Magic defense from efficiency cores (+1: some chips have none)
    magicDefense: specToStat('magicDefense', efficiencyCores + 1),

    // Thermal / Endurance — determines combat modifier over time
    cooling: device.cooling || 'fan',
    tdp: device.tdp || 30,

    // Meta
    rank: rank.title,
    tier: rank.tier,
    character: rank.character,
    multiplier: rank.multiplier,
    architecture: device.architecture || null,
  };
}

// Returns the ATK/SPD/MAG multiplier for a round (first round = 1).
// fanless:  118% for 4 rounds, then -8% per round (min 80%)
// fan:      107% always
// tower:    88% at the start, +4% per round (max 120%)
export function getThermalMultiplier(cooling, round) {
  if (cooling === 'fanless') {
    return round <= 4 ? 1.18 : Math.max(0.8, 1.18 - (round - 4) * 0.08);
  }
  if (cooling === 'tower') {
    return Math.min(1.2, 0.88 + (round - 1) * 0.04);
  }
  return 1.07;
}
