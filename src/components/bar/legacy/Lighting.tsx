import { Lamp } from './Furniture';

function Lighting() {
  return (
    <group>
      <ambientLight intensity={0.24} color="#ffd6ae" />
      <hemisphereLight args={['#ffd6a4', '#2a1810', 0.34]} />
      {/* soft warm fill from the hall side so the furniture reads against the photo wall */}
      <pointLight position={[0, 5.8, 3.5]} intensity={26} distance={24} decay={2} color="#ffd2a2" />
      {/* warm pools across the hall and the bar */}
      <pointLight position={[-5.3, 4.4, -3.4]} intensity={24} distance={13} decay={2} color="#ffb45c" />
      <pointLight position={[0.6, 4.8, 0.2]} intensity={26} distance={13} decay={2} color="#ffb45c" />
      <pointLight position={[5.2, 4.2, -4.0]} intensity={28} distance={13} decay={2} color="#ffbe6e" />
      <pointLight position={[5.8, 2.8, -5.6]} intensity={12} distance={9} decay={2} color="#d6e6ff" />
      <pointLight position={[1.6, 2.6, -0.2]} intensity={12} distance={6} decay={2} color="#ffd18a" />
      <Lamp x={-4.6} y={4.95} z={-2.5} />
      <Lamp x={-1.0} y={4.95} z={-1.2} />
      <Lamp x={2.6} y={5.0} z={-2.6} />
      <Lamp x={5.9} y={4.9} z={-3.5} shade="#24382d" />
      <Lamp x={6.0} y={4.85} z={0.4} shade="#3a2a20" />
    </group>
  );
}
