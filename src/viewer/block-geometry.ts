import type * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { ProductModelKind, ThreeModule, ViewerDisplayMode } from "../types";
import { getConcreteTextureKit } from "./concrete-textures";

type BlockProfile = {
  shell: number;
  end: number;
  web: number;
  baseThickness: number;
  cornerRadius: number;
  chamferedHoles: boolean;
  endRecess: boolean;
};

type BuildSceneResult = {
  modelGroup: THREE.Group;
  dimensionsGroup: THREE.Group;
  groundY: number;
};

const BLOCK_LENGTH = 3.9;
const BLOCK_HEIGHT = 1.9;
const MORTAR_JOINT = 0.1;
const BEVEL_THICKNESS = 0.022;
const BEVEL_SIZE = 0.018;
const CONCRETE_TILE_SCALE = 2.0;

export function buildProductAssembly(
  THREE: ThreeModule,
  kind: ProductModelKind,
  widthCm: number,
  mode: ViewerDisplayMode,
  maxAnisotropy = 4,
): BuildSceneResult {
  const textures = getConcreteTextureKit(THREE, maxAnisotropy);
  const concreteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1.0,
    metalness: 0.02,
    map: textures.map,
    normalMap: textures.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: textures.roughnessMap,
    vertexColors: true,
  });

  const depth = widthCm / 10;
  const modelGroup = new THREE.Group();
  let groundY = -BLOCK_HEIGHT / 2;

  if (mode === "single") {
    const geometry = createPieceGeometry(THREE, kind, widthCm, BLOCK_LENGTH);
    const mesh = new THREE.Mesh(geometry, concreteMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    modelGroup.add(mesh);
  } else {
    groundY = buildWallAssembly(THREE, modelGroup, concreteMaterial, kind, widthCm);
  }

  const dimensionsGroup =
    mode === "single"
      ? buildSingleDimensions(THREE, BLOCK_LENGTH, BLOCK_HEIGHT, depth, widthCm)
      : buildWallDimensions(THREE, kind, widthCm, groundY);

  return { modelGroup, dimensionsGroup, groundY };
}

export function createContactShadowDisc(THREE: ThreeModule): THREE.Mesh {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48,
    );
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.44)");
    gradient.addColorStop(0.55, "rgba(0, 0, 0, 0.16)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  const shadowGeo = new THREE.PlaneGeometry(5.6, 3.6);
  shadowGeo.rotateX(-Math.PI / 2);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(shadowGeo, shadowMat);
  mesh.position.y = -0.945;
  return mesh;
}

export function createStudioFloorGrid(THREE: ThreeModule): THREE.Mesh {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Subtle radial lit studio stage pad so through-holes clearly contrast against the floor
    const glow = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48,
    );
    glow.addColorStop(0, "rgba(255, 255, 255, 0.13)");
    glow.addColorStop(0.55, "rgba(255, 255, 255, 0.05)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Crisp architectural drafting grid faded radially at the edges
    const step = 32;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let p = 0; p <= size; p += step) {
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
    }
    ctx.stroke();

    // Soft radial alpha mask so the grid dissolves smoothly into the studio background
    ctx.globalCompositeOperation = "destination-in";
    const mask = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.16,
      size / 2,
      size / 2,
      size * 0.49,
    );
    mask.addColorStop(0, "rgba(255, 255, 255, 1)");
    mask.addColorStop(0.7, "rgba(255, 255, 255, 0.55)");
    mask.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(11, 11);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -0.952;
  return mesh;
}

export function disposeGroup(THREE: ThreeModule, group: THREE.Group): void {
  const disposedMaterials = new Set<THREE.Material>();
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedTextures = new Set<THREE.Texture>();

  group.traverse((child) => {
    if (
      child instanceof THREE.Mesh ||
      child instanceof THREE.LineSegments ||
      child instanceof THREE.Line ||
      child instanceof THREE.Sprite
    ) {
      if ("geometry" in child && child.geometry && !disposedGeometries.has(child.geometry)) {
        child.geometry.dispose();
        disposedGeometries.add(child.geometry);
      }

      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => {
        if (!material || disposedMaterials.has(material)) {
          return;
        }
        // Dispose per-sprite dynamic canvas textures (keep shared concrete textures cached)
        if (child instanceof THREE.Sprite && material instanceof THREE.SpriteMaterial && material.map) {
          if (!disposedTextures.has(material.map)) {
            material.map.dispose();
            disposedTextures.add(material.map);
          }
        }
        material.dispose();
        disposedMaterials.add(material);
      });
    }
  });
}

function createPieceGeometry(
  THREE: ThreeModule,
  kind: ProductModelKind,
  widthCm: number,
  length: number,
): THREE.BufferGeometry {
  const depth = widthCm / 10;
  const profile = getBlockProfile(kind, widthCm);

  if (kind === "canaleta") {
    return buildCanaletaGeometry(THREE, length, BLOCK_HEIGHT, depth, widthCm);
  }

  const openingCount = getBlockOpeningCount(kind, widthCm, length);
  return buildHollowBlockGeometry(THREE, {
    length,
    height: BLOCK_HEIGHT,
    depth,
    structural: kind === "estrutural",
    openingCount,
    profile,
  });
}

function buildHollowBlockGeometry(
  THREE: ThreeModule,
  options: {
    length: number;
    height: number;
    depth: number;
    structural: boolean;
    openingCount: number;
    profile: BlockProfile;
  },
): THREE.BufferGeometry {
  const { length, height, depth, structural, openingCount, profile } = options;
  const outerShape = createBlockOuterShape(
    THREE,
    length - BEVEL_SIZE * 2,
    depth - BEVEL_SIZE * 2,
    profile.endRecess,
    structural ? 0.045 : 0.032,
  );

  // Add realistic molded cavities (rounded or structural chamfered)
  const holeDepth = Math.max(depth - profile.shell * 2 + BEVEL_SIZE * 2, 0.22);
  const clearLength = Math.max(
    length - profile.end * 2 - profile.web * Math.max(openingCount - 1, 0),
    0.45,
  );
  const holeLength = clearLength / openingCount + BEVEL_SIZE * 2;

  for (let i = 0; i < openingCount; i += 1) {
    const rawHoleLen = clearLength / openingCount;
    const cx = -length / 2 + profile.end + rawHoleLen / 2 + i * (rawHoleLen + profile.web);
    const holePath = profile.chamferedHoles
      ? createChamferedHolePath(THREE, cx, 0, holeLength, holeDepth, profile.cornerRadius)
      : createRoundedHolePath(THREE, cx, 0, holeLength, holeDepth, profile.cornerRadius);
    outerShape.holes.push(holePath);
  }

  const shellGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: height - BEVEL_THICKNESS * 2,
    steps: 1,
    curveSegments: 10,
    bevelEnabled: true,
    bevelThickness: BEVEL_THICKNESS,
    bevelSize: BEVEL_SIZE,
    bevelSegments: 2,
  });

  shellGeo.rotateX(-Math.PI / 2);
  shellGeo.center();

  let finalGeo: THREE.BufferGeometry = normalizeGeometryForMerge(shellGeo);

  // Vedação blocks have a closed molded bottom face inside the outer walls (seamless exterior)
  if (!structural && profile.baseThickness > 0) {
    const insetX = profile.endRecess ? 0.12 : 0.06;
    const insetZ = 0.06;
    const baseWidth = Math.max(length - insetX * 2, 0.5);
    const baseDepth = Math.max(depth - insetZ * 2, 0.25);

    const baseGeo = new THREE.BoxGeometry(baseWidth, profile.baseThickness, baseDepth);
    baseGeo.translate(0, -height / 2 + profile.baseThickness / 2 + 0.008, 0);

    const normalizedBase = normalizeGeometryForMerge(baseGeo);
    const merged = mergeGeometries([finalGeo, normalizedBase], false);
    finalGeo.dispose();
    normalizedBase.dispose();
    if (merged) {
      finalGeo = merged;
    }
  }

  finalGeo.computeVertexNormals();
  applyBoxProjectedUVs(THREE, finalGeo, CONCRETE_TILE_SCALE);
  applyBlockVertexAO(THREE, finalGeo, {
    length,
    height,
    depth,
    structural,
    profile,
  });

  return finalGeo;
}

function buildCanaletaGeometry(
  THREE: ThreeModule,
  length: number,
  height: number,
  depth: number,
  widthCm: number,
): THREE.BufferGeometry {
  const oh = depth / 2 - BEVEL_SIZE;
  const bottomY = -height / 2 + BEVEL_SIZE;
  const topY = height / 2 - BEVEL_SIZE;

  // Faithful U-profile from real factory photos: subtly thicker lower walls tapering gently toward top rim
  const shellTop = widthCm >= 19 ? 0.2 : 0.16;
  const shellLower = widthCm >= 19 ? 0.26 : 0.21;
  const baseThick = widthCm >= 19 ? 0.31 : 0.27;

  const ihTop = Math.max(oh - shellTop, 0.22);
  const ihLower = Math.max(oh - shellLower, 0.18);
  const troughBottomY = bottomY + baseThick;
  const curveRadius = Math.min(ihLower, (topY - troughBottomY) * 0.42);
  const arcCenterY = troughBottomY + curveRadius;

  const shape = new THREE.Shape();
  shape.moveTo(-oh, bottomY);
  shape.lineTo(oh, bottomY);
  shape.lineTo(oh, topY);
  shape.lineTo(ihTop, topY);
  shape.lineTo(ihLower, arcCenterY);
  shape.absellipse(0, arcCenterY, ihLower, curveRadius, 0, Math.PI, true, 0);
  shape.lineTo(-ihTop, topY);
  shape.lineTo(-oh, topY);
  shape.closePath();

  const rawGeo = new THREE.ExtrudeGeometry(shape, {
    depth: length - BEVEL_THICKNESS * 2,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: BEVEL_THICKNESS,
    bevelSize: BEVEL_SIZE,
    bevelSegments: 2,
    curveSegments: 24,
  });

  rawGeo.rotateY(Math.PI / 2);
  rawGeo.center();

  const geometry = normalizeGeometryForMerge(rawGeo);
  geometry.computeVertexNormals();
  applyBoxProjectedUVs(THREE, geometry, CONCRETE_TILE_SCALE);
  applyCanaletaVertexAO(THREE, geometry, { height, depth, shellTop, baseThick });

  return geometry;
}

function buildWallAssembly(
  THREE: ThreeModule,
  group: THREE.Group,
  concreteMaterial: THREE.MeshStandardMaterial,
  kind: ProductModelKind,
  widthCm: number,
): number {
  const depth = widthCm / 10;
  const mortarMat = new THREE.MeshStandardMaterial({
    color: 0x6f7276,
    roughness: 0.96,
    metalness: 0.0,
  });

  const stepX = BLOCK_LENGTH + MORTAR_JOINT;
  const stepY = BLOCK_HEIGHT + MORTAR_JOINT;
  const bottomRowY = -stepY / 2;
  const topRowY = stepY / 2;
  const groundY = bottomRowY - BLOCK_HEIGHT / 2;

  if (kind === "canaleta") {
    // Running-bond (amarração) masonry: 2 full blocks below, 1 centered full canaleta + 2 half canaletas above
    const baseBlockKind: ProductModelKind = "estrutural";
    const baseBlockGeo = createPieceGeometry(THREE, baseBlockKind, widthCm, BLOCK_LENGTH);
    const fullCanaletaGeo = createPieceGeometry(THREE, "canaleta", widthCm, BLOCK_LENGTH);
    const halfLength = (BLOCK_LENGTH - MORTAR_JOINT) / 2;
    const halfCanaletaGeo = createPieceGeometry(THREE, "canaleta", widthCm, halfLength);

    [-stepX / 2, stepX / 2].forEach((xPos) => {
      const baseMesh = new THREE.Mesh(baseBlockGeo, concreteMaterial);
      baseMesh.position.set(xPos, bottomRowY, 0);
      baseMesh.castShadow = true;
      baseMesh.receiveShadow = true;
      group.add(baseMesh);
    });

    // Centered full canaleta straddling the bottom mortar joint (amarração correta)
    const centerCanaleta = new THREE.Mesh(fullCanaletaGeo, concreteMaterial);
    centerCanaleta.position.set(0, topRowY, 0);
    centerCanaleta.castShadow = true;
    centerCanaleta.receiveShadow = true;
    group.add(centerCanaleta);

    const halfOffsetX = BLOCK_LENGTH / 2 + MORTAR_JOINT + halfLength / 2;
    [-halfOffsetX, halfOffsetX].forEach((xPos) => {
      const halfCanaleta = new THREE.Mesh(halfCanaletaGeo, concreteMaterial);
      halfCanaleta.position.set(xPos, topRowY, 0);
      halfCanaleta.castShadow = true;
      halfCanaleta.receiveShadow = true;
      group.add(halfCanaleta);
    });

    // Recessed horizontal mortar bed
    const totalWallLen = BLOCK_LENGTH * 2 + MORTAR_JOINT;
    const bedGeo = new THREE.BoxGeometry(totalWallLen - 0.08, MORTAR_JOINT + 0.01, depth - 0.08);
    const bedMesh = new THREE.Mesh(bedGeo, mortarMat);
    bedMesh.position.set(0, 0, 0);
    bedMesh.receiveShadow = true;
    group.add(bedMesh);

    // Bottom course vertical mortar joint (center, x = 0)
    const vJointGeo = new THREE.BoxGeometry(MORTAR_JOINT + 0.01, BLOCK_HEIGHT - 0.04, depth - 0.08);
    const bottomJoint = new THREE.Mesh(vJointGeo, mortarMat);
    bottomJoint.position.set(0, bottomRowY, 0);
    bottomJoint.receiveShadow = true;
    group.add(bottomJoint);

    // Top course staggered U-shaped vertical mortar joints at x = ±(BLOCK_LENGTH/2 + MORTAR_JOINT/2)
    const wallMortarThick = widthCm >= 19 ? 0.19 : 0.15;
    const sideJointGeo = new THREE.BoxGeometry(MORTAR_JOINT + 0.01, BLOCK_HEIGHT - 0.06, wallMortarThick);
    const baseMortarGeo = new THREE.BoxGeometry(MORTAR_JOINT + 0.01, 0.24, depth - 0.08);
    const sideOffsetZ = depth / 2 - wallMortarThick / 2 - 0.03;
    const topJointXs = [-(BLOCK_LENGTH / 2 + MORTAR_JOINT / 2), BLOCK_LENGTH / 2 + MORTAR_JOINT / 2];

    topJointXs.forEach((jointX) => {
      [-sideOffsetZ, sideOffsetZ].forEach((zPos) => {
        const sideJoint = new THREE.Mesh(sideJointGeo, mortarMat);
        sideJoint.position.set(jointX, topRowY, zPos);
        sideJoint.receiveShadow = true;
        group.add(sideJoint);
      });
      const baseJoint = new THREE.Mesh(baseMortarGeo, mortarMat);
      baseJoint.position.set(jointX, topRowY - BLOCK_HEIGHT / 2 + 0.13, 0);
      baseJoint.receiveShadow = true;
      group.add(baseJoint);
    });

    // Two realistic steel rebar bars resting inside the U-trough
    const rebarMat = new THREE.MeshStandardMaterial({
      color: 0x52575e,
      roughness: 0.44,
      metalness: 0.78,
    });
    const rebarLen = totalWallLen + 0.75;
    const rebarRadius = 0.055;
    const rebarGeo = new THREE.CylinderGeometry(rebarRadius, rebarRadius, rebarLen, 14);
    rebarGeo.rotateZ(Math.PI / 2);

    const barOffsetZ = widthCm >= 19 ? 0.28 : 0.19;
    const barY = topRowY - BLOCK_HEIGHT / 2 + (widthCm >= 19 ? 0.56 : 0.52);

    [-barOffsetZ, barOffsetZ].forEach((zPos) => {
      const bar = new THREE.Mesh(rebarGeo, rebarMat);
      bar.position.set(0, barY, zPos);
      bar.castShadow = true;
      group.add(bar);
    });

    // Subtle transverse tie wires holding the two bars spaced
    const tieGeo = new THREE.CylinderGeometry(0.025, 0.025, barOffsetZ * 2 + 0.14, 10);
    tieGeo.rotateX(Math.PI / 2);
    [-2.4, 0, 2.4].forEach((xPos) => {
      const tie = new THREE.Mesh(tieGeo, rebarMat);
      tie.position.set(xPos, barY - 0.05, 0);
      group.add(tie);
    });

    return groundY;
  }

  // Running-bond masonry sample (2 full blocks below + 1 centered full + 2 half blocks above)
  const fullGeo = createPieceGeometry(THREE, kind, widthCm, BLOCK_LENGTH);
  const halfLength = (BLOCK_LENGTH - MORTAR_JOINT) / 2;
  const halfGeo = createPieceGeometry(THREE, kind, widthCm, halfLength);

  [-stepX / 2, stepX / 2].forEach((xPos) => {
    const mesh = new THREE.Mesh(fullGeo, concreteMaterial);
    mesh.position.set(xPos, bottomRowY, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  const topCenter = new THREE.Mesh(fullGeo, concreteMaterial);
  topCenter.position.set(0, topRowY, 0);
  topCenter.castShadow = true;
  topCenter.receiveShadow = true;
  group.add(topCenter);

  const halfOffsetX = BLOCK_LENGTH / 2 + MORTAR_JOINT + halfLength / 2;
  [-halfOffsetX, halfOffsetX].forEach((xPos) => {
    const halfMesh = new THREE.Mesh(halfGeo, concreteMaterial);
    halfMesh.position.set(xPos, topRowY, 0);
    halfMesh.castShadow = true;
    halfMesh.receiveShadow = true;
    group.add(halfMesh);
  });

  // Recessed mortar bed + staggered vertical joints
  const totalWallLen = BLOCK_LENGTH * 2 + MORTAR_JOINT;
  const bedGeo = new THREE.BoxGeometry(totalWallLen - 0.08, MORTAR_JOINT + 0.01, depth - 0.08);
  const bedMesh = new THREE.Mesh(bedGeo, mortarMat);
  bedMesh.position.set(0, 0, 0);
  bedMesh.receiveShadow = true;
  group.add(bedMesh);

  const vJointGeo = new THREE.BoxGeometry(MORTAR_JOINT + 0.01, BLOCK_HEIGHT - 0.04, depth - 0.08);
  const bottomJoint = new THREE.Mesh(vJointGeo, mortarMat);
  bottomJoint.position.set(0, bottomRowY, 0);
  group.add(bottomJoint);

  [-(BLOCK_LENGTH / 2 + MORTAR_JOINT / 2), BLOCK_LENGTH / 2 + MORTAR_JOINT / 2].forEach((xPos) => {
    const joint = new THREE.Mesh(vJointGeo, mortarMat);
    joint.position.set(xPos, topRowY, 0);
    group.add(joint);
  });

  return groundY;
}

function buildSingleDimensions(
  THREE: ThreeModule,
  length: number,
  height: number,
  depth: number,
  widthCm: number,
): THREE.Group {
  const group = new THREE.Group();
  const hx = length / 2;
  const hy = height / 2;
  const hz = depth / 2;
  const offset = 0.34;
  const tick = 0.09;

  const lineMat = new THREE.LineBasicMaterial({
    color: 0xe2e6ec,
    transparent: true,
    opacity: 0.78,
    depthTest: false,
    depthWrite: false,
  });
  const accentLineMat = new THREE.LineBasicMaterial({
    color: 0xd11e1e,
    transparent: true,
    opacity: 0.95,
    depthTest: false,
    depthWrite: false,
  });

  // Length (39 cm) along front-bottom edge (slightly above studio floor plane)
  const lenY = -hy + 0.02;
  const lenZ = hz + offset;
  group.add(
    createDimensionLine(
      THREE,
      new THREE.Vector3(-hx, lenY, lenZ),
      new THREE.Vector3(hx, lenY, lenZ),
      new THREE.Vector3(0, 0, tick),
      lineMat,
    ),
  );
  const lenSprite = createDimensionBadge(THREE, "39 cm", false);
  lenSprite.position.set(0, lenY, lenZ + 0.24);
  group.add(lenSprite);

  // Height (19 cm) along right-front edge
  const hX = hx + offset;
  const hZ = hz + 0.08;
  group.add(
    createDimensionLine(
      THREE,
      new THREE.Vector3(hX, -hy, hZ),
      new THREE.Vector3(hX, hy, hZ),
      new THREE.Vector3(tick, 0, 0),
      lineMat,
    ),
  );
  const hSprite = createDimensionBadge(THREE, "19 cm", false);
  hSprite.position.set(hX + 0.34, 0, hZ);
  group.add(hSprite);

  // Width (selected bitola: 9/12/14/19 cm) highlighted in brand accent along left-top edge
  const wX = -hx - offset;
  const wY = hy + 0.06;
  group.add(
    createDimensionLine(
      THREE,
      new THREE.Vector3(wX, wY, -hz),
      new THREE.Vector3(wX, wY, hz),
      new THREE.Vector3(tick, 0, 0),
      accentLineMat,
    ),
  );
  const wSprite = createDimensionBadge(THREE, `${widthCm} cm`, true);
  wSprite.position.set(wX - 0.32, wY + 0.14, 0);
  group.add(wSprite);

  return group;
}

function buildWallDimensions(
  THREE: ThreeModule,
  kind: ProductModelKind,
  widthCm: number,
  groundY: number,
): THREE.Group {
  const group = new THREE.Group();
  const depth = widthCm / 10;
  const totalLen = BLOCK_LENGTH * 2 + MORTAR_JOINT;
  const totalHeight = BLOCK_HEIGHT * 2 + MORTAR_JOINT;
  const hx = totalLen / 2;
  const hz = depth / 2;

  const lineMat = new THREE.LineBasicMaterial({
    color: 0xe2e6ec,
    transparent: true,
    opacity: 0.78,
    depthTest: false,
    depthWrite: false,
  });

  group.add(
    createDimensionLine(
      THREE,
      new THREE.Vector3(-hx, groundY + 0.03, hz + 0.45),
      new THREE.Vector3(hx, groundY + 0.03, hz + 0.45),
      new THREE.Vector3(0, 0, 0.1),
      lineMat,
    ),
  );
  const labelText =
    kind === "canaleta" ? `Canaleta ${widthCm} cm + Bloco` : `Junta 1 cm • 12,5/m²`;
  const badge = createDimensionBadge(THREE, labelText, true, 1.95);
  badge.position.set(0, groundY + 0.05, hz + 0.92);
  group.add(badge);

  const heightBadge = createDimensionBadge(THREE, `${Math.round(totalHeight * 10)} cm`, false);
  heightBadge.position.set(hx + 0.55, 0, hz + 0.1);
  group.add(heightBadge);

  return group;
}

function createDimensionLine(
  THREE: ThreeModule,
  start: THREE.Vector3,
  end: THREE.Vector3,
  tickDir: THREE.Vector3,
  material: THREE.LineBasicMaterial,
): THREE.LineSegments {
  const pts = [
    start.x,
    start.y,
    start.z,
    end.x,
    end.y,
    end.z,
    start.x - tickDir.x,
    start.y - tickDir.y,
    start.z - tickDir.z,
    start.x + tickDir.x,
    start.y + tickDir.y,
    start.z + tickDir.z,
    end.x - tickDir.x,
    end.y - tickDir.y,
    end.z - tickDir.z,
    end.x + tickDir.x,
    end.y + tickDir.y,
    end.z + tickDir.z,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const segments = new THREE.LineSegments(geo, material);
  segments.renderOrder = 15;
  return segments;
}

function createDimensionBadge(
  THREE: ThreeModule,
  text: string,
  accent: boolean,
  widthScale = 1.0,
): THREE.Sprite {
  const width = Math.round(256 * widthScale);
  const height = 84;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const r = 16;
    const pad = 6;
    const w = width - pad * 2;
    const h = height - pad * 2;

    ctx.fillStyle = accent ? "rgba(209, 30, 30, 0.94)" : "rgba(24, 27, 32, 0.9)";
    ctx.strokeStyle = accent ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.lineTo(pad + w - r, pad);
    ctx.quadraticCurveTo(pad + w, pad, pad + w, pad + r);
    ctx.lineTo(pad + w, pad + h - r);
    ctx.quadraticCurveTo(pad + w, pad + h, pad + w - r, pad + h);
    ctx.lineTo(pad + r, pad + h);
    ctx.quadraticCurveTo(pad, pad + h, pad, pad + h - r);
    ctx.lineTo(pad, pad + r);
    ctx.quadraticCurveTo(pad, pad, pad + r, pad);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${widthScale > 1.2 ? 32 : 36}px "Neulis Alt", system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, height / 2 + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.02 * widthScale, 0.36, 1);
  sprite.renderOrder = 20;
  return sprite;
}

function createBlockOuterShape(
  THREE: ThreeModule,
  length: number,
  depth: number,
  withEndRecess: boolean,
  r: number,
): THREE.Shape {
  const hx = length / 2;
  const hz = depth / 2;
  const shape = new THREE.Shape();

  if (!withEndRecess) {
    shape.moveTo(-hx + r, -hz);
    shape.lineTo(hx - r, -hz);
    shape.quadraticCurveTo(hx, -hz, hx, -hz + r);
    shape.lineTo(hx, hz - r);
    shape.quadraticCurveTo(hx, hz, hx - r, hz);
    shape.lineTo(-hx + r, hz);
    shape.quadraticCurveTo(-hx, hz, -hx, hz - r);
    shape.lineTo(-hx, -hz + r);
    shape.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
    shape.closePath();
    return shape;
  }

  // Signature vertical mortar-joint groove on both end faces of Vedação blocks
  const recessDepth = 0.055;
  const recessHalfZ = hz * 0.56;
  const ramp = 0.03;

  shape.moveTo(-hx + r, -hz);
  shape.lineTo(hx - r, -hz);
  shape.quadraticCurveTo(hx, -hz, hx, -hz + r);
  shape.lineTo(hx, -recessHalfZ - ramp);
  shape.lineTo(hx - recessDepth, -recessHalfZ);
  shape.lineTo(hx - recessDepth, recessHalfZ);
  shape.lineTo(hx, recessHalfZ + ramp);
  shape.lineTo(hx, hz - r);
  shape.quadraticCurveTo(hx, hz, hx - r, hz);
  shape.lineTo(-hx + r, hz);
  shape.quadraticCurveTo(-hx, hz, -hx, hz - r);
  shape.lineTo(-hx, recessHalfZ + ramp);
  shape.lineTo(-hx + recessDepth, recessHalfZ);
  shape.lineTo(-hx + recessDepth, -recessHalfZ);
  shape.lineTo(-hx, -recessHalfZ - ramp);
  shape.lineTo(-hx, -hz + r);
  shape.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
  shape.closePath();

  return shape;
}

function createRoundedHolePath(
  THREE: ThreeModule,
  cx: number,
  cz: number,
  w: number,
  d: number,
  radius: number,
): THREE.Path {
  const hw = w / 2;
  const hd = d / 2;
  const r = Math.min(radius, hw * 0.42, hd * 0.42);

  // Clockwise winding for interior hole
  const path = new THREE.Path();
  path.moveTo(cx - hw + r, cz - hd);
  path.quadraticCurveTo(cx - hw, cz - hd, cx - hw, cz - hd + r);
  path.lineTo(cx - hw, cz + hd - r);
  path.quadraticCurveTo(cx - hw, cz + hd, cx - hw + r, cz + hd);
  path.lineTo(cx + hw - r, cz + hd);
  path.quadraticCurveTo(cx + hw, cz + hd, cx + hw, cz + hd - r);
  path.lineTo(cx + hw, cz - hd + r);
  path.quadraticCurveTo(cx + hw, cz - hd, cx + hw - r, cz - hd);
  path.closePath();
  return path;
}

function createChamferedHolePath(
  THREE: ThreeModule,
  cx: number,
  cz: number,
  w: number,
  d: number,
  chamfer: number,
): THREE.Path {
  const hw = w / 2;
  const hd = d / 2;
  const c = Math.min(chamfer, hw * 0.36, hd * 0.36);
  const s = c * 0.25;

  // Bold beveled/octagonal cavity matching real structural 14 & 19 cm molds (clockwise)
  const path = new THREE.Path();
  path.moveTo(cx - hw + c, cz - hd);
  path.quadraticCurveTo(cx - hw + s, cz - hd + s, cx - hw, cz - hd + c);
  path.lineTo(cx - hw, cz + hd - c);
  path.quadraticCurveTo(cx - hw + s, cz + hd - s, cx - hw + c, cz + hd);
  path.lineTo(cx + hw - c, cz + hd);
  path.quadraticCurveTo(cx + hw - s, cz + hd - s, cx + hw, cz + hd - c);
  path.lineTo(cx + hw, cz - hd + c);
  path.quadraticCurveTo(cx + hw - s, cz - hd + s, cx + hw - c, cz - hd);
  path.closePath();
  return path;
}

function normalizeGeometryForMerge(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry;
  if (nonIndexed !== geometry) {
    geometry.dispose();
  }
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

function applyBoxProjectedUVs(
  THREE: ThreeModule,
  geometry: THREE.BufferGeometry,
  tileScale: number,
): void {
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(norm.getX(i));
    const ay = Math.abs(norm.getY(i));
    const az = Math.abs(norm.getZ(i));

    if (ay >= ax && ay >= az) {
      uvs[i * 2] = x / tileScale;
      uvs[i * 2 + 1] = z / tileScale;
    } else if (ax >= ay && ax >= az) {
      uvs[i * 2] = z / tileScale;
      uvs[i * 2 + 1] = y / tileScale;
    } else {
      uvs[i * 2] = x / tileScale;
      uvs[i * 2 + 1] = y / tileScale;
    }
  }

  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function applyBlockVertexAO(
  THREE: ThreeModule,
  geometry: THREE.BufferGeometry,
  options: {
    length: number;
    height: number;
    depth: number;
    structural: boolean;
    profile: BlockProfile;
  },
): void {
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  const colors = new Float32Array(pos.count * 3);

  const hx = options.length / 2;
  const hy = options.height / 2;
  const hz = options.depth / 2;
  const innerXLimit = hx - options.profile.end * 0.72;
  const innerZLimit = hz - options.profile.shell * 0.72;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = norm.getY(i);

    const normalizedY = (y + hy) / options.height; // 0 = bottom, 1 = top
    const insideCavity = Math.abs(x) < innerXLimit && Math.abs(z) < innerZLimit;

    let shade = 1.0;

    if (insideCavity && y < hy - 0.04) {
      if (options.structural) {
        // Subtle inner shade while keeping through-holes bright enough to see the floor clearly
        const distFromMid = Math.abs(normalizedY - 0.5) * 2;
        shade = 0.68 + distFromMid * 0.28;
      } else {
        // Closed-bottom cavity gets progressively deeper shade toward the concrete bottom floor
        shade = 0.56 + normalizedY * 0.42;
      }
    } else {
      // Subtle ambient ground bounce darkening near bottom edge
      shade = 0.87 + Math.min(normalizedY * 2.2, 1) * 0.13;
      // Slightly shade recessed vertical mortar grooves on Vedação end faces
      if (options.profile.endRecess && Math.abs(x) > hx - 0.08 && Math.abs(x) < hx - 0.02) {
        shade *= 0.91;
      }
      // Subtle cool top brightness boost
      if (ny > 0.7 && y > hy - 0.05) {
        shade = Math.min(1.03, shade * 1.03);
      }
    }

    colors[i * 3] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

function applyCanaletaVertexAO(
  THREE: ThreeModule,
  geometry: THREE.BufferGeometry,
  options: {
    height: number;
    depth: number;
    shellTop: number;
    baseThick: number;
  },
): void {
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  const colors = new Float32Array(pos.count * 3);

  const hy = options.height / 2;
  const hz = options.depth / 2;
  const troughZLimit = hz - options.shellTop * 0.72;

  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = norm.getY(i);
    const normalizedY = (y + hy) / options.height;

    const insideTrough = Math.abs(z) < troughZLimit && y > -hy + options.baseThick * 0.75;
    let shade = 0.88 + Math.min(normalizedY * 2.0, 1) * 0.12;

    if (insideTrough) {
      // Rich shadow falloff inside the U-channel
      const troughDepth = Math.max(0, Math.min(1, (y - (-hy + options.baseThick)) / (options.height - options.baseThick)));
      shade = 0.66 + troughDepth * 0.34;
    } else if (ny > 0.75 && y > hy - 0.05) {
      shade = 1.03;
    }

    colors[i * 3] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

function getBlockProfile(kind: ProductModelKind, widthCm: number): BlockProfile {
  if (kind === "vedacao") {
    const byWidth: Record<number, BlockProfile> = {
      9: {
        shell: 0.15,
        end: 0.22,
        web: 0.16,
        baseThickness: 0.2,
        cornerRadius: 0.08,
        chamferedHoles: false,
        endRecess: true,
      },
      14: {
        shell: 0.19,
        end: 0.25,
        web: 0.18,
        baseThickness: 0.22,
        cornerRadius: 0.12,
        chamferedHoles: false,
        endRecess: true,
      },
      19: {
        shell: 0.22,
        end: 0.26,
        web: 0.22,
        baseThickness: 0.24,
        cornerRadius: 0.14,
        chamferedHoles: false,
        endRecess: true,
      },
    };
    return byWidth[widthCm] ?? byWidth[14];
  }

  const byWidth: Record<number, BlockProfile> = {
    12: {
      shell: 0.26,
      end: 0.33,
      web: 0.27,
      baseThickness: 0,
      cornerRadius: 0.12,
      chamferedHoles: false,
      endRecess: false,
    },
    14: {
      shell: 0.3,
      end: 0.36,
      web: 0.34,
      baseThickness: 0,
      cornerRadius: 0.22,
      chamferedHoles: true,
      endRecess: false,
    },
    19: {
      shell: 0.35,
      end: 0.4,
      web: 0.38,
      baseThickness: 0,
      cornerRadius: 0.32,
      chamferedHoles: true,
      endRecess: false,
    },
  };
  return byWidth[widthCm] ?? byWidth[14];
}

function getBlockOpeningCount(kind: ProductModelKind, widthCm: number, length: number): number {
  if (length < 2.5) {
    return 1;
  }
  if (kind === "vedacao" && (widthCm === 9 || widthCm === 14)) {
    return 3;
  }
  if (kind === "estrutural" && widthCm === 12) {
    return 3;
  }
  return 2;
}
