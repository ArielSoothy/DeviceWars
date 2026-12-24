"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import FighterCard from './FighterCard';
import BattleControls from './BattleControls';
import BattleLog from './BattleLog';
import deviceDatabase from '@/data/devices';
import { calculateStats } from '@/lib/stats';
import { executeTurn } from '@/lib/battle-engine';

const FIRST_STRIKE_AT = 500;
const STRIKE_GAP = 800;
const STRIKE_ANIMATION = 450;

export default function BattleArena() {
  // Index 0 is player 1, index 1 is player 2.
  const [fighters, setFighters] = useState([null, null]);
  const [hp, setHP] = useState([0, 0]);
  const [mana, setMana] = useState([0, 0]);
  const [isBattling, setIsBattling] = useState(false);
  const [winner, setWinner] = useState(null);
  const [battleLog, setBattleLog] = useState([]);
  const [round, setRound] = useState(1);
  const [damages, setDamages] = useState([]);
  const [strike, setStrike] = useState(null);

  const idRef = useRef(0);

  // Both sides start (or go back to) full health.
  const resetFight = useCallback((nextFighters) => {
    setHP(nextFighters.map(f => f?.maxHP ?? 0));
    setMana(nextFighters.map(f => f?.maxMana ?? 0));
    setWinner(null);
    setBattleLog([]);
    setDamages([]);
    setStrike(null);
    setRound(1);
  }, []);

  // Pass null as the name to go back to the device list.
  const selectDevice = useCallback((deviceName, position) => {
    const raw = deviceDatabase[deviceName];
    const device = raw ? { name: deviceName, ...raw, ...calculateStats(raw) } : null;
    const next = fighters.map((f, i) => (i === position - 1 ? device : f));
    setFighters(next);
    resetFight(next);
  }, [fighters, resetFight]);

  const startBattle = useCallback(() => {
    if (!fighters[0] || !fighters[1] || isBattling) return;
    resetFight(fighters);
    setIsBattling(true);
  }, [fighters, isBattling, resetFight]);

  // One effect run = one round. The strikes are shown one after the other, so
  // hp and mana change during the round; the round itself is worked out once,
  // from the values it started with.
  const vitalsRef = useRef({ hp, mana });
  useEffect(() => { vitalsRef.current = { hp, mana }; }, [hp, mana]);

  useEffect(() => {
    if (!isBattling) return;

    const result = executeTurn({
      fighter1: fighters[0], fighter2: fighters[1],
      ...vitalsRef.current, round,
    });
    const strikes = result.events.filter(e => e.type !== 'victory');
    const victory = result.events.find(e => e.type === 'victory');

    const timers = strikes.map((event, i) => setTimeout(() => {
      const isLast = i === strikes.length - 1;
      const shown = isLast && victory ? [event, victory] : [event];

      setHP(event.hp);
      setMana(event.mana);
      setStrike(event);
      setBattleLog(prev => [...prev, ...shown.map(e => ({ ...e, id: `evt-${idRef.current++}` }))]);
      setDamages(prev => [...prev, { ...event, id: `dmg-${idRef.current++}` }]);

      if (isLast && victory) {
        setIsBattling(false);
        setWinner(victory.attacker);
      }
    }, FIRST_STRIKE_AT + i * STRIKE_GAP));

    // Go back to rest between strikes, or the same move twice would not replay.
    strikes.forEach((_, i) => timers.push(
      setTimeout(() => setStrike(null), FIRST_STRIKE_AT + i * STRIKE_GAP + STRIKE_ANIMATION)
    ));

    if (!victory) {
      timers.push(setTimeout(() => setRound(r => r + 1), FIRST_STRIKE_AT + strikes.length * STRIKE_GAP));
    }

    return () => timers.forEach(clearTimeout);
  }, [isBattling, fighters, round]);

  const removeDamage = useCallback((id) => {
    setDamages(prev => prev.filter(d => d.id !== id));
  }, []);

  const card = (playerNum) => (
    <FighterCard
      device={fighters[playerNum - 1]}
      playerNum={playerNum}
      currentHP={hp[playerNum - 1]}
      currentMana={mana[playerNum - 1]}
      strike={strike}
      damages={damages.filter(d => d.defenderNum === playerNum)}
      onDamageShown={removeDamage}
      onSelectDevice={selectDevice}
      isBattling={isBattling}
    />
  );

  return (
    <div>
      <div className={`battle-arena ${isBattling || winner ? 'in-fight' : ''}`}>
        {card(1)}
        <BattleControls
          onStartBattle={startBattle}
          canStart={!!fighters[0] && !!fighters[1]}
          isBattling={isBattling}
          winner={winner}
          round={round}
        />
        {card(2)}
      </div>

      <BattleLog events={battleLog} />
    </div>
  );
}
