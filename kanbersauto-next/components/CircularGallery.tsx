'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * React Bits — CircularGallery (TS + CSS), locally adapted for Kanber's Auto.
 *
 * NOTE ON PROVENANCE: this file was reconstructed by hand, because the package
 * registry / shadcn CLI could not be reached when the project was assembled.
 * It follows the upstream component's structure (Title / Media / App, the same
 * vertex + fragment shaders, the same bend arc maths, the same render loop and
 * easing) and applies the eight local adaptations from the build spec:
 *
 *   1. 'use client' as the first line
 *   2. captureWheel / capturePointer split (resize is always attached)
 *   3. Pointer Events scoped to the CONTAINER, touch claimed only when the
 *      gesture proves horizontal (8px threshold), preventDefault() never called
 *   4. target = scrollBase + dragOffset (the host only ever writes scrollBase)
 *   5. `dpr` prop (upstream's hard-coded cap of 2 becomes the default)
 *   6. imperative handle: setScrollBase / getItemWidth / isDragging
 *   7. constant-length effect dependency array
 *   8. destroy() releases pointer capture and removes every listener
 *
 * To restore the byte-for-byte upstream baseline, run
 *   npx shadcn@latest add @react-bits/CircularGallery-TS-CSS --yes
 * (answer "no" to overwriting CircularGallery.css) and re-apply the list above.
 */

import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl';
import { useEffect, useRef } from 'react';

import './CircularGallery.css';

type GL = Renderer['gl'];

function debounce<T extends (...args: any[]) => void>(func: T, wait: number) {
  let timeout: number;
  return function (this: any, ...args: Parameters<T>) {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => func.apply(this, args), wait);
  };
}

function lerp(p1: number, p2: number, t: number): number {
  return p1 + (p2 - p1) * t;
}

function autoBind(instance: any): void {
  const proto = Object.getPrototypeOf(instance);
  Object.getOwnPropertyNames(proto).forEach(key => {
    if (key !== 'constructor' && typeof instance[key] === 'function') {
      instance[key] = instance[key].bind(instance);
    }
  });
}

function createTextTexture(gl: GL, text: string, font: string = 'bold 30px monospace', color: string = 'black') {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not get 2d context');

  context.font = font;
  const metrics = context.measureText(text);
  const textWidth = Math.ceil(metrics.width);
  // `parseInt(font)` is NaN for strings like "bold 30px Figtree", so read the px size explicitly.
  const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? '30');
  const textHeight = Math.ceil(px * 1.2);

  canvas.width = textWidth + 20;
  canvas.height = textHeight + 20;

  context.font = font;
  context.fillStyle = color;
  context.textBaseline = 'middle';
  context.textAlign = 'center';
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new Texture(gl, { generateMipmaps: false });
  texture.image = canvas;
  return { texture, width: canvas.width, height: canvas.height };
}

interface TitleProps {
  gl: GL;
  plane: Mesh;
  renderer: Renderer;
  text: string;
  textColor?: string;
  font?: string;
}

class Title {
  gl: GL;
  plane: Mesh;
  renderer: Renderer;
  text: string;
  textColor: string;
  font: string;
  mesh!: Mesh;

  constructor({ gl, plane, renderer, text, textColor = '#545050', font = '30px sans-serif' }: TitleProps) {
    autoBind(this);
    this.gl = gl;
    this.plane = plane;
    this.renderer = renderer;
    this.text = text;
    this.textColor = textColor;
    this.font = font;
    this.createMesh();
  }

  createMesh() {
    const { texture, width, height } = createTextTexture(this.gl, this.text, this.font, this.textColor);
    const geometry = new Plane(this.gl);
    const program = new Program(this.gl, {
      vertex: `
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform sampler2D tMap;
        varying vec2 vUv;
        void main() {
          vec4 color = texture2D(tMap, vUv);
          if (color.a < 0.1) discard;
          gl_FragColor = vec4(color.rgb, color.a);
        }
      `,
      uniforms: { tMap: { value: texture } },
      transparent: true
    });
    this.mesh = new Mesh(this.gl, { geometry, program });
    const aspect = width / height;
    const textHeight = this.plane.scale.y * 0.15;
    const textWidth = textHeight * aspect;
    this.mesh.scale.set(textWidth, textHeight, 1);
    this.mesh.position.y = -this.plane.scale.y * 0.5 - textHeight * 0.5 - 0.05;
    this.mesh.setParent(this.plane);
  }
}

interface ScreenSize {
  width: number;
  height: number;
}

interface Viewport {
  width: number;
  height: number;
}

interface MediaProps {
  geometry: Plane;
  gl: GL;
  image: string;
  index: number;
  length: number;
  renderer: Renderer;
  scene: Transform;
  screen: ScreenSize;
  text: string;
  viewport: Viewport;
  bend: number;
  textColor: string;
  borderRadius?: number;
  font?: string;
}

class Media {
  extra: number = 0;
  geometry: Plane;
  gl: GL;
  image: string;
  index: number;
  length: number;
  renderer: Renderer;
  scene: Transform;
  screen: ScreenSize;
  text: string;
  viewport: Viewport;
  bend: number;
  textColor: string;
  borderRadius: number;
  font?: string;
  program!: Program;
  plane!: Mesh;
  title!: Title;
  scale!: number;
  padding!: number;
  width!: number;
  widthTotal!: number;
  x!: number;
  speed: number = 0;
  isBefore: boolean = false;
  isAfter: boolean = false;

  constructor({
    geometry,
    gl,
    image,
    index,
    length,
    renderer,
    scene,
    screen,
    text,
    viewport,
    bend,
    textColor,
    borderRadius = 0,
    font
  }: MediaProps) {
    this.geometry = geometry;
    this.gl = gl;
    this.image = image;
    this.index = index;
    this.length = length;
    this.renderer = renderer;
    this.scene = scene;
    this.screen = screen;
    this.text = text;
    this.viewport = viewport;
    this.bend = bend;
    this.textColor = textColor;
    this.borderRadius = borderRadius;
    this.font = font;
    this.createShader();
    this.createMesh();
    this.createTitle();
    this.onResize();
  }

  createShader() {
    const texture = new Texture(this.gl, {
      generateMipmaps: true
    });
    this.program = new Program(this.gl, {
      depthTest: false,
      depthWrite: false,
      vertex: `
        precision highp float;
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform vec2 uImageSizes;
        uniform vec2 uPlaneSizes;
        uniform sampler2D tMap;
        uniform float uBorderRadius;
        varying vec2 vUv;

        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b;
          return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
        }

        void main() {
          vec2 ratio = vec2(
            min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
            min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
          );
          vec2 uv = vec2(
            vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
            vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
          );
          vec4 color = texture2D(tMap, uv);

          float d = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);

          // Smooth antialiasing for edges
          float edgeSmooth = 0.002;
          float alpha = 1.0 - smoothstep(-edgeSmooth, edgeSmooth, d);

          gl_FragColor = vec4(color.rgb, alpha);
        }
      `,
      uniforms: {
        tMap: { value: texture },
        uPlaneSizes: { value: [0, 0] },
        uImageSizes: { value: [0, 0] },
        uSpeed: { value: 0 },
        uTime: { value: 100 * Math.random() },
        uBorderRadius: { value: this.borderRadius }
      },
      transparent: true
    });
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = this.image;
    img.onload = () => {
      texture.image = img;
      this.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight];
    };
  }

  createMesh() {
    this.plane = new Mesh(this.gl, {
      geometry: this.geometry,
      program: this.program
    });
    this.plane.setParent(this.scene);
  }

  createTitle() {
    this.title = new Title({
      gl: this.gl,
      plane: this.plane,
      renderer: this.renderer,
      text: this.text,
      textColor: this.textColor,
      font: this.font
    });
  }

  update(scroll: { current: number; last: number }, direction: 'right' | 'left') {
    this.plane.position.x = this.x - scroll.current - this.extra;

    const x = this.plane.position.x;
    const H = this.viewport.width / 2;

    if (this.bend === 0) {
      this.plane.position.y = 0;
      this.plane.rotation.z = 0;
    } else {
      const B_abs = Math.abs(this.bend);
      const R = (H * H + B_abs * B_abs) / (2 * B_abs);
      const effectiveX = Math.min(Math.abs(x), H);

      const arc = R - Math.sqrt(R * R - effectiveX * effectiveX);
      if (this.bend > 0) {
        this.plane.position.y = -arc;
        this.plane.rotation.z = -Math.sign(x) * Math.asin(effectiveX / R);
      } else {
        this.plane.position.y = arc;
        this.plane.rotation.z = Math.sign(x) * Math.asin(effectiveX / R);
      }
    }

    this.speed = scroll.current - scroll.last;
    this.program.uniforms.uTime.value += 0.04;
    this.program.uniforms.uSpeed.value = this.speed;

    const planeOffset = this.plane.scale.x / 2;
    const viewportOffset = this.viewport.width / 2;
    this.isBefore = this.plane.position.x + planeOffset < -viewportOffset;
    this.isAfter = this.plane.position.x - planeOffset > viewportOffset;
    if (direction === 'right' && this.isBefore) {
      this.extra -= this.widthTotal;
      this.isBefore = this.isAfter = false;
    }
    if (direction === 'left' && this.isAfter) {
      this.extra += this.widthTotal;
      this.isBefore = this.isAfter = false;
    }
  }

  onResize({ screen, viewport }: { screen?: ScreenSize; viewport?: Viewport } = {}) {
    if (screen) this.screen = screen;
    if (viewport) {
      this.viewport = viewport;
    }
    this.scale = this.screen.height / 1500;
    this.plane.scale.y = (this.viewport.height * (900 * this.scale)) / this.screen.height;
    this.plane.scale.x = (this.viewport.width * (700 * this.scale)) / this.screen.width;
    this.plane.program.uniforms.uPlaneSizes.value = [this.plane.scale.x, this.plane.scale.y];
    this.padding = 2;
    this.width = this.plane.scale.x + this.padding;
    this.widthTotal = this.width * this.length;
    this.x = this.width * this.index;
  }
}

interface AppConfig {
  items?: { image: string; text: string }[];
  bend?: number;
  textColor?: string;
  borderRadius?: number;
  font?: string;
  scrollSpeed?: number;
  scrollEase?: number;
  /** Attach window-level wheel listeners. Default true (upstream behaviour). */
  captureWheel?: boolean;
  /** Attach container-level pointer (drag) listeners. Default true. */
  capturePointer?: boolean;
  /** Renderer pixel-ratio cap. Default 2 (upstream's hard-coded cap). */
  dpr?: number;
}

/** Imperative surface the host page uses. Never goes through React state. */
export interface CircularGalleryApi {
  setScrollBase: (base: number) => void;
  getItemWidth: () => number;
  isDragging: () => boolean;
}

/** Pixels of movement before a touch gesture is classified as horizontal / vertical. */
const TOUCH_SLOP = 8;

class App {
  container: HTMLElement;
  scrollSpeed: number;
  scroll: { ease: number; current: number; target: number; last: number };

  /** Written by the host (setScrollBase) — e.g. the page's scroll progress. */
  scrollBase: number = 0;
  /** Accumulated by the user (drag / wheel / keys). Never touched by the host. */
  dragOffset: number = 0;
  dragStartOffset: number = 0;

  onCheckDebounce: (...args: any[]) => void;
  renderer!: Renderer;
  gl!: GL;
  camera!: Camera;
  scene!: Transform;
  planeGeometry!: Plane;
  medias: Media[] = [];
  mediasImages: { image: string; text: string }[] = [];
  screen!: { width: number; height: number };
  viewport!: { width: number; height: number };
  raf: number = 0;

  isDown: boolean = false;
  gestureResolved: boolean = false;
  activePointerId: number | null = null;
  startX: number = 0;
  startY: number = 0;

  captureWheel: boolean;
  capturePointer: boolean;
  dpr?: number;

  constructor(
    container: HTMLElement,
    {
      items,
      bend,
      textColor = '#ffffff',
      borderRadius = 0,
      font = 'bold 30px Figtree',
      scrollSpeed = 2,
      scrollEase = 0.05,
      captureWheel = true,
      capturePointer = true,
      dpr
    }: AppConfig
  ) {
    document.documentElement.classList.remove('no-js');
    this.container = container;
    this.scrollSpeed = scrollSpeed;
    this.captureWheel = captureWheel;
    this.capturePointer = capturePointer;
    this.dpr = dpr;
    this.scroll = { ease: scrollEase, current: 0, target: 0, last: 0 };
    autoBind(this);
    this.onCheckDebounce = debounce(this.onCheck, 200);
    this.createRenderer();
    this.createCamera();
    this.createScene();
    this.onResize();
    this.createGeometry();
    this.createMedias(items, bend, textColor, borderRadius, font);
    this.update();
    this.addEventListeners();
  }

  createRenderer() {
    this.renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, this.dpr ?? 2)
    });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    this.container.appendChild(this.gl.canvas as HTMLCanvasElement);
  }

  createCamera() {
    this.camera = new Camera(this.gl);
    this.camera.fov = 45;
    this.camera.position.z = 20;
  }

  createScene() {
    this.scene = new Transform();
  }

  createGeometry() {
    this.planeGeometry = new Plane(this.gl, {
      heightSegments: 50,
      widthSegments: 100
    });
  }

  createMedias(
    items: { image: string; text: string }[] | undefined,
    bend: number = 1,
    textColor: string,
    borderRadius: number,
    font: string
  ) {
    const defaultItems = [
      { image: `https://picsum.photos/seed/1/800/600?grayscale`, text: 'Bridge' },
      { image: `https://picsum.photos/seed/2/800/600?grayscale`, text: 'Desk Setup' },
      { image: `https://picsum.photos/seed/3/800/600?grayscale`, text: 'Waterfall' },
      { image: `https://picsum.photos/seed/4/800/600?grayscale`, text: 'Strawberries' },
      { image: `https://picsum.photos/seed/5/800/600?grayscale`, text: 'Deep Diving' }
    ];
    const galleryItems = items && items.length ? items : defaultItems;
    this.mediasImages = galleryItems.concat(galleryItems);
    this.medias = this.mediasImages.map((data, index) => {
      return new Media({
        geometry: this.planeGeometry,
        gl: this.gl,
        image: data.image,
        index,
        length: this.mediasImages.length,
        renderer: this.renderer,
        scene: this.scene,
        screen: this.screen,
        text: data.text,
        viewport: this.viewport,
        bend,
        textColor,
        borderRadius,
        font
      });
    });
  }

  /* ---- scroll target = host contribution + user contribution ---------- */

  applyTarget() {
    this.scroll.target = this.scrollBase + this.dragOffset;
  }

  setScrollBase(base: number) {
    this.scrollBase = base;
    this.applyTarget();
  }

  getItemWidth(): number {
    return this.medias?.[0]?.width ?? 0;
  }

  isDragging(): boolean {
    return this.isDown;
  }

  /* ---- pointer input (scoped to the container) ------------------------ */

  capturePointerId(id: number) {
    try {
      this.container.setPointerCapture(id);
    } catch {
      /* the pointer may already be gone */
    }
  }

  releasePointer() {
    const id = this.activePointerId;
    if (id !== null) {
      try {
        if (this.container.hasPointerCapture(id)) this.container.releasePointerCapture(id);
      } catch {
        /* the pointer may already be gone */
      }
    }
    this.activePointerId = null;
    this.isDown = false;
    this.gestureResolved = false;
  }

  onPointerDown(e: PointerEvent) {
    if (this.activePointerId !== null) return;
    // a mouse press is only ours for the primary button
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    this.activePointerId = e.pointerId;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.dragStartOffset = this.dragOffset;

    if (e.pointerType === 'mouse') {
      // a mouse press is claimed immediately
      this.gestureResolved = true;
      this.isDown = true;
      this.capturePointerId(e.pointerId);
    } else {
      // touch / pen: not ours until the gesture proves horizontal
      this.gestureResolved = false;
      this.isDown = false;
    }
  }

  onPointerMove(e: PointerEvent) {
    if (e.pointerId !== this.activePointerId) return;

    const dx = e.clientX - this.startX;
    const dy = e.clientY - this.startY;

    if (!this.gestureResolved) {
      if (Math.abs(dx) <= TOUCH_SLOP && Math.abs(dy) <= TOUCH_SLOP) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.gestureResolved = true;
        this.isDown = true;
        this.capturePointerId(e.pointerId);
      } else {
        // vertical: hand the gesture back so the page scrolls
        this.releasePointer();
        return;
      }
    }

    if (!this.isDown) return;
    this.dragOffset = this.dragStartOffset - dx * (this.scrollSpeed * 0.025);
    this.applyTarget();
  }

  onPointerUp(e: PointerEvent) {
    if (e.pointerId !== this.activePointerId) return;
    const wasDragging = this.isDown;
    this.releasePointer();
    if (wasDragging) this.onCheck();
  }

  onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const width = this.getItemWidth();
    if (!width) return;
    this.dragOffset += (e.key === 'ArrowRight' ? 1 : -1) * width;
    this.applyTarget();
    this.onCheckDebounce();
  }

  /* ---- wheel input (window; only when captureWheel) ------------------- */

  onWheel(e: Event) {
    const wheelEvent = e as WheelEvent;
    const delta = wheelEvent.deltaY || (wheelEvent as any).wheelDelta || wheelEvent.detail || 0;
    this.dragOffset += (delta > 0 ? this.scrollSpeed : -this.scrollSpeed) * 0.2;
    this.applyTarget();
    this.onCheckDebounce();
  }

  /** Release snap: nearest item width. Adjusts dragOffset, NEVER scrollBase. */
  onCheck() {
    if (!this.medias || !this.medias[0]) return;
    const width = this.medias[0].width;
    if (!width) return;
    const raw = this.scrollBase + this.dragOffset;
    const itemIndex = Math.round(Math.abs(raw) / width);
    const item = width * itemIndex;
    const snapped = raw < 0 ? -item : item;
    this.dragOffset = snapped - this.scrollBase;
    this.applyTarget();
  }

  onResize() {
    this.screen = {
      width: this.container.clientWidth,
      height: this.container.clientHeight
    };
    this.renderer.setSize(this.screen.width, this.screen.height);
    this.camera.perspective({
      aspect: this.screen.width / this.screen.height
    });
    const fov = (this.camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    const width = height * this.camera.aspect;
    this.viewport = { width, height };
    if (this.medias) {
      this.medias.forEach(media => media.onResize({ screen: this.screen, viewport: this.viewport }));
    }
  }

  update() {
    this.scroll.current = lerp(this.scroll.current, this.scroll.target, this.scroll.ease);
    const direction = this.scroll.current > this.scroll.last ? 'right' : 'left';
    if (this.medias) {
      this.medias.forEach(media => media.update(this.scroll, direction));
    }
    this.renderer.render({ scene: this.scene, camera: this.camera });
    this.scroll.last = this.scroll.current;
    this.raf = window.requestAnimationFrame(this.update);
  }

  addEventListeners() {
    // resize is ALWAYS attached
    window.addEventListener('resize', this.onResize);

    if (this.captureWheel) {
      window.addEventListener('mousewheel', this.onWheel);
      window.addEventListener('wheel', this.onWheel);
    }

    if (this.capturePointer) {
      const c = this.container;
      c.addEventListener('pointerdown', this.onPointerDown);
      c.addEventListener('pointermove', this.onPointerMove);
      c.addEventListener('pointerup', this.onPointerUp);
      c.addEventListener('pointercancel', this.onPointerUp);
      c.addEventListener('lostpointercapture', this.onPointerUp);
      c.addEventListener('keydown', this.onKeyDown);
    }
  }

  destroy() {
    window.cancelAnimationFrame(this.raf);

    // give back any pointer we are still holding
    this.releasePointer();

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('mousewheel', this.onWheel);
    window.removeEventListener('wheel', this.onWheel);

    const c = this.container;
    c.removeEventListener('pointerdown', this.onPointerDown);
    c.removeEventListener('pointermove', this.onPointerMove);
    c.removeEventListener('pointerup', this.onPointerUp);
    c.removeEventListener('pointercancel', this.onPointerUp);
    c.removeEventListener('lostpointercapture', this.onPointerUp);
    c.removeEventListener('keydown', this.onKeyDown);

    const canvas = this.renderer?.gl?.canvas as HTMLCanvasElement | undefined;
    if (canvas && canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    // free the WebGL context so a StrictMode remount never leaves a second one alive
    this.renderer?.gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

interface CircularGalleryProps {
  items?: { image: string; text: string }[];
  bend?: number;
  textColor?: string;
  borderRadius?: number;
  font?: string;
  scrollSpeed?: number;
  scrollEase?: number;
  captureWheel?: boolean;
  capturePointer?: boolean;
  dpr?: number;
  apiRef?: React.MutableRefObject<CircularGalleryApi | null>;
}

export default function CircularGallery({
  items,
  bend = 3,
  textColor = '#ffffff',
  borderRadius = 0.05,
  font = 'bold 30px Figtree',
  scrollSpeed = 2,
  scrollEase = 0.05,
  captureWheel = true,
  capturePointer = true,
  dpr,
  apiRef
}: CircularGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let app: App | null = null;

    const fontReady =
      typeof document !== 'undefined' && document.fonts && typeof document.fonts.load === 'function'
        ? document.fonts.load(font).then(
            () => undefined,
            () => undefined
          )
        : Promise.resolve();

    fontReady.then(() => {
      if (cancelled) return;
      app = new App(container, {
        items,
        bend,
        textColor,
        borderRadius,
        font,
        scrollSpeed,
        scrollEase,
        captureWheel,
        capturePointer,
        dpr
      });

      if (apiRef) {
        const live = app;
        apiRef.current = {
          setScrollBase: (base: number) => live.setScrollBase(base),
          getItemWidth: () => live.getItemWidth(),
          isDragging: () => live.isDragging()
        };
      }
    });

    return () => {
      cancelled = true;
      if (apiRef) apiRef.current = null;
      app?.destroy();
    };
  }, [items, bend, textColor, borderRadius, font, scrollSpeed, scrollEase, captureWheel, capturePointer, dpr, apiRef]);

  return <div className="circular-gallery" ref={containerRef} tabIndex={0} />;
}
