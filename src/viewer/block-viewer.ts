import type * as THREE from "three";
import { clamp } from "../lib/calculator-math";
import type { ProductModelKind, ThreeModule } from "../types";
import { buildProductModel, createContactShadowDisc, disposeGroup } from "./block-geometry";

const BASE_SPIN_RAD_PER_SEC = 0.22;

export class BlockViewer {
  private host: HTMLElement | null;
  private three: ThreeModule | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private timer: THREE.Timer | null = null;
  private blockGroup: THREE.Group | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private running = false;
  private isDragging = false;
  private activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDistance = 0;
  private dragOrigin = { x: 0, y: 0 };
  private targetRotation = { x: -0.34, y: 0.72 };
  private cameraDistance = 7.2;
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

  resetOrientation(): void {
    this.targetRotation = { x: -0.34, y: 0.72 };
    this.cameraDistance = 7.2;
    this.isDragging = false;
    this.activePointers.clear();
    this.lastPinchDistance = 0;
    this.autoSpinEnabled =
      typeof window === "undefined"
        ? true
        : !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  async initialize(kind: ProductModelKind, widthCm: number): Promise<void> {
    await this.ensureScene();
    this.resize();
    this.renderModel(kind, widthCm);
    this.running = true;
    this.startLoop();
  }

  renderModel(kind: ProductModelKind, widthCm: number): void {
    if (!this.scene || !this.three) {
      return;
    }

    if (this.blockGroup) {
      this.scene.remove(this.blockGroup);
      disposeGroup(this.three, this.blockGroup);
    }

    this.blockGroup = buildProductModel(this.three, kind, widthCm);
    this.blockGroup.rotation.set(this.targetRotation.x, this.targetRotation.y, 0);
    this.scene.add(this.blockGroup);

    if (this.renderer && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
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
  }

  stop(): void {
    this.running = false;
    this.isDragging = false;
    this.activePointers.clear();
    this.renderer?.setAnimationLoop(null);
  }

  nudgeRotation(deltaX: number, deltaY: number): void {
    this.autoSpinEnabled = false;
    this.targetRotation.y += deltaY;
    this.targetRotation.x = clamp(this.targetRotation.x + deltaX, -0.95, 0.2);
  }

  private async ensureScene(): Promise<void> {
    if (!this.host) {
      return;
    }

    this.three ??= await import("three");
    const THREE = this.three;

    if (!this.renderer) {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.04;
      this.renderer.domElement.className = "h-full w-full cursor-grab active:cursor-grabbing";
      this.renderer.domElement.style.touchAction = "none";
      this.host.append(this.renderer.domElement);

      this.timer = new THREE.Timer();
      this.timer.connect(document);

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
      const mainLight = new THREE.DirectionalLight(0xfff9f2, 1.9);
      mainLight.position.set(6, 8, 6);
      const rimLight = new THREE.DirectionalLight(0xdce6f5, 0.95);
      rimLight.position.set(-5, 3, -5);
      const fillLight = new THREE.HemisphereLight(0xffffff, 0x1b1e22, 0.75);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(2.65, 3.0, 0.16, 48),
        new THREE.MeshStandardMaterial({
          color: 0x1e2126,
          roughness: 0.92,
          metalness: 0.05,
        }),
      );
      pedestal.position.y = -1.47;
      pedestal.matrixAutoUpdate = false;
      pedestal.updateMatrix();

      const contactShadow = createContactShadowDisc(THREE);

      this.scene.add(ambientLight, mainLight, rimLight, fillLight, pedestal, contactShadow);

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

      if (this.activePointers.size === 2) {
        const currentDist = this.measurePinchDistance();
        if (this.lastPinchDistance > 0 && currentDist > 0) {
          const delta = this.lastPinchDistance - currentDist;
          this.cameraDistance = clamp(this.cameraDistance + delta * 0.015, 5.4, 9.6);
          this.updateCamera();
        }
        this.lastPinchDistance = currentDist;
        return;
      }

      if (!this.isDragging) {
        return;
      }

      const deltaX = event.clientX - this.dragOrigin.x;
      const deltaY = event.clientY - this.dragOrigin.y;

      this.targetRotation.y += deltaX * 0.012;
      this.targetRotation.x = clamp(this.targetRotation.x + deltaY * 0.008, -0.95, 0.2);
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
        this.cameraDistance = clamp(this.cameraDistance + event.deltaY * 0.003, 5.4, 9.6);
        this.updateCamera();
      },
      { passive: false },
    );

    this.host?.addEventListener("keydown", (event: KeyboardEvent) => {
      const step = 0.22;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.nudgeRotation(0, -step);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        this.nudgeRotation(0, step);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        this.nudgeRotation(-step * 0.6, 0);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        this.nudgeRotation(step * 0.6, 0);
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

    this.camera.position.set(this.cameraDistance, this.cameraDistance * 0.62, this.cameraDistance);
    this.camera.lookAt(0, 0, 0);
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

      if (this.blockGroup) {
        if (!this.isDragging && this.autoSpinEnabled) {
          this.targetRotation.y += BASE_SPIN_RAD_PER_SEC * dt;
        }

        const smoothing = 1 - Math.exp(-8 * dt);
        this.blockGroup.rotation.x += (this.targetRotation.x - this.blockGroup.rotation.x) * smoothing;
        this.blockGroup.rotation.y += (this.targetRotation.y - this.blockGroup.rotation.y) * smoothing;
      }

      renderer.render(scene, camera);
    });
  }
}
