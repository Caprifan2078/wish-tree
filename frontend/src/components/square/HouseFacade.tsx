import { memo } from 'react';
import { LitWindow } from './LitWindow';

const SIDES = [-1, 1] as const;
const POST_WIDTH = 0.16;
const RAIL_HEIGHT = 0.15;

function Timber({
  from: [x1, y1],
  to: [x2, y2],
  z,
  thickness,
}: {
  from: [number, number];
  to: [number, number];
  z: number;
  thickness: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return (
    <mesh
      position={[(x1 + x2) / 2, (y1 + y2) / 2, z]}
      rotation-z={Math.atan2(dy, dx)}
    >
      <boxGeometry args={[Math.hypot(dx, dy), thickness, 0.08]} />
      <meshStandardMaterial color="#3a2111" roughness={0.8} />
    </mesh>
  );
}

export const HouseFacade = memo(function HouseFacade({
  width,
  height,
  frontZ,
  roofH,
  floors,
  doorX,
  canopy,
}: {
  width: number;
  height: number;
  frontZ: number;
  roofH: number;
  floors: number;
  doorX: number;
  canopy: boolean;
}) {
  const sillY = 0.12;
  const eavesY = height - 0.08;
  const floorH = (eavesY - sillY) / floors;
  const cornerX = width / 2 - 0.1;
  const doorSide = doorX < 0 ? -1 : 1;
  const doorHalfWidth = canopy ? 0.59 : 0.475;
  const dividerClearance = doorHalfWidth + POST_WIDTH / 2 + 0.04;
  const dividerX = -doorSide * Math.max(0, dividerClearance - Math.abs(doorX));
  const timberZ = frontZ + 0.035;
  const atticWindow = height > 5.4;

  return (
    <group>
      {[-cornerX, dividerX, cornerX].map((x) => (
        <Timber key={x} from={[x, 0]} to={[x, height]} z={timberZ + 0.004} thickness={POST_WIDTH} />
      ))}
      <Timber from={[-width / 2, sillY]} to={[doorX - doorHalfWidth, sillY]} z={timberZ} thickness={RAIL_HEIGHT} />
      <Timber from={[doorX + doorHalfWidth, sillY]} to={[width / 2, sillY]} z={timberZ} thickness={RAIL_HEIGHT} />
      {Array.from({ length: floors }, (_, floor) => {
        const bottomY = sillY + floor * floorH;
        const topY = bottomY + floorH;
        const windowY = bottomY + floorH * 0.61;
        return (
          <group key={floor}>
            <Timber from={[-width / 2, topY]} to={[width / 2, topY]} z={timberZ} thickness={RAIL_HEIGHT} />
            {SIDES.map((side) =>
              floor === 0 && side === doorSide ? null : (
                <group key={side}>
                  <LitWindow position={[side * width * 0.24, windowY, frontZ + 0.05]} w={0.55} h={floorH * 0.45} />
                  {/* The brace meets the corner post and rail below the window sill. */}
                  <Timber
                    from={[side * cornerX, bottomY + floorH * 0.27]}
                    to={[side * (cornerX - width * 0.19), bottomY]}
                    z={timberZ - 0.004}
                    thickness={0.13}
                  />
                </group>
              ),
            )}
          </group>
        );
      })}
      {atticWindow ? (
        <>
          <LitWindow position={[0, height + roofH * 0.36, frontZ + 0.06]} w={0.44} h={0.55} />
          {SIDES.map((side) => (
            <Timber
              key={side}
              from={[side * 0.44, eavesY]}
              to={[side * 0.44, height + roofH * (1 - 2 * 0.51 / width)]}
              z={timberZ - 0.004}
              thickness={0.14}
            />
          ))}
        </>
      ) : (
        <Timber from={[0, eavesY]} to={[0, height + roofH * 0.84]} z={timberZ - 0.004} thickness={0.14} />
      )}
    </group>
  );
});
