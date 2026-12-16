import type * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { ProductModelKind, ThreeModule } from "../types";
import { getConcreteTextureKit } from "./concrete-textures";

type BlockProfile = {
  shell: number;
  end: number;
  web: number;
  baseThickness: number;
  topLip: number;
  channelRadius: number;
};

export function buildProductModel(
  THREE: ThreeModule,
  kind: ProductModelKind,
  widthCm: number,
): THREE.Group {
  const group = new THREE.Group();
  const textures = getConcreteTextureKit(THREE);
  const material = new THREE.MeshStandardMaterial({
    color: 0xd7d4cc,
    roughness: 0.94,
    metalness: 0.03,
    map: textures.map,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.04,
  });
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0x6c727c,
    transparent: true,
    opacity: 0.3,
  });

  const length = 3.9;
  const height = 1.9;
  const depth = widthCm / 10;
  const profile = getBlockProfile(kind, widthCm);
  const openingCount = getBlockOpeningCount(kind, widthCm);

  if (kind === "canaleta") {
    buildCanaleta(THREE, group, material, edgeMaterial, { length, height, depth, profile });
  } else {
    buildMergedHollowBlock(THREE, group, material, edgeMaterial, {
      length,
      height,
      depth,
      structural: kind === "estrutural",
      openingCount,
      profile,
    });
  }

  return group;
}

export function createContactShadowDisc(THREE: ThreeModule): THREE.Mesh {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.48)");
    gradient.addColorStop(0.6, "rgba(0, 0, 0, 0.2)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  const shadowGeo = new THREE.PlaneGeometry(5.2, 3.2);
  shadowGeo.rotateX(-Math.PI / 2);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(shadowGeo, shadowMat);
  mesh.position.y = -1.38;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  return mesh;
}

export function disposeGroup(THREE: ThreeModule, group: THREE.Group): void {
  const disposedMaterials = new Set<THREE.Material>();
  const disposedGeometries = new Set<THREE.BufferGeometry>();

  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      if (!disposedGeometries.has(child.geometry)) {
        child.geometry.dispose();
        disposedGeometries.add(child.geometry);
      }

      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => {
        if (!disposedMaterials.has(material)) {
          material.dispose();
          disposedMaterials.add(material);
        }
      });
    }
  });
}

function buildMergedHollowBlock(
  THREE: ThreeModule,
  group: THREE.Group,
  material: THREE.MeshStandardMaterial,
  edgeMaterial: THREE.LineBasicMaterial,
  options: {
    length: number;
    height: number;
    depth: number;
    structural: boolean;
    openingCount: number;
    profile: BlockProfile;
  },
): void {
  const { length, height, depth, structural, openingCount, profile } = options;
  const { shell, end, web, baseThickness } = profile;
  const innerDepth = Math.max(depth - shell * 2, 0.2);
  const wallHeight = Math.max(height - baseThickness, 0.3);
  const wallCenterY = structural ? 0 : baseThickness / 2;
  const clearLength = Math.max(length - end * 2, 0.8);

  const partSpecs: Array<{ size: [number, number, number]; pos: [number, number, number] }> = [];

  if (!structural && baseThickness > 0) {
    partSpecs.push({
      size: [length, baseThickness, depth],
      pos: [0, -height / 2 + baseThickness / 2, 0],
    });
  }

  partSpecs.push(
    { size: [length, wallHeight, shell], pos: [0, wallCenterY, depth / 2 - shell / 2] },
    { size: [length, wallHeight, shell], pos: [0, wallCenterY, -depth / 2 + shell / 2] },
    { size: [end, wallHeight, innerDepth], pos: [-length / 2 + end / 2, wallCenterY, 0] },
    { size: [end, wallHeight, innerDepth], pos: [length / 2 - end / 2, wallCenterY, 0] },
  );

  for (let index = 1; index < openingCount; index += 1) {
    const x = -clearLength / 2 + (clearLength / openingCount) * index;
    partSpecs.push({ size: [web, wallHeight, innerDepth], pos: [x, wallCenterY, 0] });
  }

  const parts: THREE.BufferGeometry[] = partSpecs.map(({ size, pos }) => {
    const geo = new THREE.BoxGeometry(...size);
    geo.translate(...pos);
    return geo;
  });

  const merged = mergeGeometries(parts, false);
  parts.forEach((geo) => geo.dispose());

  if (!merged) {
    return;
  }

  const mesh = new THREE.Mesh(merged, material);
  group.add(mesh);

  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(merged, 20), edgeMaterial);
  group.add(edges);
}

function buildCanaleta(
  THREE: ThreeModule,
  group: THREE.Group,
  material: THREE.MeshStandardMaterial,
  edgeMaterial: THREE.LineBasicMaterial,
  options: {
    length: number;
    height: number;
    depth: number;
    profile: BlockProfile;
  },
): void {
  const { length, height, depth, profile } = options;
  const { shell, baseThickness } = profile;
  const outerHalf = depth / 2;
  const innerHalf = Math.max(outerHalf - shell, 0.18);
  const bottomY = -height / 2;
  const topY = height / 2;
  const innerRadius = Math.min(innerHalf * 0.98, (height - baseThickness) * 0.42);
  const arcBottomY = bottomY + baseThickness;
  const arcCenterY = arcBottomY + innerRadius;

  const shape = new THREE.Shape();
  shape.moveTo(-outerHalf, bottomY);
  shape.lineTo(outerHalf, bottomY);
  shape.lineTo(outerHalf, topY);
  shape.lineTo(innerHalf, topY);
  shape.lineTo(innerHalf, arcCenterY);
  shape.absarc(0, arcCenterY, innerRadius, 0, Math.PI, true);
  shape.lineTo(-innerHalf, topY);
  shape.lineTo(-outerHalf, topY);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: false,
    curveSegments: 28,
  });

  geometry.rotateY(Math.PI / 2);
  geometry.center();

  const mesh = new THREE.Mesh(geometry, material);
  group.add(mesh);

  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 28), edgeMaterial);
  group.add(edges);
}

function getBlockProfile(kind: ProductModelKind, widthCm: number): BlockProfile {
  if (kind === "vedacao") {
    const byWidth: Record<number, Omit<BlockProfile, "channelRadius">> = {
      9: { shell: 0.16, end: 0.28, web: 0.18, baseThickness: 0.22, topLip: 0.08 },
      14: { shell: 0.18, end: 0.32, web: 0.22, baseThickness: 0.24, topLip: 0.09 },
      19: { shell: 0.22, end: 0.36, web: 0.26, baseThickness: 0.28, topLip: 0.1 },
    };

    const profile = byWidth[widthCm] ?? byWidth[14];
    return { ...profile, channelRadius: 0 };
  }

  if (kind === "estrutural") {
    const byWidth: Record<number, Omit<BlockProfile, "channelRadius">> = {
      12: { shell: 0.19, end: 0.36, web: 0.26, baseThickness: 0, topLip: 0.1 },
      14: { shell: 0.21, end: 0.38, web: 0.3, baseThickness: 0, topLip: 0.1 },
      19: { shell: 0.24, end: 0.42, web: 0.34, baseThickness: 0, topLip: 0.12 },
    };

    const profile = byWidth[widthCm] ?? byWidth[14];
    return { ...profile, channelRadius: 0 };
  }

  const byWidth: Record<number, BlockProfile> = {
    14: { shell: 0.18, end: 0, web: 0, baseThickness: 0.18, topLip: 0.08, channelRadius: 0.34 },
    19: { shell: 0.22, end: 0, web: 0, baseThickness: 0.2, topLip: 0.1, channelRadius: 0.48 },
  };

  return byWidth[widthCm] ?? byWidth[14];
}

function getBlockOpeningCount(kind: ProductModelKind, widthCm: number): number {
  if (kind === "vedacao" && (widthCm === 9 || widthCm === 14)) {
    return 3;
  }

  if (kind === "estrutural" && widthCm === 12) {
    return 3;
  }

  return 2;
}
