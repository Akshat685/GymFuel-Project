import React from 'react';
import { LuFlame } from 'react-icons/lu';
const nutrients = [
  ['Protein', 'protein', 4],
  ['Carbs', 'carbs', 4],
  ['Fat', 'fats', 9],
];
export default function Macros({ record, withFiber = false }) {
  const energy = nutrients.map(([, key, kcal]) => Number(record[key]) * kcal);
  const facts = withFiber ? [...nutrients, ['Fiber', 'fiber']] : nutrients;
  return (
    <>
      <div className="food-energy">
        <span>{record.servingSize}</span>
        <strong>
          <LuFlame aria-hidden />
          {record.calories} kcal
        </strong>
      </div>
      <div className="macro-strip" aria-hidden>
        {energy.map((n, i) => (
          <span key={i} style={{ flex: n || 0 }} />
        ))}
      </div>
      <dl className="macros">
        {facts.map(([label, key]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              {record[key]}
              <small> g</small>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
