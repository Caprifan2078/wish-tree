import { Vector3 } from 'three';
import { DEFAULT_HOUSE_DEPTH, houseRoofHeight, type HousePlacement } from './MedievalHouse';

const EYE_DEPTH = 0.13;
const EYE_RADIUS = 0.065;
const IRON = '#4c3629';

export type GarlandAnchor = ReturnType<typeof gableAnchor>;

export function gableAnchor(house: HousePlacement, gableFraction: number) {
  const {
    position,
    rotationY = 0,
    width,
    height,
    depth = DEFAULT_HOUSE_DEPTH,
  } = house;
  const timberFace = depth / 2 + 0.07;
  const mount = new Vector3(
    position[0] + Math.sin(rotationY) * timberFace,
    position[1] + height + houseRoofHeight(width) * gableFraction,
    position[2] + Math.cos(rotationY) * timberFace,
  );
  const cableEnd = mount.clone().add(new Vector3(
    Math.sin(rotationY) * EYE_DEPTH,
    -EYE_RADIUS,
    Math.cos(rotationY) * EYE_DEPTH,
  ));
  return { mount, rotationY, cableEnd };
}

export function GarlandMount({ anchor }: { anchor: GarlandAnchor }) {
  return (
    <group position={anchor.mount} rotation-y={anchor.rotationY}>
      <mesh>
        <boxGeometry args={[0.16, 0.24, 0.065]} />
        <meshStandardMaterial color={IRON} metalness={0.55} roughness={0.6} />
      </mesh>
      <mesh position={[0, EYE_RADIUS, EYE_DEPTH / 2]}>
        <boxGeometry args={[0.05, 0.049, EYE_DEPTH]} />
        <meshStandardMaterial color={IRON} metalness={0.55} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, EYE_DEPTH]}>
        <torusGeometry args={[EYE_RADIUS, 0.024, 8, 16]} />
        <meshStandardMaterial color={IRON} metalness={0.55} roughness={0.6} />
      </mesh>
      {[-0.087, 0.087].map((y) => (
        <mesh key={y} position={[0, y, 0.035]}>
          <sphereGeometry args={[0.022, 8, 6]} />
          <meshStandardMaterial color="#a57948" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}
