"use client";

import { motion, AnimatePresence } from 'framer-motion';

function damageStyle(dmg) {
  if (dmg.isDodged) return { className: 'dodge', text: 'DODGE' };
  if (dmg.isCritical) return { className: 'crit', text: `${dmg.damage}!` };
  return { className: dmg.type === 'spell' ? 'spell' : 'physical', text: dmg.damage };
}

// Floats over the fighter that was hit.
export default function DamageNumber({ damages, onShown }) {
  return (
    <AnimatePresence>
      {damages.map((dmg) => {
        const { className, text } = damageStyle(dmg);
        return (
          <motion.div
            key={dmg.id}
            className={`damage-number ${className}`}
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: [1, 1, 0], y: -40 }}
            transition={{ duration: 1, ease: "easeOut" }}
            onAnimationComplete={() => onShown(dmg.id)}
          >
            {text}
          </motion.div>
        );
      })}
    </AnimatePresence>
  );
}
