import * as THREE from "three";

let cachedSupport: boolean | undefined;

export function isWebGLAvailable(): boolean {
  if (cachedSupport !== undefined) return cachedSupport;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    cachedSupport = Boolean(gl);
  } catch {
    cachedSupport = false;
  }
  return cachedSupport;
}

const managedRenderers = new WeakSet<THREE.WebGLRenderer>();

export function createWebGLRenderer(
  params?: THREE.WebGLRendererParameters
): THREE.WebGLRenderer | null {
  if (!isWebGLAvailable()) return null;
  try {
    const renderer = new THREE.WebGLRenderer(params);
    if (!params?.canvas) managedRenderers.add(renderer);
    return renderer;
  } catch (err) {
    console.warn("WebGL unavailable, falling back to static view:", err);
    return null;
  }
}

export function disposeWebGLRenderer(
  renderer: THREE.WebGLRenderer | null | undefined
): void {
  if (!renderer) return;
  renderer.dispose();
  if (managedRenderers.has(renderer) || !renderer.domElement.isConnected) {
    renderer.forceContextLoss();
  }
}

const DPR_SCALES = [1, 0.82, 0.65] as const;

export function createFrameBudget() {
  const state = {
    level: 0,
    ceil: 0,
    acc: 0,
    n: 0,
    min: 99,
    refresh: 99,
    windows: 0,
    good: 0,
    upAt: -99,
  };

  return {
    scale: () => DPR_SCALES[state.level],
    measure: (dtMs: number): boolean => {
      if (dtMs <= 0 || dtMs > 250) return false;
      state.acc += dtMs;
      state.n++;
      state.min = Math.min(state.min, dtMs);
      if (state.acc < 1000) return false;

      const avg = state.acc / state.n;
      state.refresh = Math.max(4, Math.min(state.refresh, state.min));
      state.acc = 0;
      state.n = 0;
      state.min = 99;
      state.windows++;
      if (state.windows < 3) return false;

      const prev = state.level;
      if (
        avg > Math.min(18, state.refresh * 1.35) &&
        state.level < DPR_SCALES.length - 1
      ) {
        if (state.windows - state.upAt <= 2) state.ceil = state.level + 1;
        state.level++;
        state.good = 0;
      } else if (
        avg < Math.min(17.5, state.refresh * 1.1) &&
        state.level > state.ceil
      ) {
        if (++state.good >= 5) {
          state.level--;
          state.good = 0;
          state.upAt = state.windows;
        }
      } else {
        state.good = 0;
      }

      return state.level !== prev;
    },
  };
}

const WAVE_COUNT = 14;

export const FILM_WAVES_GLSL = `
#define WAVES ${WAVE_COUNT}
uniform vec4 uWave[WAVES];
uniform vec2 uWaveDir[WAVES];
uniform float uWaveTime;
uniform vec4 uWaveShape;
uniform float uWaveDrag;

float waveHeight(vec2 q) {
  float h = 0.0;
  for (int i = 0; i < WAVES; i++) {
    vec4 w = uWave[i];
    float t = uWaveTime - w.z;
    if (w.w <= 0.0 || t < 0.0 || t > 2.2) continue;
    float d = length(q - w.xy);
    float front = d - uWaveShape.x * t;
    float ring = exp(-front * front / (uWaveShape.y * uWaveShape.y * 0.35));
    float fade = exp(-t * 1.7) / (1.0 + d / (uWaveShape.y * 1.5));
    h += w.w * ring * sin(6.2831853 * front / uWaveShape.y) * fade;
  }
  return h * uWaveShape.z;
}

vec2 waveDrag(vec2 q) {
  vec2 s = vec2(0.0);
  for (int i = 0; i < WAVES; i++) {
    vec4 w = uWave[i];
    float t = uWaveTime - w.z;
    if (w.w <= 0.0 || t < 0.0 || t > 1.4) continue;
    vec2 r = q - w.xy;
    float near = exp(-dot(r, r) / (2.0 * uWaveShape.w * uWaveShape.w));
    s += uWaveDir[i] * (w.w * near * exp(-t * 3.2) * cos(t * 10.0));
  }
  return s * uWaveDrag;
}
`;

export interface WaveScaleConfig {
  speed: number;
  wavelength: number;
  height: number;
  reach: number;
  drag: number;
  spacing: number;
  fullSpeed: number;
}

export class FilmWaveController {
  uniforms = {
    uWave: {
      value: Array.from(
        { length: WAVE_COUNT },
        () => new THREE.Vector4(0, 0, -100, 0)
      ),
    },
    uWaveDir: {
      value: Array.from({ length: WAVE_COUNT }, () => new THREE.Vector2(1, 0)),
    },
    uWaveTime: { value: 0 },
    uWaveShape: { value: new THREE.Vector4(1, 1, 0, 1) },
    uWaveDrag: { value: 0 },
  };

  private scale: WaveScaleConfig = {
    speed: 1,
    wavelength: 1,
    height: 0,
    reach: 1,
    drag: 0,
    spacing: 1,
    fullSpeed: 1,
  };
  private origin = performance.now();
  private next = 0;
  private last: { x: number; y: number; t: number } | null = null;
  private vx = 0;
  private vy = 0;
  private travelled = 0;

  setScale(cfg: WaveScaleConfig): void {
    this.scale = cfg;
    this.uniforms.uWaveShape.value.set(
      cfg.speed,
      cfg.wavelength,
      cfg.height,
      cfg.reach
    );
    this.uniforms.uWaveDrag.value = cfg.drag;
  }

  update(nowMs: number, x: number, y: number, active: boolean): void {
    const t = (nowMs - this.origin) / 1000;
    this.uniforms.uWaveTime.value = t;
    if (!active) {
      this.last = null;
      this.travelled = 0;
      return;
    }

    const prev = this.last;
    this.last = { x, y, t };
    if (!prev) return;

    const dt = Math.max(1 / 240, t - prev.t);
    const dx = x - prev.x;
    const dy = y - prev.y;
    this.vx += (dx / dt - this.vx) * 0.35;
    this.vy += (dy / dt - this.vy) * 0.35;
    this.travelled += Math.hypot(dx, dy);

    if (this.travelled < this.scale.spacing) return;
    this.travelled = 0;

    const speed = Math.hypot(this.vx, this.vy);
    const strength = Math.min(1, speed / this.scale.fullSpeed);
    if (strength < 0.04) return;

    this.uniforms.uWave.value[this.next].set(x, y, t, strength);
    this.uniforms.uWaveDir.value[this.next].set(
      this.vx / speed,
      this.vy / speed
    );
    this.next = (this.next + 1) % WAVE_COUNT;
  }
}

const GRID_RES = 48;

export class FluidField {
  private vx = new Float32Array(GRID_RES * GRID_RES);
  private vy = new Float32Array(GRID_RES * GRID_RES);
  private tx = new Float32Array(GRID_RES * GRID_RES);
  private ty = new Float32Array(GRID_RES * GRID_RES);
  private last: { u: number; v: number } | null = null;
  energy = 0;

  update(
    dt: number,
    pointer: { u: number; v: number } | null,
    aspect: number
  ): void {
    const frames = dt * 60;
    if (pointer && this.last) {
      const pu = (pointer.u - this.last.u) / Math.max(dt, 1 / 240);
      const pv = (pointer.v - this.last.v) / Math.max(dt, 1 / 240);
      if (pu * pu + pv * pv > 1e-4) {
        this.splat(pointer.u, pointer.v, pu, pv, aspect);
      }
    }
    this.last = pointer ? { ...pointer } : null;

    let maxEnergy = 0;
    const damp = 0.92 ** frames;
    for (let y = 0; y < GRID_RES; y++) {
      for (let x = 0; x < GRID_RES; x++) {
        const idx = y * GRID_RES + x;
        const left = x > 0 ? idx - 1 : idx;
        const right = x < GRID_RES - 1 ? idx + 1 : idx;
        const down = y > 0 ? idx - GRID_RES : idx;
        const up = y < GRID_RES - 1 ? idx + GRID_RES : idx;
        this.tx[idx] =
          (this.vx[idx] * 0.6 +
            (this.vx[left] +
              this.vx[right] +
              this.vx[down] +
              this.vx[up]) *
              0.1) *
          damp;
        this.ty[idx] =
          (this.vy[idx] * 0.6 +
            (this.vy[left] +
              this.vy[right] +
              this.vy[down] +
              this.vy[up]) *
              0.1) *
          damp;
        maxEnergy = Math.max(
          maxEnergy,
          Math.abs(this.tx[idx]) + Math.abs(this.ty[idx])
        );
      }
    }

    this.vx.set(this.tx);
    this.vy.set(this.ty);
    this.energy = maxEnergy;
  }

  private splat(
    u: number,
    v: number,
    vx: number,
    vy: number,
    aspect: number
  ): void {
    const sigma = 0.07;
    const span = Math.ceil(sigma * 3 * GRID_RES);
    const cu = u * GRID_RES;
    const cv = v * GRID_RES;

    for (
      let y = Math.max(0, Math.floor(cv - span));
      y < Math.min(GRID_RES, Math.ceil(cv + span));
      y++
    ) {
      for (
        let x = Math.max(0, Math.floor(cu - span));
        x < Math.min(GRID_RES, Math.ceil(cu + span));
        x++
      ) {
        const du = ((x + 0.5) / GRID_RES - u) * aspect;
        const dv = (y + 0.5) / GRID_RES - v;
        const w = Math.exp(-(du * du + dv * dv) / (sigma * sigma));
        const idx = y * GRID_RES + x;
        this.vx[idx] += vx * w;
        this.vy[idx] += vy * w;
      }
    }
  }

  sample(u: number, v: number, out: { x: number; y: number }): void {
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      out.x = 0;
      out.y = 0;
      return;
    }
    const ix = Math.min(GRID_RES - 1, Math.floor(u * GRID_RES));
    const iy = Math.min(GRID_RES - 1, Math.floor(v * GRID_RES));
    const idx = iy * GRID_RES + ix;
    out.x = this.vx[idx];
    out.y = this.vy[idx];
  }
}

const matMvp = new THREE.Matrix4();
const matInv = new THREE.Matrix4();
const camRight = new THREE.Vector3();
const camUp = new THREE.Vector3();
const sampleVec = { x: 0, y: 0 };

export class ParticleCloud {
  pos: Float32Array;
  private vel: Float32Array;
  private home: Float32Array;
  private scatter: Float32Array;
  rand: Float32Array;
  count: number;
  private settledAt = 0;
  private lastForm = -1;
  private resting = false;
  private formPull: number;

  constructor(
    home: Float32Array,
    scatter: Float32Array,
    rand: Float32Array,
    formPull = 2
  ) {
    this.formPull = formPull;
    this.count = home.length / 3;
    this.home = home;
    this.scatter = scatter;
    this.rand = rand;
    this.pos = scatter.slice();
    this.vel = new Float32Array(home.length);
  }

  step(
    dt: number,
    nowMs: number,
    field: FluidField,
    points: THREE.Points,
    camera: THREE.Camera,
    viewExtent: { x: number; y: number },
    form: number
  ): boolean {
    if (this.resting && field.energy <= 0.002 && form === this.lastForm) {
      return false;
    }
    this.lastForm = form;
    const f = Math.min(3, dt * 60);
    const drag = 0.9 ** f;
    if (form < 0.999) this.settledAt = nowMs;

    const pullBoost =
      1 +
      (this.formPull - 1) * Math.max(0, 1 - (nowMs - this.settledAt) / 1500);
    const hasFluid = field.energy > 0.002;

    if (hasFluid) {
      matMvp
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(points.matrixWorld);
      matInv.copy(points.matrixWorld).invert();
      camRight.setFromMatrixColumn(camera.matrixWorld, 0).transformDirection(matInv);
      camUp.setFromMatrixColumn(camera.matrixWorld, 1).transformDirection(matInv);
    }

    const m = matMvp.elements;
    let maxVel = 0;

    for (let i = 0; i < this.count; i++) {
      const k = i * 3;
      const px = this.pos[k];
      const py = this.pos[k + 1];
      const pz = this.pos[k + 2];
      let vx = this.vel[k];
      let vy = this.vel[k + 1];
      let vz = this.vel[k + 2];
      let restoreScale = 1;

      if (hasFluid) {
        const clipW = m[3] * px + m[7] * py + m[11] * pz + m[15];
        const u = ((m[0] * px + m[4] * py + m[8] * pz + m[12]) / clipW + 1) * 0.5;
        const v = ((m[1] * px + m[5] * py + m[9] * pz + m[13]) / clipW + 1) * 0.5;
        field.sample(u, v, sampleVec);
        const fx = sampleVec.x * viewExtent.x;
        const fy = sampleVec.y * viewExtent.y;
        const force = 5e-4 * f;
        vx += (camRight.x * fx + camUp.x * fy) * force;
        vy += (camRight.y * fx + camUp.y * fy) * force;
        vz += (camRight.z * fx + camUp.z * fy) * force;
        restoreScale = Math.max(
          0.3,
          1 - Math.hypot(sampleVec.x, sampleVec.y) * 0.65
        );
      }

      const tx = this.scatter[k] + (this.home[k] - this.scatter[k]) * form;
      const ty =
        this.scatter[k + 1] + (this.home[k + 1] - this.scatter[k + 1]) * form;
      const tz =
        this.scatter[k + 2] + (this.home[k + 2] - this.scatter[k + 2]) * form;
      const spring = 0.005 * pullBoost * f * restoreScale;

      vx += (tx - px) * spring;
      vy += (ty - py) * spring;
      vz += (tz - pz) * spring;
      vx *= drag;
      vy *= drag;
      vz *= drag;

      this.vel[k] = vx;
      this.vel[k + 1] = vy;
      this.vel[k + 2] = vz;
      this.pos[k] = px + vx * f;
      this.pos[k + 1] = py + vy * f;
      this.pos[k + 2] = pz + vz * f;

      maxVel = Math.max(maxVel, Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
    }

    this.resting = maxVel < 2e-5;
    return true;
  }
}

export const BEAD_VERTEX_SHADER = `
  uniform float uSize;
  uniform float uScale;
  uniform float uForm;
  uniform float uTime;
  uniform float uDrift;
  attribute float aRandom;
  attribute float aDepth;
  varying float vDepth;
  void main() {
    vec3 p = position + uDrift * vec3(
      sin(uTime * (1.1 + aRandom) + aRandom * 40.0),
      cos(uTime * (0.9 + aRandom) + aRandom * 30.0),
      sin(uTime * (0.7 + aRandom) + aRandom * 20.0)
    );
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = aDepth;
    gl_PointSize = uSize * (0.7 + aRandom * 0.6) * mix(0.55, 1.0, uForm) * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const BEAD_FRAGMENT_SHADER = `
  uniform float uForm;
  uniform float uDepthTone;
  uniform float uAlpha;
  varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(c, c);
    if (r2 > 1.0) discard;
    vec3 n = vec3(c.x, -c.y, sqrt(1.0 - r2));
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    float env = smoothstep(-0.3, 0.95, r.y) * 0.7 + exp(-pow((r.y - 0.08) * 7.0, 2.0)) * 0.3;
    vec3 L = normalize(vec3(-0.4, 0.6, 0.75));
    float diffuse = max(dot(n, L), 0.0);
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(n, H), 0.0), 70.0) * 1.1 + pow(max(dot(n, H), 0.0), 12.0) * 0.18;
    float rim = pow(1.0 - n.z, 3.0);
    vec3 metal = vec3(0.88, 0.885, 0.89);
    vec3 base = metal * (0.14 + env * 0.95 + diffuse * 0.25) + vec3(spec) * 1.25 + rim * 0.28;
    base *= 0.82 + vDepth * uDepthTone;
    gl_FragColor = vec4(base * mix(0.45, 1.0, uForm), mix(0.5, 1.0, uForm) * uAlpha);
  }
`;

