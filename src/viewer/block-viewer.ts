import type * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { clamp } from "../lib/calculator-math";
import type { ProductModelKind, ThreeModule, ViewerDisplayMode } from "../types";
import {
  buildProductAssembly,
  createContactShadowDisc,
  createStudioFloorGrid,
  disposeGroup,
} from "./block-geometry";

const BASE_SPIN_RAD_PER_SEC = 0.2;
const DEFAULT_SINGLE_AZIMUTH = 0.66;
const DEFAULT_SINGLE_ELEVATION = 0.54;
const DEFAULT_SINGLE_DISTANCE = 7.45;
const DEFAULT_WALL_AZIMUTH = 0.56;
const DEFAULT_WALL_ELEVATION = 0.42;
const DEFAULT_CANALETA_WALL_ELEVATION = 0.66;
const DEFAULT_WALL_DISTANCE = 12.2;

export class BlockViewer {
  private host: HTMLElement | null;
  private three: ThreeModule | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private timer: THREE.Timer | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private assemblyRoot: THREE.Group | null = null;
  private modelGroup: THREE.Group | null = null;
  private dimensionsGroup: THREE.Group | null = null;
  private shadowCatcher: THREE.Mesh | null = null;
  private contactShadow: THREE.Mesh | null = null;
  private floorGrid: THREE.Mesh | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private running = false;
  private isDragging = false;
  private activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDistance = 0;
  private dragOrigin = { x: 0, y: 0 };

  private currentKind: ProductModelKind = "vedacao";
  private currentWidthCm = 14;
  private displayMode: ViewerDisplayMode = "single";
  private showDimensions = true;

  private targetAzimuth = DEFAULT_SINGLE_AZIMUTH;
  private currentAzimuth = DEFAULT_SINGLE_AZIMUTH;
  private targetElevation = DEFAULT_SINGLE_ELEVATION;
  private currentElevation = DEFAULT_SINGLE_ELEVATION;
  private targetDistance = DEFAULT_SINGLE_DISTANCE;
  private currentDistance = DEFAULT_SINGLE_DISTANCE;
  private autoSpinEnabled = true;

  constructor(host: HTMLElement | null) {
    this.host = host;

    if (typeof window !== "undefined") {
      this.autoSpinEnabled = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && this.running) {
          this.renderer?.setAnimationLoop(null);
        } else if (!document.hidden && this.running) {
          this.startLoop();
        }
      });
    }
  }

  getDisplayMode(): ViewerDisplayMode {
    return this.displayMode;
  }

  getShowDimensions(): boolean {
    return this.showDimensions;
  }

  resetOrientation(snap = false): void {
    const isWall = this.displayMode === "wall";
    const wallElevation =
      this.currentKind === "canaleta" ? DEFAULT_CANALETA_WALL_ELEVATION : DEFAULT_WALL_ELEVATION;
    this.targetAzimuth = isWall ? DEFAULT_WALL_AZIMUTH : DEFAULT_SINGLE_AZIMUTH;
    this.targetElevation = isWall ? wallElevation : DEFAULT_SINGLE_ELEVATION;
    this.targetDistance = isWall ? DEFAULT_WALL_DISTANCE : DEFAULT_SINGLE_DISTANCE;
    if (snap) {
      this.currentAzimuth = this.targetAzimuth;
      this.currentElevation = this.targetElevation;
      this.currentDistance = this.targetDistance;
    }
    this.isDragging = false;
    this.activePointers.clear();
    this.lastPinchDistance = 0;
    this.autoSpinEnabled =
      typeof window === "undefined"
        ? true
        : !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.updateCamera();
  }

  async initialize(kind: ProductModelKind, widthCm: number): Promise<void> {
    this.currentKind = kind;
    this.currentWidthCm = widthCm;
    await this.ensureScene();
    this.resize();
    this.renderModel(kind, widthCm);
    this.running = true;
    this.startLoop();
  }

  setDisplayMode(mode: ViewerDisplayMode): void {
    if (this.displayMode === mode) {
      return;
    }
    this.displayMode = mode;
    this.resetOrientation(false);
    this.renderModel(this.currentKind, this.currentWidthCm);
  }

  setShowDimensions(show: boolean): void {
    this.showDimensions = show;
    if (this.dimensionsGroup) {
      this.dimensionsGroup.visible = show;
    }
    this.renderSingleFrame();
  }

  renderModel(kind: ProductModelKind, widthCm: number): void {
    this.currentKind = kind;
    this.currentWidthCm = widthCm;

    if (!this.scene || !this.three || !this.assemblyRoot || !this.renderer) {
      return;
    }

    if (this.modelGroup) {
      this.assemblyRoot.remove(this.modelGroup);
      disposeGroup(this.three, this.modelGroup);
      this.modelGroup = null;
    }
    if (this.dimensionsGroup) {
      this.assemblyRoot.remove(this.dimensionsGroup);
      disposeGroup(this.three, this.dimensionsGroup);
      this.dimensionsGroup = null;
    }

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const { modelGroup, dimensionsGroup, groundY } = buildProductAssembly(
      this.three,
      kind,
      widthCm,
      this.displayMode,
      maxAniso,
    );

    this.modelGroup = modelGroup;
    this.dimensionsGroup = dimensionsGroup;
    this.dimensionsGroup.visible = this.showDimensions;

    this.assemblyRoot.add(this.modelGroup);
    this.assemblyRoot.add(this.dimensionsGroup);

    // Align real shadow catcher + studio floor grid + radial ambient shadow disc flush underneath
    if (this.floorGrid) {
      this.floorGrid.position.y = groundY - 0.008;
      const gridScale = this.displayMode === "wall" ? 1.55 : 1.0;
      this.floorGrid.scale.set(gridScale, 1, gridScale);
    }
    if (this.shadowCatcher) {
      this.shadowCatcher.position.y = groundY - 0.004;
    }
    if (this.contactShadow) {
      this.contactShadow.position.y = groundY - 0.002;
      const scaleX = this.displayMode === "wall" ? 1.85 : 1.0;
      const scaleZ = this.displayMode === "wall" ? 1.25 : 0.85 + (widthCm / 19) * 0.25;
      this.contactShadow.scale.set(scaleX, 1, scaleZ);
      // Keep interior of open structural holes clear so floor grid shines right through
      this.contactShadow.visible = kind !== "estrutural" || this.displayMode === "wall";
    }

    this.updateCamera();
    this.renderSingleFrame();
  }

  resize(): void {
    if (!this.host || !this.renderer || !this.camera) {
      return;
    }

    const width = this.host.clientWidth;
    const height = this.host.clientHeight;

    if (!width || !height) {
      return;
    }

    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderSingleFrame();
  }

  stop(): void {
    this.running = false;
    this.isDragging = false;
    this.activePointers.clear();
    this.renderer?.setAnimationLoop(null);
  }

  nudgeRotation(deltaElevation: number, deltaAzimuth: number): void {
    this.autoSpinEnabled = false;
    this.targetAzimuth += deltaAzimuth;
    this.targetElevation = clamp(this.targetElevation + deltaElevation, -0.55, 1.38);
  }

  private renderSingleFrame(): void {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private async ensureScene(): Promise<void> {
    if (!this.host) {
      return;
    }

    this.three ??= await import("three");
    const THREE = this.three;

    if (!this.renderer) {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.06;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.domElement.className = "h-full w-full cursor-grab active:cursor-grabbing";
      this.renderer.domElement.style.touchAction = "none";
      this.host.append(this.renderer.domElement);

      this.timer = new THREE.Timer();
      this.timer.connect(document);

      this.scene = new THREE.Scene();

      // Procedural studio IBL (zero external HDR download)
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      this.envRT = pmrem.fromScene(roomEnv, 0.04);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.5;
      roomEnv.dispose();
      pmrem.dispose();

      this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

      // Calibrated 3-point studio lighting with real soft shadows
      const keyLight = new THREE.DirectionalLight(0xfff7ec, 2.35);
      keyLight.position.set(5.6, 8.8, 5.2);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 26;
      const frustum = 5.8;
      keyLight.shadow.camera.left = -frustum;
      keyLight.shadow.camera.right = frustum;
      keyLight.shadow.camera.top = frustum;
      keyLight.shadow.camera.bottom = -frustum;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 3;

      const rimLight = new THREE.DirectionalLight(0xd2e2fa, 0.9);
      rimLight.position.set(-6.0, 4.2, -5.8);

      const fillLight = new THREE.HemisphereLight(0xf6f8fc, 0x262930, 0.45);

      this.assemblyRoot = new THREE.Group();

      // Transparent floor that catches real directional shadows + subtle studio grid + contact disc
      const shadowGeo = new THREE.PlaneGeometry(18, 18);
      shadowGeo.rotateX(-Math.PI / 2);
      const shadowMat = new THREE.ShadowMaterial({ opacity: 0.36 });
      this.shadowCatcher = new THREE.Mesh(shadowGeo, shadowMat);
      this.shadowCatcher.receiveShadow = true;

      this.floorGrid = createStudioFloorGrid(THREE);
      this.contactShadow = createContactShadowDisc(THREE);

      this.scene.add(
        keyLight,
        rimLight,
        fillLight,
        this.assemblyRoot,
        this.floorGrid,
        this.shadowCatcher,
        this.contactShadow,
      );

      this.bindInteractions(this.renderer.domElement);

      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(this.host);
      }
    }

    this.updateCamera();
  }

  private bindInteractions(canvas: HTMLCanvasElement): void {
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      this.renderer?.setAnimationLoop(null);
    });

    canvas.addEventListener("webglcontextrestored", () => {
      if (this.running) {
        this.startLoop();
      }
    });

    canvas.addEventListener("pointerdown", (event: PointerEvent) => {
      this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.setPointerCapture(event.pointerId);

      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.autoSpinEnabled = false;
        this.dragOrigin = { x: event.clientX, y: event.clientY };
      } else if (this.activePointers.size === 2) {
        this.isDragging = false;
        this.lastPinchDistance = this.measurePinchDistance();
      }
    });

    canvas.addEventListener("pointermove", (event: PointerEvent) => {
      if (!this.activePointers.has(event.pointerId)) {
        return;
      }

      this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      const minZoom = this.displayMode === "wall" ? 7.8 : 4.8;
      const maxZoom = this.displayMode === "wall" ? 15.5 : 10.2;

      if (this.activePointers.size === 2) {
        const currentDist = this.measurePinchDistance();
        if (this.lastPinchDistance > 0 && currentDist > 0) {
          const delta = this.lastPinchDistance - currentDist;
          this.targetDistance = clamp(this.targetDistance + delta * 0.018, minZoom, maxZoom);
        }
        this.lastPinchDistance = currentDist;
        return;
      }

      if (!this.isDragging) {
        return;
      }

      const deltaX = event.clientX - this.dragOrigin.x;
      const deltaY = event.clientY - this.dragOrigin.y;

      this.targetAzimuth -= deltaX * 0.011;
      this.targetElevation = clamp(this.targetElevation + deltaY * 0.0085, -0.55, 1.38);
      this.dragOrigin = { x: event.clientX, y: event.clientY };
    });

    const releasePointer = (event: PointerEvent) => {
      this.activePointers.delete(event.pointerId);
      if (this.activePointers.size < 2) {
        this.lastPinchDistance = 0;
      }
      if (this.activePointers.size === 0) {
        this.isDragging = false;
      }
    };

    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("pointerleave", releasePointer);

    canvas.addEventListener(
      "wheel",
      (event: WheelEvent) => {
        event.preventDefault();
        const minZoom = this.displayMode === "wall" ? 7.8 : 4.8;
        const maxZoom = this.displayMode === "wall" ? 15.5 : 10.2;
        this.targetDistance = clamp(this.targetDistance + event.deltaY * 0.0035, minZoom, maxZoom);
      },
      { passive: false },
    );

    this.host?.addEventListener("keydown", (event: KeyboardEvent) => {
      const step = 0.22;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.nudgeRotation(0, step);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        this.nudgeRotation(0, -step);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        this.nudgeRotation(step * 0.6, 0);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        this.nudgeRotation(-step * 0.6, 0);
      }
    });
  }

  private measurePinchDistance(): number {
    const points = Array.from(this.activePointers.values());
    if (points.length < 2) {
      return 0;
    }
    const dx = points[0].x - points[1].x;
    const dy = points[0].y - points[1].y;
    return Math.hypot(dx, dy);
  }

  private updateCamera(): void {
    if (!this.camera) {
      return;
    }

    const cosElev = Math.cos(this.currentElevation);
    const x = this.currentDistance * cosElev * Math.sin(this.currentAzimuth);
    const y = this.currentDistance * Math.sin(this.currentElevation);
    const z = this.currentDistance * cosElev * Math.cos(this.currentAzimuth);

    this.camera.position.set(x, y, z);
    this.camera.lookAt(0, 0, 0);

    // Gracefully fade out floor elements when orbiting underneath to inspect bottom face
    const floorVisibility = clamp((this.currentElevation + 0.05) / 0.22, 0, 1);
    if (this.floorGrid) {
      const mat = this.floorGrid.material as THREE.MeshBasicMaterial;
      mat.opacity = floorVisibility;
      this.floorGrid.visible = floorVisibility > 0.01;
    }
    if (this.shadowCatcher) {
      const mat = this.shadowCatcher.material as THREE.ShadowMaterial;
      mat.opacity = 0.36 * floorVisibility;
      this.shadowCatcher.visible = floorVisibility > 0.01;
    }
    if (this.contactShadow) {
      const allowContact = this.currentKind !== "estrutural" || this.displayMode === "wall";
      const mat = this.contactShadow.material as THREE.MeshBasicMaterial;
      mat.opacity = floorVisibility;
      this.contactShadow.visible = allowContact && floorVisibility > 0.01;
    }
  }

  private startLoop(): void {
    if (!this.renderer || !this.scene || !this.camera) {
      return;
    }

    const renderer = this.renderer;
    const scene = this.scene;
    const camera = this.camera;

    renderer.setAnimationLoop(() => {
      if (!this.running) {
        return;
      }

      this.timer?.update();
      const dt = Math.min(this.timer?.getDelta() ?? 0.016, 0.05);

      if (!this.isDragging && this.autoSpinEnabled) {
        this.targetAzimuth += BASE_SPIN_RAD_PER_SEC * dt;
      }

      const smoothing = 1 - Math.exp(-9 * dt);
      this.currentAzimuth += (this.targetAzimuth - this.currentAzimuth) * smoothing;
      this.currentElevation += (this.targetElevation - this.currentElevation) * smoothing;
      this.currentDistance += (this.targetDistance - this.currentDistance) * smoothing;

      this.updateCamera();
      renderer.render(scene, camera);
    });
  }
}
