import type { ConcreteTextureKit, ThreeModule } from "../types";

let cachedTextureKit: ConcreteTextureKit | null = null;

export function getConcreteTextureKit(THREE: ThreeModule): ConcreteTextureKit {
  if (cachedTextureKit) {
    return cachedTextureKit;
  }

  const size = 256;
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = size;
  baseCanvas.height = size;
  const baseCtx = baseCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d");

  if (!baseCtx || !roughCtx || !bumpCtx) {
    throw new Error("Não foi possível gerar a textura de concreto.");
  }

  baseCtx.fillStyle = "#d3d0c8";
  baseCtx.fillRect(0, 0, size, size);
  roughCtx.fillStyle = "#d9d9d9";
  roughCtx.fillRect(0, 0, size, size);
  bumpCtx.fillStyle = "#767676";
  bumpCtx.fillRect(0, 0, size, size);

  for (let index = 0; index < 2400; index += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const grain = Math.random() * 10 + 3;
    const alpha = Math.random() * 0.12 + 0.03;

    baseCtx.fillStyle = `rgba(${145 + Math.random() * 40}, ${145 + Math.random() * 40}, ${145 + Math.random() * 40}, ${alpha})`;
    baseCtx.beginPath();
    baseCtx.arc(x, y, grain * 0.35, 0, Math.PI * 2);
    baseCtx.fill();

    roughCtx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.18 + 0.04})`;
    roughCtx.beginPath();
    roughCtx.arc(x, y, grain * 0.32, 0, Math.PI * 2);
    roughCtx.fill();

    bumpCtx.fillStyle = `rgba(255,255,255,${Math.random() * 0.18})`;
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, grain * 0.26, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  for (let line = 0; line < 18; line += 1) {
    const y = (line / 18) * size + Math.random() * 4;
    baseCtx.fillStyle = "rgba(255,255,255,0.018)";
    baseCtx.fillRect(0, y, size, 1.5);
    bumpCtx.fillStyle = "rgba(0,0,0,0.06)";
    bumpCtx.fillRect(0, y, size, 1);
  }

  const map = new THREE.CanvasTexture(baseCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  [map, roughnessMap, bumpMap].forEach((texture) => {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1.8, 1.2);
  });

  cachedTextureKit = { map, roughnessMap, bumpMap };
  return cachedTextureKit;
}
