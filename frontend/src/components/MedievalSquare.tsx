import { BarSign } from './square/BarSign';
import { Castle } from './square/Castle';
import { SquareCharacters } from './square/characters/SquareCharacters';
import { Church } from './square/Church';
import { CrestBanner } from './square/CrestBanner';
import { gableAnchor } from './square/GarlandMount';
import { LanternPost } from './square/LanternPost';
import { LightGarlands } from './square/LightGarlands';
import { MarketStall } from './square/MarketStall';
import { MedievalHouse, type HousePlacement } from './square/MedievalHouse';
import { NightSky } from './square/NightSky';
import { SquareGround } from './square/SquareGround';
import { SquareProps } from './square/SquareProps';
import { TownTower } from './square/TownTower';
import { TsarDais } from './square/tsar/TsarDais';
import StaticMerge from './StaticMerge';

const REAR_LEFT_HOUSE: HousePlacement = { position: [-11.4, 0, -6.6], rotationY: 1.12, width: 3.2, height: 5.0 };
const REAR_RIGHT_HOUSE: HousePlacement = { position: [11.5, 0, -6.5], rotationY: -1.12, width: 3.2, height: 5.1 };
const FRONT_LEFT_HOUSE: HousePlacement = { position: [-11.8, 0, -3.0], rotationY: 1.38, width: 3.0, height: 4.7 };
const FRONT_RIGHT_HOUSE: HousePlacement = { position: [11.9, 0, -2.9], rotationY: -1.38, width: 3.0, height: 4.8 };

const GARLAND_SPANS = [
  { start: gableAnchor(REAR_LEFT_HOUSE, 0.76), end: gableAnchor(REAR_RIGHT_HOUSE, 0.76), sag: 0.7 },
  { start: gableAnchor(FRONT_LEFT_HOUSE, 0.32), end: gableAnchor(FRONT_RIGHT_HOUSE, 0.32), sag: 0.85 },
];

export default function MedievalSquare({
  onEnterRoom,
  onEnterBar,
}: {
  onEnterRoom?: () => void;
  onEnterBar?: () => void;
}) {
  return (
    <>
      <StaticMerge>
        <NightSky />
        <SquareGround />
        <Church />
        <Castle />
        <TownTower />
        <MedievalHouse position={[-7.4, 0, -8.7]} rotationY={0.1} width={3.7} height={4.4} plaster="#d3bc96" roof="#542823" doorAction={onEnterBar} doorX={-0.35} canopy="entrance" smokeStrength={0.92} />
        <MedievalHouse position={[-3.95, 0, -9.7]} rotationY={0.04} width={3.25} height={4.9} plaster="#dcc7a2" roof="#4b2a28" canopy="rain" chimneyCap="hip" smokeStrength={0.32} />
        <MedievalHouse position={[-0.35, 0, -10.3]} rotationY={-0.03} width={3.4} height={4.5} plaster="#cdb58e" roof="#5d2e24" chimneyCap="stone" smokeStrength={0.46} />
        <MedievalHouse position={[3.1, 0, -9.8]} rotationY={-0.06} width={3.15} height={4.9} plaster="#d8c29b" roof="#4d2826" canopy="rain" smokeStrength={0.68} />
        <MedievalHouse position={[6.2, 0, -9.0]} rotationY={-0.12} width={2.8} height={4.3} plaster="#d0b890" roof="#592b23" doorAction={onEnterRoom} chimneyCap="hip" smokeStrength={1} />
        {/* continuous left and right street walls so the square feels enclosed and never empty */}
        <MedievalHouse {...REAR_LEFT_HOUSE} plaster="#d3bc96" roof="#542823" chimneyCap="stone" smokeStrength={0.43} />
        <MedievalHouse {...FRONT_LEFT_HOUSE} plaster="#d9c29c" roof="#4c2926" canopy="rain" smokeStrength={0.82} />
        <MedievalHouse position={[-12.0, 0, 0.5]} rotationY={1.48} width={3.1} height={4.9} plaster="#cbb28a" roof="#5a2d24" chimneyCap="hip" smokeStrength={0.18} />
        <MedievalHouse position={[-12.2, 0, 3.9]} rotationY={1.55} width={2.8} height={4.4} plaster="#d4bd97" roof="#512823" canopy="rain" smokeStrength={0.55} />
        <MedievalHouse {...REAR_RIGHT_HOUSE} plaster="#d7c19b" roof="#552a24" canopy="rain" chimneyCap="hip" smokeStrength={0.24} />
        <MedievalHouse {...FRONT_RIGHT_HOUSE} plaster="#cdb68f" roof="#4d2a27" chimneyCap="stone" smokeStrength={0.75} />
        <MedievalHouse position={[12.1, 0, 0.6]} rotationY={-1.48} width={3.1} height={5.0} plaster="#d5bf99" roof="#592c24" canopy="rain" smokeStrength={0.48} />
        <MedievalHouse position={[12.3, 0, 4.0]} rotationY={-1.55} width={2.8} height={4.4} plaster="#cfb891" roof="#512823" chimneyCap="hip" smokeStrength={0.38} />
        <MedievalHouse position={[-15.6, 0, -8.8]} rotationY={0.55} width={3.1} height={5.6} plaster="#d5bf99" roof="#4f2a26" chimneyCap="stone" smokeStrength={0.61} />
        <MedievalHouse position={[15.8, 0, -8.6]} rotationY={-0.55} width={3.1} height={5.4} plaster="#cfb891" roof="#572c24" chimneyCap="stone" smokeStrength={0.29} />
        <MarketStall position={[7.9, 0, -0.85]} rotationY={-0.55} accent="#1f6a4b" goods={2} scale={0.82} />
        <BarSign onEnter={onEnterBar} />
        <TsarDais />
        <CrestBanner position={[-8.95, 0, -3.25]} rotationY={0.35} scale={1.05} cloth="#8e1c2a" />
        <CrestBanner position={[8.4, 0, -1.4]} rotationY={-0.35} scale={1.1} cloth="#1f5a45" crest="/clan/ornament-crest.webp" />
        <LanternPost position={[-7.8, 0, 2.6]} intensity={12} />
        <LanternPost position={[7.9, 0, 2.4]} intensity={12} />
        <LanternPost position={[-3.7, 0, -5.6]} intensity={9} />
        <LanternPost position={[3.8, 0, -5.7]} intensity={9} />
        <LightGarlands spans={GARLAND_SPANS} />
        <SquareProps />
      </StaticMerge>
      <SquareCharacters />
    </>
  );
}
