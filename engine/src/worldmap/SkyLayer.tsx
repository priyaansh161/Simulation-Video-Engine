// Renders the altitude-driven sky: gradient dome, star layer fading in, and the thin limb band at the horizon. Follows the camera.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { atmosphere, R_PLANET, type Atmo } from "./atmosphere";

const Dome: React.FC<{ a: Atmo }> = ({ a }) => {
  const g = useMemo(() => new THREE.SphereGeometry(30000, 32, 20), []);
  const colors = useMemo(() => new Float32Array(g.attributes.position.count * 3), [g]);
  useMemo(() => {
    const t = new THREE.Color(a.top), h = new THREE.Color(a.horizon), c = new THREE.Color(), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const k = Math.max(0, pos.getY(i) / 30000); c.copy(h).lerp(t, Math.pow(k, 0.45 + 0.5 * a.limb));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }, [a.top, a.horizon, a.limb, g, colors]);
  return <mesh geometry={g}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>;
};

const StarLayer: React.FC<{ opacity: number }> = ({ opacity }) => {
  const geo = useMemo(() => {
    const n = 2600, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const z = random(`as${i}z`) * 2 - 1, an = random(`as${i}a`) * Math.PI * 2, r = Math.sqrt(1 - z * z);
      p.set([Math.cos(an) * r * 28000, Math.abs(z) * 28000 * 0.9 + 600, Math.sin(an) * r * 28000], i * 3); // upper hemisphere only
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, []);
  if (opacity < 0.01) return null;
  return <points geometry={geo} frustumCulled={false}><pointsMaterial color="#ffffff" size={2.4} sizeAttenuation={false} transparent opacity={opacity} fog={false} depthWrite={false} /></points>;
};

/** Thin bright band just above the horizon (the atmosphere limb / "ozone line"). Open cylinder with a vertical colour gradient. */
const LimbBand: React.FC<{ a: Atmo }> = ({ a }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(26000, 26000, 3200, 48, 1, true), []);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color() }, uOp: { value: 0 } },
    vertexShader: "varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 uColor; uniform float uOp; varying float vY; void main(){ float k = clamp((vY+1600.0)/3200.0,0.0,1.0); float band = exp(-pow((k-0.5)*7.0,2.0)); gl_FragColor = vec4(uColor*band, uOp*band); }",
  }), []);
  mat.uniforms.uColor.value.set(a.limbColor); mat.uniforms.uOp.value = a.limb * Math.min(1, 0.15 + a.alt / 25000) * 0.9;
  if (a.limb < 0.01 || a.alt < 4000) return null;
  return <mesh geometry={geo} material={mat} position={[0, 300 - Math.tan(Math.acos(R_PLANET / (R_PLANET + a.alt))) * 26000, 0]} frustumCulled={false} renderOrder={5} />;
};

export const AtmosphereLayer: React.FC<{ alt: number; heat?: number; follow: [number, number, number] }> = ({ alt, heat = 0, follow }) => {
  const a = useMemo(() => atmosphere(alt, heat), [alt, heat]);
  return (
    <group position={follow}>
      <Dome a={a} />
      <StarLayer opacity={a.stars} />
      <LimbBand a={a} />
    </group>
  );
};
