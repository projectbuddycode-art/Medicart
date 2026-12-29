import {
  LinearFilter,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";

/**
 * A photograph given real depth.
 *
 * The still is mapped onto a finely subdivided plane. Each vertex is pushed
 * towards the camera by the value of a depth map, and at the same time scaled
 * back along the camera ray, so that from the resting camera position the
 * render is pixel-identical to the original photograph. Only when the
 * perspective camera moves (cursor, scroll) do near and far surfaces separate,
 * exactly as they would in the room.
 *
 * This module is loaded with a dynamic import, so three.js never ships in the
 * initial bundle and is only fetched when a depth picture is approaching.
 */

const CAMERA_DISTANCE = 2.6;
/** The plane is drawn slightly larger than the view so edges never show. */
export const OVERSCAN = 1.09;

const VERTEX = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uStrength;
  uniform float uDistance;
  uniform vec2 uSize;
  uniform vec2 uOffset;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec2 wall = position.xy * uSize + uOffset;
    float z = texture2D(uDepth, uv).r * uStrength;
    // Slide the vertex along the ray to the resting camera, so the resting
    // view is unchanged and only parallax is added.
    vec3 displaced = vec3(wall * (uDistance - z) / uDistance, z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;

  void main() {
    gl_FragColor = texture2D(uMap, vUv);
    #include <colorspace_fragment>
  }
`;

export type DepthStageOptions = {
  canvas: HTMLCanvasElement;
  /**
   * A decoded image created without `srcset`. A responsive <img> reports a
   * density-corrected naturalWidth, which would size the texture wrongly.
   */
  image: HTMLImageElement;
  depth: HTMLImageElement;
  /** Horizontal crop focus, 0 to 1, matching the image's object-position. */
  focus: number;
  /** Phones: a coarser mesh and a lower pixel ratio. */
  light: boolean;
  /** How far the nearest surface stands off the wall, in scene units. */
  strength: number;
  /** How far the camera travels forward across the scroll range. */
  dolly: number;
  /** Sideways travel across the scroll range. Positive moves right. */
  truck: number;
  onContextLost: () => void;
};

export class DepthStage {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(
    (2 * Math.atan(1 / CAMERA_DISTANCE) * 180) / Math.PI,
    1,
    0.1,
    10,
  );
  private mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private map: Texture;
  private depthMap: Texture;
  private imageAspect: number;
  private raf = 0;
  private running = false;
  private disposed = false;

  private pointer = { x: 0, y: 0 };
  private pointerNow = { x: 0, y: 0 };
  private scroll = 0;
  private scrollNow = 0;
  private dirty = true;

  constructor(private options: DepthStageOptions) {
    const { canvas, image, depth } = options;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x032f29, 1);

    this.map = new Texture(image);
    this.map.colorSpace = SRGBColorSpace;
    this.map.generateMipmaps = false;
    this.map.minFilter = LinearFilter;
    this.map.magFilter = LinearFilter;
    this.map.needsUpdate = true;

    this.depthMap = new Texture(depth);
    this.depthMap.colorSpace = NoColorSpace;
    this.depthMap.generateMipmaps = false;
    this.depthMap.minFilter = LinearFilter;
    this.depthMap.magFilter = LinearFilter;
    this.depthMap.needsUpdate = true;

    this.imageAspect = image.naturalWidth / image.naturalHeight;

    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uMap: { value: this.map },
        uDepth: { value: this.depthMap },
        uStrength: { value: options.strength },
        uDistance: { value: CAMERA_DISTANCE },
        uSize: { value: new Vector2(1, 1) },
        uOffset: { value: new Vector2(0, 0) },
      },
    });
    const detail = options.light ? 110 : 200;
    this.mesh = new Mesh(new PlaneGeometry(1, 1, detail, detail), material);
    // The shader sizes the plane, so its CPU-side bounds mean nothing.
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);

    canvas.addEventListener("webglcontextlost", this.handleContextLost);
    this.resize();
  }

  private handleContextLost = (event: Event) => {
    event.preventDefault();
    this.stop();
    this.options.onContextLost();
  };

  /** Match the canvas to its box and fit the plane like `object-fit: cover`. */
  resize() {
    const { canvas } = this.options;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.options.light ? 1.25 : 1.75));
    this.renderer.setSize(width, height, false);

    const viewAspect = width / height;
    this.camera.aspect = viewAspect;
    this.camera.updateProjectionMatrix();

    // The view at z = 0 is 2 units tall and 2 * viewAspect units wide.
    const planeHeight =
      this.imageAspect > viewAspect ? 2 : (2 * viewAspect) / this.imageAspect;
    const planeWidth = planeHeight * this.imageAspect;
    const { uSize, uOffset } = this.mesh.material.uniforms;
    uSize.value.set(planeWidth * OVERSCAN, planeHeight * OVERSCAN);
    uOffset.value.set((0.5 - this.options.focus) * (planeWidth - 2 * viewAspect), 0);
    this.dirty = true;
    this.wake();
  }

  /** Cursor position over the picture, each axis in the range -1 to 1. */
  setPointer(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.wake();
  }

  /** Progress of the picture through the viewport, 0 (entering) to 1 (leaving). */
  setScroll(progress: number) {
    this.scroll = progress;
    this.wake();
  }

  start() {
    this.running = true;
    this.dirty = true;
    this.wake();
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private wake() {
    if (this.running && !this.raf && !this.disposed) {
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private frame = () => {
    this.raf = 0;
    if (!this.running || this.disposed) return;

    const ease = 0.07;
    const dx = this.pointer.x - this.pointerNow.x;
    const dy = this.pointer.y - this.pointerNow.y;
    const ds = this.scroll - this.scrollNow;
    this.pointerNow.x += dx * ease;
    this.pointerNow.y += dy * ease;
    this.scrollNow += ds * 0.12;

    const settled = Math.abs(dx) + Math.abs(dy) < 0.0008 && Math.abs(ds) < 0.0004;
    if (!settled || this.dirty) {
      const { dolly, truck } = this.options;
      // Scroll walks the camera in and across; the cursor adds a small lean.
      const travel = this.scrollNow - 0.5;
      this.camera.position.set(
        this.pointerNow.x * 0.075 + travel * truck,
        -this.pointerNow.y * 0.05,
        CAMERA_DISTANCE - this.scrollNow * dolly,
      );
      this.camera.lookAt(travel * truck * 0.35, 0, 0);
      this.renderer.render(this.scene, this.camera);
      this.dirty = false;
    }

    // Sleep once everything has come to rest; any new input wakes the loop.
    if (!settled) this.wake();
  };

  dispose() {
    this.disposed = true;
    this.stop();
    this.options.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.map.dispose();
    this.depthMap.dispose();
    this.renderer.dispose();
    // Hand the GPU context back immediately rather than waiting for GC.
    this.renderer.forceContextLoss();
  }
}
