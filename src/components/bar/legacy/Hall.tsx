import { GoblinPunch } from '../attractions/GoblinPunch';
import { Banquette } from '../furniture/Banquette';
import { Barrel } from '../furniture/Barrel';
import { BentChair } from '../furniture/BentChair';
import { TableCaddy } from '../furniture/TableCaddy';
import { LongTable, RoundTable } from './Furniture';

function Hall() {
  return (
    <group>
      {/* blue tufted bench under the emblem wall */}
      <Banquette
        x={-6.2}
        z={-6.86}
        len={3.6}
        base="#1f5772"
        dark="#123a4e"
        light="#2f7d9d"
        tuftKey="blue-emb"
      />
      {/* high table with stools in front of the emblem */}
      <LongTable x={-6.1} z={-5.92} len={1.9} width={0.52} height={1.04} />
      <BentChair x={-6.6} z={-5.34} rotY={Math.PI} tall />
      <BentChair x={-5.6} z={-5.34} rotY={Math.PI} tall />
      <TableCaddy x={-6.1} y={1.1} z={-5.92} />

      {/* round barrel tables with bentwood chairs */}
      <RoundTable x={-3.3} z={-5.6} radius={0.6} />
      <BentChair x={-4.0} z={-5.6} rotY={Math.PI / 2} />
      <BentChair x={-2.6} z={-5.6} rotY={-Math.PI / 2} />
      <BentChair x={-3.3} z={-4.92} rotY={Math.PI} />
      <TableCaddy x={-3.3} y={1.09} z={-5.6} />

      <RoundTable x={-5.8} z={-3.0} radius={0.56} />
      <BentChair x={-5.8} z={-3.68} rotY={0} />
      <BentChair x={-6.45} z={-3.0} rotY={Math.PI / 2} />
      <TableCaddy x={-5.8} y={1.05} z={-3.0} />

      <RoundTable x={-3.3} z={-2.5} radius={0.56} />
      <BentChair x={-3.3} z={-1.82} rotY={0} />
      <BentChair x={-3.95} z={-2.5} rotY={Math.PI / 2} />
      <TableCaddy x={-3.3} y={1.05} z={-2.5} />

      {/* long communal table in the middle of the hall */}
      <LongTable x={-0.7} z={0.9} len={3.2} width={1.0} />
      {[-1.8, -0.7, 0.4].map((x) => (
        <BentChair key={`n-${x}`} x={x} z={0.18} rotY={0} />
      ))}
      {[-1.8, -0.7, 0.4].map((x) => (
        <BentChair key={`s-${x}`} x={x} z={1.62} rotY={Math.PI} />
      ))}
      <TableCaddy x={-1.5} y={0.85} z={0.9} />
      <TableCaddy x={0.1} y={0.85} z={0.9} />

      {/* second communal table on the right */}
      <LongTable x={4.6} z={2.0} len={2.5} width={0.98} />
      {[3.85, 5.35].map((x) => (
        <BentChair key={`rn-${x}`} x={x} z={1.3} rotY={0} />
      ))}
      {[3.85, 5.35].map((x) => (
        <BentChair key={`rs-${x}`} x={x} z={2.7} rotY={Math.PI} />
      ))}
      <TableCaddy x={4.6} y={0.85} z={2.0} />

      {/* dark green button-tufted banquette along the right side */}
      <Banquette
        x={6.95}
        z={-1.7}
        len={2.4}
        rotY={-Math.PI / 2}
        base="#184436"
        dark="#0d2a22"
        light="#26604c"
        tuftKey="green"
      />
      <LongTable x={5.86} z={-1.7} len={1.8} width={0.76} rotY={Math.PI / 2} />
      <BentChair x={5.1} z={-2.2} rotY={Math.PI / 2} />
      <BentChair x={5.1} z={-1.2} rotY={Math.PI / 2} />
      <TableCaddy x={5.86} y={0.85} z={-1.7} rotY={Math.PI / 2} />

      {/* arcade cabinet by the right wall nearer the entrance */}
      <GoblinPunch x={7.15} z={1.15} rotY={-0.3} />

      {/* tall stools along the bar */}
      {[2.85, 4.05, 5.25, 6.45, 7.65].map((x) => (
        <BentChair key={`bar-${x}`} x={x} z={-4.02} rotY={Math.PI} tall color="#2a170d" />
      ))}

      {/* spare barrels in the left far corner */}
      <Barrel x={-8.05} z={-6.0} scale={0.88} />
      <Barrel x={-7.95} z={-5.25} scale={0.72} />
    </group>
  );
}
