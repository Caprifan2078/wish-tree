import PetKnight from '../../PetKnight';
import StaticMerge from '../../StaticMerge';
import { Knight } from './PatrolKnight';

export function SquareCharacters() {
  return (
    <StaticMerge>
      <Knight phase={0.55} weapon="poleaxe" cloth="#2b5d9c" accent="#e2b04a" plume="#2b5d9c" crest="/clan/ornament-festive.webp" scale={1.22} />
      <Knight phase={0.55 + Math.PI / 2} weapon="sword" cloth="#2e6b4f" accent="#e2b04a" plume="#e8e0cc" crest="/clan/ornament-crest.webp" scale={1.2} />
      <Knight phase={0.55 + Math.PI} weapon="mace" cloth="#6d3b32" accent="#cfd6e0" plume="#cfd6e0" crest="/clan/ornament-festive.webp" scale={1.24} />
      <Knight phase={0.55 + (3 * Math.PI) / 2} weapon="halberd" cloth="#5b3f7d" accent="#e2b04a" plume="#5b3f7d" crest="/clan/ornament-crest.webp" scale={1.18} />
      <group userData={{ noMerge: true }}>
        <PetKnight />
      </group>
    </StaticMerge>
  );
}
