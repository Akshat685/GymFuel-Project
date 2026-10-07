// Adapted from the public Unlumen UI cursor-image-trail registry by Léo.
// Source: https://ui.unlumen.com/r/cursor-image-trail.json
// GymFuel adaptation: local scope, input capability gates, idle cleanup, JSX/CSS.
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export default function CursorImageTrail({ items, children, className = '', trailLength = 6, spawnDistance = 65 }) {
  const container = useRef(null);
  const counter = useRef(0);
  const [trail, setTrail] = useState([]);
  const reduce = useReducedMotion();
  useEffect(() => {
    const node = container.current;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const connection = navigator.connection;
    let last = null;
    let spawnedAt = -Infinity;
    let timer;
    setTrail([]);
    const clear = () => { clearTimeout(timer); last = null; setTrail([]); };
    const move = event => {
      if (reduce || !fine.matches || connection?.saveData || document.hidden || !items.length || event.pointerType === 'touch') return;
      if (event.target.closest('a,button,input,select')) return;
      const now = performance.now();
      if (now - spawnedAt < 80) return;
      const rect = node.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      if (last && Math.hypot(x - last.x, y - last.y) < spawnDistance) return;
      last = { x, y };
      spawnedAt = now;
      const id = counter.current++;
      setTrail(previous => [...previous, { id, x, y, rotation: (Math.random() * 2 - 1) * 16, itemIndex: id % items.length }].slice(-trailLength));
      clearTimeout(timer); timer = setTimeout(clear, 1000);
    };
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerleave', clear);
    fine.addEventListener('change', clear);
    connection?.addEventListener('change', clear);
    document.addEventListener('visibilitychange', clear);
    return () => { clearTimeout(timer); node.removeEventListener('pointermove', move); node.removeEventListener('pointerleave', clear); fine.removeEventListener('change', clear); connection?.removeEventListener('change', clear); document.removeEventListener('visibilitychange', clear); };
  }, [items, reduce, spawnDistance, trailLength]);
  return <div ref={container} className={'cursor-image-trail ' + className} data-trail-enabled={!reduce}>
    {children}
    <div className="cursor-trail-layer" aria-hidden="true"><AnimatePresence>{!reduce && trail.map((item, i) => <motion.div key={item.id} className="cursor-trail-item" style={{ left: item.x, top: item.y, x: '-50%', y: '-50%', zIndex: i }} initial={{ opacity: 0, scale: .5, rotate: item.rotation * 1.5 }} animate={{ opacity: .9, scale: .6 + .4 * (1 - (trail.length - 1 - i) / trailLength), rotate: item.rotation }} exit={{ opacity: 0, scale: .3, rotate: item.rotation * .5 }} transition={{ duration: .4, ease: [.23, 1, .32, 1] }}><img src={items[item.itemIndex]} alt="" draggable="false" width="120" height="140" /></motion.div>)}</AnimatePresence></div>
  </div>;
}
