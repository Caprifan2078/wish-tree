import { NBartender } from './characters/Bartender';
import { NPatrons } from './characters/Patrons';
import { NContactShadow } from './ContactShadow';
import { Banquette } from './furniture/Banquette';
import { BentChair } from './furniture/BentChair';
import { NMug } from './furniture/Drinkware';
import { NBarrelTable, NLongTableWood, NRoundTableWood, NTableDress } from './furniture/Tables';
import { NCandle } from './Lighting';

/* ------------------------------ hall ------------------------------ */
export function NHall() {
  return (
    <group>
      {/* soft contact shadows grounding furniture on the plank floor */}
      <NContactShadow x={-6.3} z={-5.72} sx={2.1} sz={2.1} opacity={0.55} />
      <NContactShadow x={-4.7} z={-5.72} sx={2.1} sz={2.1} opacity={0.55} />
      <NContactShadow x={-5.6} z={-6.75} sx={4.3} sz={1.5} opacity={0.5} />
      <NContactShadow x={-7.05} z={0.15} sx={1.55} sz={2.4} opacity={0.45} />
      <NContactShadow x={-7.05} z={2.05} sx={1.55} sz={2.4} opacity={0.45} />
      <NContactShadow x={-0.7} z={0.9} sx={4.1} sz={1.9} opacity={0.5} />
      <NContactShadow x={4.4} z={2.0} sx={3.5} sz={1.85} opacity={0.5} />
      <NContactShadow x={7.25} z={1.9} sx={1.55} sz={2.0} opacity={0.45} />
      <NContactShadow x={7.25} z={-1.1} sx={1.55} sz={2.0} opacity={0.45} />
      <NContactShadow x={8.2} z={1.9} sx={1.45} sz={3.0} opacity={0.5} />
      <NContactShadow x={8.2} z={-1.1} sx={1.45} sz={3.0} opacity={0.5} />
      <NContactShadow x={5.55} z={3.65} sx={1.6} sz={1.6} opacity={0.5} />
      <NContactShadow x={-7.9} z={-6.15} sx={1.35} sz={1.35} opacity={0.45} />
      {[3.35, 4.6, 5.85, 7.1].map((x) => (
        <NContactShadow key={`bar-shadow-${x}`} x={x} z={-3.98} sx={0.8} sz={0.8} opacity={0.4} />
      ))}

      {/* green tufted banquette under the roundel */}
      <Banquette
        x={-5.6}
        z={-6.82}
        len={3.5}
        depth={0.6}
        base="#224534"
        dark="#142d20"
        light="#356a50"
        tuftKey="green-emb"
      />

      {/* round tables in front of the emblem bench */}
      <NRoundTableWood x={-6.3} z={-5.72} radius={0.6} />
      <NRoundTableWood x={-4.7} z={-5.72} radius={0.6} />
      {[
        [-6.65, -5.02],
        [-5.95, -5.02],
        [-5.05, -5.02],
        [-4.35, -5.02],
      ].map(([x, z], i) => (
        <BentChair key={`emb-${i}`} x={x} z={z} rotY={Math.PI} />
      ))}
      <NTableDress x={-6.3} z={-5.72} topY={1.11} cx={0.2} cz={-0.2} />
      <NTableDress x={-4.7} z={-5.72} topY={1.11} cx={-0.2} cz={0.18} />
      <NMug x={-6.12} y={1.11} z={-5.86} />
      <NMug x={-4.9} y={1.11} z={-5.58} rotY={0.6} />

      {/* long banquette tables along the picture wall */}
      <NLongTableWood x={-7.05} z={0.15} len={1.45} width={0.72} rotY={Math.PI / 2} />
      <NLongTableWood x={-7.05} z={2.05} len={1.45} width={0.72} rotY={Math.PI / 2} />
      {[
        [-6.35, -0.22],
        [-6.35, 0.52],
        [-6.35, 1.68],
        [-6.35, 2.42],
      ].map(([x, z], i) => (
        <BentChair key={`gal-${i}`} x={x} z={z} rotY={-Math.PI / 2} />
      ))}
      <NTableDress x={-7.05} z={0.15} cx={0.18} cz={-0.2} />
      <NTableDress x={-7.05} z={2.05} cx={-0.18} cz={0.2} />
      <NMug x={-7.0} y={0.84} z={0.35} rotY={1.2} />

      {/* central tables */}
      <NLongTableWood x={-0.7} z={0.9} len={3.1} width={1.0} />
      {[
        [-1.8, 0.18, 0],
        [-0.7, 0.18, 0],
        [0.4, 0.18, 0],
        [-1.8, 1.62, Math.PI],
        [-0.7, 1.62, Math.PI],
        [0.4, 1.62, Math.PI],
      ].map(([x, z, r], i) => (
        <BentChair key={`mid-${i}`} x={x} z={z} rotY={r} />
      ))}
      <NTableDress x={-0.7} z={0.9} cx={0.55} cz={-0.2} />
      <NCandle x={-1.75} y={0.835} z={1.02} />
      <NMug x={-1.35} y={0.84} z={0.62} rotY={0.8} />
      <NMug x={-0.2} y={0.84} z={1.15} rotY={-0.5} />

      <NLongTableWood x={4.4} z={2.0} len={2.5} width={0.98} />
      {[
        [3.65, 1.3, 0],
        [5.15, 1.3, 0],
        [3.65, 2.7, Math.PI],
        [5.15, 2.7, Math.PI],
      ].map(([x, z, r], i) => (
        <BentChair key={`mid2-${i}`} x={x} z={z} rotY={r} />
      ))}
      <NTableDress x={4.4} z={2.0} cx={-0.35} cz={0.15} />
      <NMug x={4.95} y={0.84} z={1.82} rotY={0.4} />

      {/* window tables with blue channel benches */}
      {[1.9, -1.1].map((wz) => (
        <group key={wz}>
          <Banquette
            x={8.24}
            z={wz}
            len={2.2}
            rotY={-Math.PI / 2}
            depth={0.58}
            base="#17475e"
            dark="#0f3042"
            light="#2b7896"
            tuftKey="win-blue"
          />
          <NLongTableWood x={7.22} z={wz} len={1.2} width={0.68} rotY={Math.PI / 2} />
          <BentChair x={6.42} z={wz - 0.35} rotY={Math.PI / 2} />
          <BentChair x={6.42} z={wz + 0.35} rotY={Math.PI / 2} />
          <NTableDress x={7.22} z={wz} cx={0.0} cz={0.34} />
          <NMug x={7.26} y={0.84} z={wz - 0.28} rotY={-1.2} />
        </group>
      ))}

      {/* bar stools */}
      {[3.35, 4.6, 5.85, 7.1].map((x) => (
        <BentChair key={`barstool-${x}`} x={x} z={-3.98} rotY={Math.PI} tall color="#3a2414" />
      ))}

      {/* barrel tables */}
      <NBarrelTable x={5.55} z={3.65} scale={0.85} />
      <NBarrelTable x={-7.9} z={-6.15} scale={0.72} crate={false} />

      <NPatrons />

      {/* bartender in a waistcoat and rolled sleeves */}
      <NBartender x={5.65} z={-5.92} />
    </group>
  );
}
