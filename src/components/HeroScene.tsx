import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { THEME_EVENT } from "../themes";

const vertexShader = `
  uniform float uTime;
  uniform float uHover;
  uniform float uFlash;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vDisp;

  vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    float t = uTime * 0.35;
    float n = snoise(normal * 1.4 + t) * 0.5 + snoise(position * 0.9 - t * 0.5) * 0.5;
    float disp = n * (0.18 + uHover * 0.18 + uFlash * 0.28);
    vDisp = disp;
    vec3 pos = position + normal * disp;
    vec3 worldNormal = normalize(normalMatrix * normal);
    vNormal = worldNormal;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uHover;
  uniform float uFlash;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vDisp;

  void main() {
    float fresnel = pow(1.0 - clamp(dot(vNormal, vView), 0.0, 1.0), 2.4);
    float ripple = 0.5 + 0.5 * sin(uTime * 1.2 + vDisp * 8.0);
    vec3 base = mix(uColorA, uColorB, clamp(vDisp * 1.5 + 0.5, 0.0, 1.0));
    vec3 glow = uColorB * fresnel * (1.1 + uHover * 0.9 + uFlash * 1.6);
    vec3 color = base * (0.35 + 0.25 * ripple + uFlash * 0.35) + glow;
    color = mix(color, uColorB, uFlash * 0.35);
    gl_FragColor = vec4(color, 1.0);
  }
`;

function Orb() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const hover = useRef(0);
  const pulse = useRef(0);
  const flash = useRef(0);
  const previousPointer = useRef({ x: 0, y: 0 });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uFlash: { value: 0 },
      uColorA: { value: new THREE.Color("#ffffff") },
      uColorB: { value: new THREE.Color("#e8a598") },
    }),
    [],
  );

  useEffect(() => {
    function onTheme() { flash.current = 1; pulse.current = 1; }
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const m = mat.current;
    const obj = mesh.current;
    if (!m || !obj) return;

    const px = state.pointer.x;
    const py = state.pointer.y;
    const speed = Math.hypot(px - previousPointer.current.x, py - previousPointer.current.y);
    previousPointer.current = { x: px, y: py };
    pulse.current = Math.max(pulse.current * 0.9, Math.min(1, speed * 10));
    flash.current = Math.max(0, flash.current - delta * 1.8);

    const targetX = px * 0.38;
    const targetY = py * 0.28;
    obj.rotation.y += delta * (0.18 + pulse.current * 0.5);
    obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, targetY, 0.05);
    obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, -targetX * 0.4, 0.05);
    obj.position.x = THREE.MathUtils.lerp(obj.position.x, targetX, 0.05);
    obj.position.y = THREE.MathUtils.lerp(obj.position.y, targetY + Math.sin(t * 0.7) * 0.08, 0.05);

    const style = getComputedStyle(document.documentElement);
    const surface = style.getPropertyValue("--color-surface").trim() || "#ffffff";
    const accent = style.getPropertyValue("--color-accent").trim() || "#e8a598";
    m.uniforms.uColorA.value.set(surface);
    m.uniforms.uColorB.value.set(accent);
    m.uniforms.uTime.value = t;
    hover.current = THREE.MathUtils.lerp(hover.current, Math.max(pulse.current, px !== 0 || py !== 0 ? 0.45 : 0), 0.08);
    m.uniforms.uHover.value = hover.current;
    m.uniforms.uFlash.value = flash.current;
  });

  return (
    <mesh ref={mesh} scale={1.25}>
      <icosahedronGeometry args={[1, 32]} />
      <shaderMaterial ref={mat} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
    </mesh>
  );
}

function Particles() {
  const ref = useRef<THREE.Points>(null);
  const flash = useRef(0);
  const count = 1200;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.2 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useEffect(() => {
    function onTheme() { flash.current = 1; }
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);

  useFrame((_, delta) => {
    const points = ref.current;
    if (!points) return;
    const material = points.material as THREE.PointsMaterial;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent-strong").trim() || "#d98c7c";
    material.color.set(accent);
    flash.current = Math.max(0, flash.current - delta * 1.5);
    points.rotation.y += delta * (0.04 + flash.current * 0.35);
    points.rotation.x += delta * (0.012 + flash.current * 0.2);
    const scale = 1 + flash.current * 0.12;
    points.scale.setScalar(scale);
    material.opacity = 0.55 + flash.current * 0.35;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} sizeAttenuation color="#e8a598" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function ThemeSync() {
  const point = useRef<THREE.PointLight>(null);
  const flash = useRef(0);

  useEffect(() => {
    function onTheme() { flash.current = 1; }
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);

  useFrame((_, delta) => {
    if (!point.current) return;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() || "#e8a598";
    point.current.color.set(accent);
    flash.current = Math.max(0, flash.current - delta * 2);
    point.current.intensity = 9 + flash.current * 14;
  });

  return <pointLight ref={point} position={[-4, -2, -3]} intensity={9} color="#e8a598" distance={12} />;
}

export default function HeroScene() {
  return (
    <Canvas
      className="absolute inset-0"
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      frameloop="always"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={1.0} color="#ffffff" />
      <ThemeSync />
      <Orb />
      <Particles />
    </Canvas>
  );
}
