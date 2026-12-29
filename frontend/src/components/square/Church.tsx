import { useMemo } from 'react';
import { LitWindow } from './LitWindow';
import { gableGeometry } from './MedievalHouse';
import { makeCanvasTexture } from './textures';

export function Church() {
  const roseTex = useMemo(
    () =>
      makeCanvasTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#111a2c';
        ctx.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        ctx.fillStyle = '#24365c';
        ctx.beginPath();
        ctx.arc(cx, cy, w / 2 - 6, 0, Math.PI * 2);
        ctx.fill();
        const petalColors = ['#e2b04a', '#b6383e', '#3c7fc0', '#e2b04a', '#d65d7a', '#3c7fc0', '#e2b04a', '#b6383e'];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(a);
          ctx.fillStyle = petalColors[i % petalColors.length];
          ctx.beginPath();
          ctx.ellipse(0, -w * 0.24, w * 0.095, w * 0.17, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,244,210,0.55)';
          ctx.beginPath();
          ctx.arc(0, -w * 0.3, w * 0.04, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#f6d68a';
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#263349';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 5;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * w * 0.12, cy + Math.sin(a) * w * 0.12);
          ctx.lineTo(cx + Math.cos(a) * w * 0.48, cy + Math.sin(a) * w * 0.48);
          ctx.stroke();
        }
      }),
    [],
  );
  const width = 4.4;
  const height = 5.4;
  const depth = 6.2;
  const roofH = 2.15;
  const roofLen = Math.sqrt((width / 2 + 0.3) ** 2 + (roofH + 0.12) ** 2);
  const angle = Math.atan2(roofH, width / 2 + 0.22);
  const gable = useMemo(() => gableGeometry(width, roofH, 0.28), []);
  return (
    <group position={[-5.9, 0, -13.4]} rotation-y={0.1}>
      {/* nave */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#b8ad99" roughness={0.9} />
      </mesh>
      {/* stone buttresses */}
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, height / 2, depth / 2 + 0.12]}>
          <boxGeometry args={[0.42, height - 0.6, 0.34]} />
          <meshStandardMaterial color="#9d927f" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, height, depth / 2 - 0.14]} geometry={gable}>
        <meshStandardMaterial color="#b8ad99" roughness={0.9} />
      </mesh>
      {/* slate roof with snow */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * (width / 4 + 0.03), height + roofH / 2, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen, 0.2, depth + 0.7]} />
            <meshStandardMaterial color="#3d4a5e" roughness={0.78} />
          </mesh>
          <mesh
            position={[side * (width / 4 + 0.03), height + roofH / 2 + 0.14, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen * 0.96, 0.14, depth + 0.76]} />
            <meshStandardMaterial color="#e4eefb" roughness={0.88} />
          </mesh>
        </group>
      ))}
      {/* rose window above entrance */}
      <mesh position={[0, height + roofH * 0.4, depth / 2 + 0.05]}>
        <circleGeometry args={[0.78, 44]} />
        <meshBasicMaterial map={roseTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, height + roofH * 0.4, depth / 2 + 0.03]}>
        <torusGeometry args={[0.8, 0.09, 12, 40]} />
        <meshStandardMaterial color="#8f8676" roughness={0.85} />
      </mesh>
      {/* pointed portal */}
      <mesh position={[0, 1.35, depth / 2 + 0.04]}>
        <boxGeometry args={[1.25, 2.7, 0.16]} />
        <meshStandardMaterial color="#4a2d1a" roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.72, depth / 2 + 0.1]} rotation-z={Math.PI / 4}>
        <boxGeometry args={[0.92, 0.92, 0.16]} />
        <meshStandardMaterial color="#4a2d1a" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.35, depth / 2 + 0.135]}>
        <boxGeometry args={[0.07, 2.55, 0.05]} />
        <meshStandardMaterial color="#2a1a0d" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.24, depth / 2 + 0.4]}>
        <boxGeometry args={[2.2, 0.16, 0.7]} />
        <meshStandardMaterial color="#9b9180" roughness={0.9} />
      </mesh>
      {/* lancet windows on facade and sides */}
      <LitWindow position={[-1.25, 2.6, depth / 2 + 0.06]} w={0.52} h={1.55} />
      <LitWindow position={[1.25, 2.6, depth / 2 + 0.06]} w={0.52} h={1.55} />
      {[1.8, 3.0, 4.2].map((z) => (
        <group key={z} rotation-y={Math.PI / 2} position={[width / 2 + 0.055, 0, z - 0.2]}>
          <LitWindow position={[0, 3.1, 0]} w={0.5} h={2.0} />
        </group>
      ))}
      {/* bell tower with spire and cross */}
      <mesh position={[-3.25, 3.9, 1.0]}>
        <boxGeometry args={[2.05, 7.8, 2.05]} />
        <meshStandardMaterial color="#b1a590" roughness={0.9} />
      </mesh>
      {[1.0, 2.6, 4.4, 6.8].map((y) => (
        <mesh key={y} position={[-3.25, y, 1.0]}>
          <boxGeometry args={[2.14, 0.13, 2.14]} />
          <meshStandardMaterial color="#8f8676" roughness={0.85} />
        </mesh>
      ))}
      <LitWindow position={[-3.25, 4.95, 2.0]} w={0.44} h={1.45} />
      <LitWindow position={[-3.25, 2.65, 2.0]} w={0.44} h={1.25} />
      {/* belfry opening */}
      <mesh position={[-3.25, 7.0, 2.0]}>
        <boxGeometry args={[0.72, 1.05, 0.08]} />
        <meshBasicMaterial color="#ffc76e" toneMapped={false} />
      </mesh>
      <mesh position={[-3.25, 7.0, 2.05]}>
        <boxGeometry args={[0.12, 1.1, 0.06]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.7} />
      </mesh>
      {/* spire: regular octagonal slate roof with a fitted snow cap and golden cross */}
      {/* Keep the upper corners of the square cornice inside the spire. */}
      <mesh position={[-3.25, 7.92, 1.0]}>
        <boxGeometry args={[2.16, 0.16, 2.16]} />
        <meshStandardMaterial color="#8f8676" roughness={0.85} />
      </mesh>
      <mesh position={[-3.25, 9.4, 1.0]}>
        <coneGeometry args={[1.65, 3.2, 8]} />
        <meshStandardMaterial color="#37455b" roughness={0.68} />
      </mesh>
      <mesh position={[-3.25, 10.2, 1.0]}>
        <coneGeometry args={[0.87, 1.65, 8]} />
        <meshStandardMaterial color="#e4eefb" roughness={0.86} />
      </mesh>
      <mesh position={[-3.25, 11.15, 1.0]}>
        <boxGeometry args={[0.085, 0.72, 0.085]} />
        <meshStandardMaterial color="#f0c04e" metalness={0.85} roughness={0.25} emissive="#7a4a10" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[-3.25, 11.28, 1.0]}>
        <boxGeometry args={[0.42, 0.085, 0.085]} />
        <meshStandardMaterial color="#f0c04e" metalness={0.85} roughness={0.25} emissive="#7a4a10" emissiveIntensity={0.4} />
      </mesh>
      <pointLight position={[0, 3.0, depth / 2 + 1.2]} color="#ffcf8a" intensity={9} distance={11} decay={2} />
    </group>
  );
}
