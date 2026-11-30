// Facade windows: a tiny procedural "texture" done in the shader from WORLD position, so it works on any box size (instanced or not),
// stays flat-shaded and costs nothing extra. Vertical faces get a grid of dark glass windows (a few lit); roofs and ground stay plain.
import * as THREE from "three";

export type FacadeKind = "tower" | "house" | "shop";
// floor height, window pitch (m), window box (x0,x1,y0,y1 in cell fractions), lit fraction, max height with windows, lobby height (no windows)
const SPEC: Record<FacadeKind, [number, number, number, number, number, number, number, number, number]> = {
  tower: [3.8, 3.4, 0.14, 0.86, 0.2, 0.8, 0.2, 9999, 3.6],
  house: [3.0, 3.2, 0.28, 0.72, 0.3, 0.76, 0.22, 7.2, 0.2],
  shop: [4.2, 5.0, 0.08, 0.92, 0.25, 0.7, 0.15, 9999, 0.2],
};
const cache = new Map<string, THREE.MeshStandardMaterial>();

export function facadeMaterial(kind: FacadeKind, color?: string): THREE.MeshStandardMaterial {
  const k = `${kind}|${color ?? "-"}`;
  if (cache.has(k)) return cache.get(k)!;
  const [fh, pitch, x0, x1, y0, y1, lit, maxH, lobby] = SPEC[kind];
  const mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1, ...(color ? { color } : {}) });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;")
      .replace("#include <project_vertex>", `#include <project_vertex>
#ifdef USE_INSTANCING
  vec4 wp_ = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
  vWN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
#else
  vec4 wp_ = modelMatrix * vec4(transformed, 1.0);
  vWN = normalize(mat3(modelMatrix) * objectNormal);
#endif
  vWP = wp_.xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;")
      .replace("#include <color_fragment>", `#include <color_fragment>
  {
    vec3 n_ = normalize(vWN);
    if (abs(n_.y) < 0.5 && vWP.y > ${lobby.toFixed(2)} && vWP.y < ${maxH.toFixed(1)}) {
      float u_ = abs(n_.x) > abs(n_.z) ? vWP.z : vWP.x;
      vec2 g_ = vec2(u_ / ${pitch.toFixed(2)}, vWP.y / ${fh.toFixed(2)});
      vec2 cell_ = floor(g_), f_ = fract(g_);
      float win_ = step(${x0.toFixed(2)}, f_.x) * step(f_.x, ${x1.toFixed(2)}) * step(${y0.toFixed(2)}, f_.y) * step(f_.y, ${y1.toFixed(2)});
      float r_ = fract(sin(dot(cell_ + floor(vWP.xz * 0.013), vec2(12.9898, 78.233))) * 43758.5453);
      vec3 glass_ = mix(vec3(0.09, 0.15, 0.23), vec3(0.98, 0.84, 0.46), step(${(1 - lit).toFixed(2)}, r_));
      diffuseColor.rgb = mix(diffuseColor.rgb, glass_, win_);
    }
  }`);
  };
  mat.customProgramCacheKey = () => `facade-${kind}`;
  cache.set(k, mat);
  return mat;
}
