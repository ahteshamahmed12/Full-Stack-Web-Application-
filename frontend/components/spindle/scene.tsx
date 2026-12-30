"use client";

import { Canvas, invalidate, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  MathUtils,
  PlaneGeometry,
  SRGBColorSpace,
  type Group,
  type Mesh,
} from "three";
import { useReducedMotion } from "@/lib/browser";
import type { Priority } from "@/lib/tasks";
import { drawSlip, slipAngle } from "./slip-art";

export type Slip = { id: string; title: string; priority: Priority };

const MAX_SLIPS = 20;
const SLIP_GAP = 0.085;
const FIRST_SLIP_Y = 0.24;
const DROP_Y = 5.5;
const GRAVITY = 16;
const STAGGER_SECONDS = 0.1;
// The canvas only draws on demand, so the first frame after a pause can report
// a delta of minutes. Cap it to keep the motion continuous.
const MAX_STEP = 1 / 12;

function createSlipGeometry(): PlaneGeometry {
  const geometry = new PlaneGeometry(1.5, 2, 8, 12);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    // Curl the short ends up a little, like paper pushed down a spike.
    position.setY(i, 0.09 * position.getZ(i) ** 2);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const slipGeometry = createSlipGeometry();

function PaperSlip({
  slip,
  index,
  reducedMotion,
}: {
  slip: Slip;
  index: number;
  reducedMotion: boolean;
}) {
  const mesh = useRef<Mesh>(null);
  const velocity = useRef(0);
  const art = useMemo(
    () => drawSlip(slip.title, slip.priority),
    [slip.title, slip.priority],
  );
  const restY = FIRST_SLIP_Y + index * SLIP_GAP;

  useEffect(() => invalidate(), [restY]);

  useFrame(({ clock }, delta) => {
    const paper = mesh.current;
    if (!paper) return;

    // On first load the pile lands one slip at a time. Later slips arrive long
    // after their turn has passed, so they drop straight away.
    if (!reducedMotion && clock.elapsedTime < index * STAGGER_SECONDS) {
      invalidate();
      return;
    }
    paper.visible = true;

    if (reducedMotion || paper.position.y <= restY) {
      paper.position.y = restY;
      velocity.current = 0;
      return;
    }
    const step = Math.min(delta, MAX_STEP);
    velocity.current += GRAVITY * step;
    paper.position.y = Math.max(
      restY,
      paper.position.y - velocity.current * step,
    );
    invalidate();
  });

  return (
    <mesh
      ref={mesh}
      geometry={slipGeometry}
      position-y={DROP_Y}
      rotation-y={slipAngle(slip.id)}
      visible={false}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial roughness={0.95} side={2}>
        <canvasTexture
          attach="map"
          args={[art]}
          colorSpace={SRGBColorSpace}
          anisotropy={8}
        />
      </meshStandardMaterial>
    </mesh>
  );
}

function Spike() {
  return (
    <group>
      <mesh position-y={0.07} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.88, 0.14, 48]} />
        <meshStandardMaterial color="#1b2554" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position-y={1.3} castShadow>
        <cylinderGeometry args={[0.028, 0.028, 2.4, 16]} />
        <meshStandardMaterial color="#8d9ba3" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position-y={2.62} castShadow>
        <coneGeometry args={[0.028, 0.24, 16]} />
        <meshStandardMaterial color="#8d9ba3" roughness={0.3} metalness={0.4} />
      </mesh>
    </group>
  );
}

function Turntable({
  slips,
  reducedMotion,
}: {
  slips: readonly Slip[];
  reducedMotion: boolean;
}) {
  const group = useRef<Group>(null);

  useFrame(({ pointer }, delta) => {
    const table = group.current;
    if (!table || reducedMotion) return;
    const target = pointer.x * 0.7;
    const step = Math.min(delta, MAX_STEP);
    table.rotation.y = MathUtils.damp(table.rotation.y, target, 5, step);
    if (Math.abs(table.rotation.y - target) > 0.002) invalidate();
  });

  return (
    <group ref={group}>
      <Spike />
      {slips.map((slip, index) => (
        <PaperSlip
          key={slip.id}
          slip={slip}
          index={index}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

/** `slips` runs oldest to newest; only the newest ones that fit are drawn. */
export default function SpindleScene({ slips }: { slips: readonly Slip[] }) {
  const reducedMotion = useReducedMotion();

  return (
    <Canvas
      flat
      shadows="percentage"
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 4.1, 5.6], fov: 32 }}
      onCreated={({ camera }) => camera.lookAt(0, 1.05, 0)}
      onPointerMove={() => invalidate()}
      style={{ touchAction: "pan-y" }}
    >
      <hemisphereLight args={["#ffffff", "#c9dcd3", 2.1]} />
      <directionalLight
        position={[1.4, 7, 1.6]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <Turntable slips={slips.slice(-MAX_SLIPS)} reducedMotion={reducedMotion} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial color="#1b2554" opacity={0.2} />
      </mesh>
    </Canvas>
  );
}
