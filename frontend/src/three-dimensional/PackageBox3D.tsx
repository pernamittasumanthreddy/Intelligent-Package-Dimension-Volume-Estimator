import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid, Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface BoxProps {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  interactiveOrbit?: boolean;
  mouseReactive?: boolean;
  showLabels?: boolean;
  wireframe?: boolean;
}

function createKraftTexture(isTop: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base warm corrugated kraft tone
  ctx.fillStyle = isTop ? '#C79F71' : '#BA9061';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle corrugated vertical fiber grain
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 1 + Math.random() * 2;
    const h = 14 + Math.random() * 44;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(130, 92, 54, 0.09)' : 'rgba(235, 206, 168, 0.08)';
    ctx.fillRect(x, y, w, h);
  }

  // Subtle kraft tape strip
  ctx.fillStyle = isTop ? 'rgba(218, 196, 166, 0.85)' : 'rgba(212, 189, 158, 0.72)';
  if (isTop) {
    ctx.fillRect(0, 224, 512, 64);
    ctx.strokeStyle = 'rgba(105, 75, 44, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.stroke();
  } else {
    ctx.fillRect(224, 0, 64, 108);
    // Minimal industrial handling mark in bottom-left
    ctx.strokeStyle = 'rgba(23, 26, 29, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 390, 92, 74);
    ctx.fillStyle = 'rgba(244, 119, 56, 0.85)';
    ctx.fillRect(54, 404, 28, 10);
    ctx.fillStyle = 'rgba(23, 26, 29, 0.42)';
    ctx.fillRect(54, 424, 62, 6);
    ctx.fillRect(54, 438, 44, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const CardboardMesh: React.FC<BoxProps> = ({
  lengthCm,
  widthCm,
  heightCm,
  mouseReactive = false,
  showLabels = true,
  wireframe = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  // Normalize dimensions so largest side fits comfortably in 2.4 world units
  const maxDim = Math.max(lengthCm, widthCm, heightCm, 1);
  const scale = 2.4 / maxDim;
  const sx = Math.max(0.45, lengthCm * scale);
  const sy = Math.max(0.32, heightCm * scale);
  const sz = Math.max(0.45, widthCm * scale);

  const materials = useMemo(() => {
    const sideTex = createKraftTexture(false);
    const topTex = createKraftTexture(true);
    const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.82, metalness: 0.02, wireframe });
    const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.78, metalness: 0.02, wireframe });
    const bottomMat = new THREE.MeshStandardMaterial({ color: '#9D754A', roughness: 0.9, wireframe });
    return [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];
  }, [wireframe]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (mouseReactive) {
      const targetY = state.pointer.x * 0.55 + Math.sin(state.clock.elapsedTime * 0.45) * 0.18 + 0.55;
      const targetX = -state.pointer.y * 0.25 + 0.28;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, delta * 3.5);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, delta * 3.5);
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.06;
    } else {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  const pad = 0.24;
  const yFloor = -sy / 2 - pad * 0.45;
  const lStart: [number, number, number] = [-sx / 2, yFloor, sz / 2 + pad];
  const lEnd: [number, number, number] = [sx / 2, yFloor, sz / 2 + pad];
  const wStart: [number, number, number] = [sx / 2 + pad, yFloor, -sz / 2];
  const wEnd: [number, number, number] = [sx / 2 + pad, yFloor, sz / 2];
  const hStart: [number, number, number] = [-sx / 2 - pad, -sy / 2, sz / 2 + pad * 0.4];
  const hEnd: [number, number, number] = [-sx / 2 - pad, sy / 2, sz / 2 + pad * 0.4];

  const edgeGeom = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(sx, sy, sz)), [sx, sy, sz]);

  return (
    <group ref={groupRef} rotation={[0.32, 0.58, 0]}>
      <mesh material={materials} castShadow receiveShadow>
        <boxGeometry args={[sx, sy, sz]} />
      </mesh>
      <lineSegments geometry={edgeGeom}>
        <lineBasicMaterial color="#171A1D" transparent opacity={0.45} />
      </lineSegments>

      {/* Dimension Axis: Length (Industrial Orange) */}
      <Line points={[lStart, lEnd]} color="#F47738" lineWidth={2.5} />
      <mesh position={lStart}><sphereGeometry args={[0.036, 12, 12]} /><meshBasicMaterial color="#F47738" /></mesh>
      <mesh position={lEnd}><sphereGeometry args={[0.036, 12, 12]} /><meshBasicMaterial color="#F47738" /></mesh>

      {/* Dimension Axis: Width (Ivory / Slate) */}
      <Line points={[wStart, wEnd]} color="#F5F2EA" lineWidth={2} />
      <mesh position={wStart}><sphereGeometry args={[0.032, 12, 12]} /><meshBasicMaterial color="#F5F2EA" /></mesh>
      <mesh position={wEnd}><sphereGeometry args={[0.032, 12, 12]} /><meshBasicMaterial color="#F5F2EA" /></mesh>

      {/* Dimension Axis: Height (Subtle Green) */}
      <Line points={[hStart, hEnd]} color="#34A874" lineWidth={2.2} />
      <mesh position={hStart}><sphereGeometry args={[0.032, 12, 12]} /><meshBasicMaterial color="#34A874" /></mesh>
      <mesh position={hEnd}><sphereGeometry args={[0.032, 12, 12]} /><meshBasicMaterial color="#34A874" /></mesh>

      {showLabels && (
        <>
          <Html position={[0, yFloor - 0.14, sz / 2 + pad]} center distanceFactor={6.5}>
            <div className="num-mono whitespace-nowrap rounded-full bg-charcoal/95 border border-industrial/70 px-2.5 py-0.5 text-[11px] font-semibold text-industrial shadow-md">
              L: {lengthCm.toFixed(1)} cm
            </div>
          </Html>
          <Html position={[sx / 2 + pad + 0.18, yFloor - 0.04, 0]} center distanceFactor={6.5}>
            <div className="num-mono whitespace-nowrap rounded-full bg-charcoal/95 border border-ivory/35 px-2.5 py-0.5 text-[11px] font-semibold text-ivory shadow-md">
              W: {widthCm.toFixed(1)} cm
            </div>
          </Html>
          <Html position={[-sx / 2 - pad - 0.18, 0, sz / 2 + pad * 0.4]} center distanceFactor={6.5}>
            <div className="num-mono whitespace-nowrap rounded-full bg-charcoal/95 border border-emerald-500/60 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 shadow-md">
              H: {heightCm.toFixed(1)} cm
            </div>
          </Html>
        </>
      )}
    </group>
  );
};

export interface PackageBox3DProps {
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  mouseReactive?: boolean;
  interactiveOrbit?: boolean;
  showLabels?: boolean;
  className?: string;
}

export const PackageBox3D: React.FC<PackageBox3DProps> = ({
  lengthCm = 32,
  widthCm = 22,
  heightCm = 15,
  mouseReactive = false,
  interactiveOrbit = true,
  showLabels = true,
  className = 'h-[360px] w-full',
}) => {
  const [showGrid, setShowGrid] = useState(true);
  const [wireframe, setWireframe] = useState(false);

  return (
    <div className={`relative ${className}`}>
      {interactiveOrbit && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className={`num-mono rounded-lg border px-2 py-1 text-[10px] font-semibold uppercase transition-colors ${
              showGrid ? 'border-industrial/70 bg-charcoal/90 text-industrial' : 'border-white/20 bg-charcoal/70 text-ivory/70'
            }`}
          >
            Grid
          </button>
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            className={`num-mono rounded-lg border px-2 py-1 text-[10px] font-semibold uppercase transition-colors ${
              wireframe ? 'border-industrial/70 bg-charcoal/90 text-industrial' : 'border-white/20 bg-charcoal/70 text-ivory/70'
            }`}
          >
            Wire
          </button>
        </div>
      )}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.9, 4.9], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.78} />
        <directionalLight position={[5, 7, 5]} intensity={1.35} color="#FFF8EF" castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.45} color="#F47738" />
        <pointLight position={[0, -3, 2]} intensity={0.35} color="#EAE4D6" />
        {showGrid && (
          <Grid
            position={[0, -1.05, 0]}
            args={[10, 10]}
            cellSize={0.5}
            cellThickness={0.6}
            cellColor="#3B4148"
            sectionSize={2}
            sectionThickness={1}
            sectionColor="#F47738"
            fadeDistance={9}
            fadeStrength={1}
          />
        )}
        <CardboardMesh
          lengthCm={lengthCm}
          widthCm={widthCm}
          heightCm={heightCm}
          mouseReactive={mouseReactive}
          showLabels={showLabels}
          wireframe={wireframe}
        />
        {interactiveOrbit && <OrbitControls enablePan={false} enableZoom={true} minDistance={2.8} maxDistance={7.5} />}
      </Canvas>
    </div>
  );
};
