import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Now, S } from "./Draw";

export type Vec3 = [number, number, number];
export type Label3D = { at: Vec3; text: string; sub?: string; color?: string; o?: number };

export type Scene3DProps = {
  x?: number;
  y?: number;
  w: number;
  h: number;
  o?: number;
  camera?: Vec3;
  lookAt?: Vec3;
  fov?: number;
  grid?: boolean;
  bg?: string;
  labels?: Label3D[];
  overlapOk?: boolean;
  build: (scene: THREE.Scene, t: number, camera: THREE.PerspectiveCamera) => void;
};

function disposeObject(obj: THREE.Object3D) {
  const anyObj = obj as THREE.Object3D & { geometry?: THREE.BufferGeometry; material?: THREE.Material | THREE.Material[] };
  if (anyObj.geometry) anyObj.geometry.dispose();
  if (anyObj.material) {
    if (Array.isArray(anyObj.material)) anyObj.material.forEach((m) => m.dispose());
    else anyObj.material.dispose();
  }
}

function clearScene(scene: THREE.Scene) {
  while (scene.children.length > 0) {
    const child = scene.children[0];
    child.traverse(disposeObject);
    scene.remove(child);
  }
}

function setupStudioScene(scene: THREE.Scene, showGrid: boolean) {
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const key = new THREE.DirectionalLight(0xfff4e0, 1.35);
  key.position.set(7, 11, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x88bbff, 0.55);
  rim.position.set(-8, 4, -6);
  scene.add(rim);
  if (showGrid) {
    const grid = new THREE.GridHelper(16, 16, new THREE.Color(S.dim), new THREE.Color(S.pale));
    grid.position.y = -0.02;
    const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
    mats.forEach((m) => { m.transparent = true; m.opacity = 0.32; });
    scene.add(grid);
  }
}

/** Deterministic Three.js 3D viewport driven by Remotion time (`Now` context). Runs on GPU when `--gl=vulkan` / `--gl=angle`. */
export const Scene3D: React.FC<Scene3DProps> = ({
  x,
  y,
  w,
  h,
  o = 1,
  camera: camPos = [6, 4.8, 7.5],
  lookAt = [0, 0.4, 0],
  fov = 42,
  grid = true,
  bg,
  labels = [],
  overlapOk,
  build,
}) => {
  const t = React.useContext(Now);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  const cw = Math.max(1, w - 8), ch = Math.max(1, h - 8);
  const cam = new THREE.PerspectiveCamera(fov, cw / ch, 0.1, 100);
  cam.position.set(...camPos);
  cam.lookAt(...lookAt);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const projected = labels
    .filter((l) => (l.o ?? 1) > 0.02)
    .map((l) => {
      const v = new THREE.Vector3(...l.at).project(cam);
      return { left: (v.x * 0.5 + 0.5) * cw, top: (-v.y * 0.5 + 0.5) * ch, text: l.text, sub: l.sub, color: l.color, o: l.o ?? 1 };
    });

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!rendererRef.current) {
      rendererRef.current = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      rendererRef.current.setPixelRatio(1);
    }
    const renderer = rendererRef.current;
    renderer.setSize(cw, ch, false);

    if (!sceneRef.current) sceneRef.current = new THREE.Scene();
    const scene = sceneRef.current;
    clearScene(scene);

    scene.background = bg ? new THREE.Color(bg) : null;
    setupStudioScene(scene, grid);
    build(scene, t, cam);
    renderer.render(scene, cam);
  });

  useLayoutEffect(() => {
    return () => {
      if (sceneRef.current) clearScene(sceneRef.current);
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
    };
  }, []);

  return (
    <div
      data-ui="card"
      data-scene3d="true"
      data-container="true"
      data-overlap={overlapOk ? "ok" : undefined}
      style={{
        position: x !== undefined || y !== undefined ? "absolute" : "relative",
        left: x,
        top: y,
        width: w,
        height: h,
        flexShrink: 0,
        opacity: o,
        boxSizing: "border-box",
        borderRadius: 18,
        border: `4px solid ${S.ink}`,
        background: bg ?? S.card,
        overflow: "hidden",
      }}
    >
      <canvas ref={canvasRef} width={cw} height={ch} style={{ width: "100%", height: "100%", display: "block" }} />
      {projected.map((p, i) => (
        <div
          key={i}
          data-ui="scene3d-label"
          style={{
            position: "absolute",
            left: p.left,
            top: p.top,
            transform: "translate(-50%, -50%)",
            opacity: p.o,
            padding: "5px 12px",
            borderRadius: 10,
            border: `3px solid ${p.color ?? S.ink}`,
            background: S.bg,
            color: S.ink,
            fontSize: 20,
            fontWeight: 700,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          }}
        >
          <span>{p.text}</span>
          {p.sub && <span style={{ marginLeft: 8, color: p.color ?? S.yellowInk, fontWeight: 600 }}>{p.sub}</span>}
        </div>
      ))}
    </div>
  );
};

/** Smooth deterministic camera orbit around `center` as `t` advances. */
export const orbitCamera = (t: number, { center = [0, 0.4, 0] as Vec3, radius = 8.5, height = 4.6, speed = 0.25, angle0 = 0.7 } = {}): Vec3 => [
  center[0] + radius * Math.cos(angle0 + t * speed),
  center[1] + height,
  center[2] + radius * Math.sin(angle0 + t * speed),
];

/** Crisp-edged 3D box/slab with outline edges so 3D geometry matches the clean vector aesthetic. */
export function addBlock(
  parent: THREE.Object3D,
  { pos = [0, 0, 0] as Vec3, size = [1, 1, 1] as Vec3, color = S.blue, edge = S.ink, opacity = 1, rot = [0, 0, 0] as Vec3 }
) {
  const geo = new THREE.BoxGeometry(...size);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.08, transparent: opacity < 1, opacity });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  if (edge) {
    const lineMat = new THREE.LineBasicMaterial({ color: edge, transparent: opacity < 1, opacity: Math.min(1, opacity + 0.15) });
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat));
  }
  parent.add(mesh);
  return mesh;
}

/** 3D cube/tensor/device-mesh lattice (`nx × ny × nz`), great for TP×PP×DP GPU meshes, CUDA blocks, or KV pages. */
export function addGrid3D(
  parent: THREE.Object3D,
  {
    origin = [0, 0, 0] as Vec3,
    counts = [4, 2, 2] as [number, number, number],
    size = 0.72,
    gap = 0.18,
    cell = () => ({}),
  }: {
    origin?: Vec3;
    counts?: [number, number, number];
    size?: number;
    gap?: number;
    cell?: (ix: number, iy: number, iz: number) => { color?: string; active?: boolean; dim?: boolean; o?: number } | null;
  }
) {
  const [nx, ny, nz] = counts, step = size + gap;
  const cx = ((nx - 1) * step) / 2, cy = ((ny - 1) * step) / 2, cz = ((nz - 1) * step) / 2;
  for (let ix = 0; ix < nx; ix++) {
    for (let iy = 0; iy < ny; iy++) {
      for (let iz = 0; iz < nz; iz++) {
        const cfg = cell(ix, iy, iz);
        if (!cfg) continue;
        const opacity = (cfg.dim ? 0.25 : 1) * (cfg.o ?? 1);
        if (opacity <= 0.02) continue;
        addBlock(parent, {
          pos: [origin[0] + ix * step - cx, origin[1] + iy * step - cy, origin[2] + iz * step - cz],
          size: [size, size, size],
          color: cfg.color ?? (cfg.active ? S.yellow : S.blue),
          edge: cfg.active ? S.yellow : S.ink,
          opacity,
        });
      }
    }
  }
}

/** Stylized 3D hardware & system objects: `"server"`, `"gpu"`, `"router"`, `"db"`, `"laptop"`, `"layer"`. */
export function addNode3D(
  parent: THREE.Object3D,
  { pos = [0, 0, 0] as Vec3, kind, color = S.blue, active = false, s = 1, rotY = 0 }: { pos?: Vec3; kind: "server" | "gpu" | "router" | "db" | "laptop" | "layer"; color?: string; active?: boolean; s?: number; rotY?: number }
) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.y = rotY;
  g.scale.setScalar(s);
  const accent = active ? S.yellow : S.green;

  if (kind === "server") {
    addBlock(g, { pos: [0, 1.0, 0], size: [1.3, 2.0, 1.1], color });
    [-0.5, 0, 0.5].forEach((by) => {
      addBlock(g, { pos: [0, 1.0 + by, 0.58], size: [1.05, 0.34, 0.08], color: S.card });
      addBlock(g, { pos: [-0.36, 1.0 + by, 0.64], size: [0.12, 0.12, 0.05], color: accent, edge: "" });
    });
  } else if (kind === "gpu") {
    addBlock(g, { pos: [0, 0.25, 0], size: [2.4, 0.36, 1.5], color: S.pale });
    addBlock(g, { pos: [-0.25, 0.62, 0], size: [1.1, 0.38, 0.95], color });
    [-0.35, 0.35].forEach((hz) => addBlock(g, { pos: [0.68, 0.66, hz], size: [0.44, 0.46, 0.44], color: S.yellow }));
  } else if (kind === "router") {
    addBlock(g, { pos: [0, 0.32, 0], size: [1.6, 0.45, 1.3], color });
    [-0.45, -0.15, 0.15, 0.45].forEach((px) => addBlock(g, { pos: [px, 0.32, 0.67], size: [0.14, 0.14, 0.06], color: accent, edge: "" }));
  } else if (kind === "db") {
    [0.28, 0.72, 1.16].forEach((cy, idx) => {
      const geo = new THREE.CylinderGeometry(0.75, 0.75, 0.36, 28);
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: idx === 2 ? S.pale : color, roughness: 0.4 }));
      mesh.position.y = cy;
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: S.ink })));
      g.add(mesh);
    });
  } else if (kind === "laptop") {
    addBlock(g, { pos: [0, 0.06, 0.25], size: [1.4, 0.1, 1.0], color: S.dim });
    addBlock(g, { pos: [0, 0.56, -0.28], size: [1.4, 0.95, 0.08], color, rot: [-0.22, 0, 0] });
    addBlock(g, { pos: [0, 0.56, -0.23], size: [1.22, 0.78, 0.02], color: S.card, rot: [-0.22, 0, 0], edge: "" });
  } else {
    addBlock(g, { pos: [0, 0.15, 0], size: [2.6, 0.22, 1.8], color, opacity: 0.88 });
  }

  parent.add(g);
  return g;
}

/** 3D arrow connecting `from` to `to`, with `progress` (0..1) growth animation. */
export function addArrow3D(
  parent: THREE.Object3D,
  { from, to, color = S.yellow, radius = 0.055, progress = 1 }: { from: Vec3; to: Vec3; color?: string; radius?: number; progress?: number }
) {
  if (progress <= 0.02) return null;
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const fullDir = b.clone().sub(a), len = fullDir.length();
  if (len < 0.05) return null;
  const tip = a.clone().addScaledVector(fullDir, Math.min(1, progress));
  const curLen = tip.distanceTo(a);
  const headLen = Math.min(0.35, curLen * 0.4);
  const shaftLen = Math.max(0.01, curLen - headLen);
  const dir = tip.clone().sub(a).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35 });

  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 14), mat);
  shaft.position.copy(a).addScaledVector(dir, shaftLen / 2);
  shaft.quaternion.copy(quat);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.5, headLen, 16), mat.clone());
  cone.position.copy(a).addScaledVector(dir, shaftLen + headLen / 2);
  cone.quaternion.copy(quat);
  g.add(shaft, cone);
  parent.add(g);
  return g;
}

/** Glowing data packet sphere traveling along straight or parabolic (`arc`) 3D path (`progress` 0..1). */
export function addPacket3D(
  parent: THREE.Object3D,
  { from, to, progress, color = S.yellow, radius = 0.16, arc = 0.6 }: { from: Vec3; to: Vec3; progress: number; color?: string; radius?: number; arc?: number }
) {
  const p = Math.max(0, Math.min(1, progress));
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const pos = a.clone().lerp(b, p);
  pos.y += Math.sin(p * Math.PI) * arc;
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 20, 16),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.25 })
  );
  mesh.position.copy(pos);
  parent.add(mesh);
  return mesh;
}

/** 3D water / atomic molecule cluster (red central oxygen + two angled hydrogens with bond sticks). */
export function addMolecule3D(
  parent: THREE.Object3D,
  { pos = [0, 0, 0] as Vec3, rot = [0, 0, 0] as Vec3, s = 1 }: { pos?: Vec3; rot?: Vec3; s?: number }
) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  g.scale.setScalar(s);
  const ox = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshStandardMaterial({ color: S.red, roughness: 0.35 }));
  g.add(ox);
  const hMat = new THREE.MeshStandardMaterial({ color: S.card, roughness: 0.3 });
  const bMat = new THREE.MeshStandardMaterial({ color: S.dim, roughness: 0.5 });
  const angle = (52.25 * Math.PI) / 180;
  [-1, 1].forEach((side) => {
    const dir = new THREE.Vector3(side * Math.sin(angle), Math.cos(angle), 0).normalize();
    const hp = dir.clone().multiplyScalar(0.74);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), hMat.clone());
    h.position.copy(hp);
    const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.65, 10), bMat.clone());
    bond.position.copy(dir).multiplyScalar(0.36);
    bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(h, bond);
  });
  parent.add(g);
  return g;
}

/** 3D X/Y/Z coordinate axes with arrow tips for vectors, tensor dimensions, and loss landscapes. */
export function addAxes3D(
  parent: THREE.Object3D,
  { origin = [0, 0, 0] as Vec3, len = 2.6, radius = 0.035 }: { origin?: Vec3; len?: number; radius?: number } = {}
) {
  const axes: [Vec3, string][] = [
    [[origin[0] + len, origin[1], origin[2]], S.red],
    [[origin[0], origin[1] + len, origin[2]], S.green],
    [[origin[0], origin[1], origin[2] + len], S.blue],
  ];
  axes.forEach(([to, color]) => addArrow3D(parent, { from: origin, to, color, radius }));
}
