// SHARED PROCEDURAL VOLUMETRIC SPRITE & BILLBOARD ENGINE (Engine v4.5):
// Gives our flat low-poly world Amadeus-style realistic volumetric fireballs, billowing turbulent smoke,
// dramatic storm clouds, and bright glowing stars — 100% procedural (zero downloads), deterministic,
// 1 draw call via InstancedMesh + vertex-shader spherical billboarding (immune to gl_PointSize caps!).
import * as THREE from "three";

function hash2(x: number, y: number, s: number): number {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function vnoise(x: number, y: number, s: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s);
  const c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm2(x: number, y: number, s: number, oct = 5): number {
  let val = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < oct; i++) {
    val += amp * vnoise(x * freq, y * freq, s + i * 17);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

let cloudTexCache: THREE.CanvasTexture | null = null;
let starTexCache: THREE.CanvasTexture | null = null;

/**
 * Procedural 256x256 turbulent volumetric smoke/fire/cloud puff texture with soft wispy edges
 * and subtle top-lit internal shading so overlapping puffs read like rich 3D fluid volumes.
 */
export function fbmCloudTexture(): THREE.CanvasTexture {
  if (cloudTexCache) return cloudTexCache;
  const N = 256;
  const c = document.createElement("canvas");
  c.width = N;
  c.height = N;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = (x / N) * 2 - 1;
      const v = (y / N) * 2 - 1;
      const r = Math.hypot(u, v);
      const n1 = fbm2(x / 46, y / 46, 13, 5);
      const n2 = fbm2(x / 20 + 7, y / 20 + 3, 41, 4);
      // Billowing silhouette: radial falloff sculpted by multi-octave FBM noise
      const edge = Math.max(0, 1 - r * (1.05 + (n1 - 0.5) * 0.55));
      const alpha = Math.pow(edge, 1.35) * (0.55 + 0.65 * n2);
      // Internal volumetric top-left lighting gradient so smoke/clouds have crisp 3D depth
      const shade = Math.min(1, Math.max(0.42, 0.72 - v * 0.22 - u * 0.1 + (n2 - 0.5) * 0.35));
      const g = Math.round(shade * 255);
      const idx = (y * N + x) * 4;
      img.data[idx] = g;
      img.data[idx + 1] = g;
      img.data[idx + 2] = g;
      img.data[idx + 3] = Math.min(255, Math.round(alpha * 255));
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cloudTexCache = tex;
  return tex;
}

/** Crisp radial star / ember glow sprite texture (128x128). */
export function glowSpriteTexture(): THREE.CanvasTexture {
  if (starTexCache) return starTexCache;
  const N = 128;
  const c = document.createElement("canvas");
  c.width = N;
  c.height = N;
  const ctx = c.getContext("2d")!;
  const grd = ctx.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  grd.addColorStop(0.0, "rgba(255,255,255,1.0)");
  grd.addColorStop(0.22, "rgba(255,255,255,0.85)");
  grd.addColorStop(0.55, "rgba(255,255,255,0.22)");
  grd.addColorStop(1.0, "rgba(255,255,255,0.0)");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, N, N);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  starTexCache = tex;
  return tex;
}

/**
 * Vertex-shader spherical billboard ShaderMaterial for InstancedMesh<PlaneGeometry>.
 * Uses `instanceMatrix` translation + X-column length as uniform billboard radius, `instanceColor` for RGB,
 * and optional instanced float attributes `aAlpha` and `aRot`!
 */
export function makeBillboardMaterial(tex: THREE.Texture, additive = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
    },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aRot;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vUv = uv;
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor;
        #else
          vColor = vec3(1.0);
        #endif
        vAlpha = aAlpha;
        // Extract world center and uniform scale from instanceMatrix
        vec4 mvCenter = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sx = length(vec3(instanceMatrix[0].xyz));
        float sy = length(vec3(instanceMatrix[1].xyz));
        float cs = cos(aRot);
        float sn = sin(aRot);
        vec2 p = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs);
        mvCenter.xy += p * vec2(sx, sy);
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 t = texture2D(uMap, vUv);
        float a = t.a * vAlpha;
        if (a < 0.015) discard;
        gl_FragColor = vec4(t.rgb * vColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    toneMapped: false,
  });
}

/**
 * TRUE BOUNDARYLESS LIT VOLUMETRIC PUFF SHADER (Engine v4.5):
 * Zero circular edges, zero polygonal spheres! Uses domain-warped FBM density in the fragment shader
 * with high solid internal opacity (real physical mass!), directional self-shadowing across turbulent ridges,
 * and optional internal fiery/plasma veining (for cinematic explosions & storm thunderheads).
 * Per-instance attributes: `instanceColor` (base smoke/cloud color), `aAlpha` (opacity), `aRot` (spin),
 * `aSeed` (unique noise offset per puff), `aHeat` (0..1 internal fire/underlit glow intensity).
 */
export function makeLitVolumetricPuffMaterial(hotColor: string, midHotColor: string, lightDir: [number, number, number] = [0.5, 0.8, 0.35]): THREE.ShaderMaterial {
  const ld = new THREE.Vector3(...lightDir).normalize();
  return new THREE.ShaderMaterial({
    uniforms: {
      uHotColor: { value: new THREE.Color(hotColor) },
      uMidHotColor: { value: new THREE.Color(midHotColor) },
      uLightDir: { value: ld },
    },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aRot;
      attribute float aSeed;
      attribute float aHeat;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vSeed;
      varying float vHeat;
      void main() {
        vUv = uv;
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor;
        #else
          vColor = vec3(0.35);
        #endif
        vAlpha = aAlpha;
        vSeed = aSeed;
        vHeat = aHeat;
        vec4 mvCenter = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sx = length(vec3(instanceMatrix[0].xyz));
        float sy = length(vec3(instanceMatrix[1].xyz));
        float cs = cos(aRot);
        float sn = sin(aRot);
        vec2 p = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs);
        mvCenter.xy += p * vec2(sx, sy);
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uHotColor;
      uniform vec3 uMidHotColor;
      uniform vec3 uLightDir;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vSeed;
      varying float vHeat;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 q = vUv * 2.0 - 1.0;
        float dist = length(q);
        if (dist > 1.0) discard;

        // Domain-warped FBM carves organic, turbulent, boundaryless smoke/cloud silhouettes (zero circles!)
        vec2 p = q * 2.1 + vec2(vSeed * 13.7, vSeed * 29.3);
        vec2 warp = vec2(fbm(p + vec2(1.7, 9.2)), fbm(p + vec2(8.3, 2.8)));
        float n = fbm(p + (warp - 0.5) * 1.45);

        // High solid internal mass with soft, tattered, boundaryless edges
        float radial = 1.0 - smoothstep(0.15, 0.98, dist + (n - 0.52) * 0.72);
        float density = smoothstep(0.06, 0.58, radial * (0.65 + 0.75 * n));
        float alpha = density * vAlpha;
        if (alpha < 0.02) discard;

        // Directional self-shadowing across turbulent cauliflower billows
        float nLit = fbm(p + (warp - 0.5) * 1.45 + uLightDir.xy * 0.28);
        float ridge = clamp((n - nLit) * 2.6 + 0.58 + dot(q, uLightDir.xy) * 0.28, 0.22, 1.28);
        vec3 smokeCol = vColor * ridge;

        // Internal fiery / glowing veins erupting through turbulent crevices when vHeat > 0!
        float fireMask = smoothstep(0.28, 0.85, n * 0.9 + (1.0 - dist) * 0.45) * vHeat;
        vec3 fireCol = mix(uMidHotColor, uHotColor, smoothstep(0.35, 0.88, fireMask));
        vec3 col = mix(smokeCol, fireCol * 1.45, clamp(fireMask * 1.35, 0.0, 1.0));

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    toneMapped: false,
  });
}
