import React, { lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, extend, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  CanvasTexture,
  CatmullRomCurve3,
  CubeUVReflectionMapping,
  DataTexture,
  FileLoader,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  MathUtils,
  Object3D,
  RGBAFormat,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import studioMap from './studio-map.json';
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor';

// Keep GLB decoders out of the procedural scene's download and startup path.
const FuelModel = lazy(() => import('./FuelModel'));

// One-line asset swap: set a centered, ~2.8-unit tall optimized GLB URL here.
const MODEL_URL = null;
extend({ RoundedBoxGeometry });

function StudioLighting() {
  const { scene } = useThree();
  const buffer = useLoader(FileLoader, `${import.meta.env.BASE_URL}fuel-studio.bin`, (loader) =>
    loader.setResponseType('arraybuffer'),
  );
  useLayoutEffect(() => {
    const map = new DataTexture(
      new Uint16Array(buffer),
      studioMap.width,
      studioMap.height,
      RGBAFormat,
      HalfFloatType,
    );
    map.mapping = CubeUVReflectionMapping;
    map.minFilter = LinearFilter;
    map.magFilter = LinearFilter;
    map.colorSpace = LinearSRGBColorSpace;
    map.needsUpdate = true;
    scene.environment = map;
    scene.environmentIntensity = 0.65;
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [buffer, scene]);
  return (
    <>
      <hemisphereLight args={['#f5f8ff', '#263965', 0.55]} />
      <directionalLight position={[-6, 3, 2]} intensity={3.4} color="#fffaff" />
      <directionalLight position={[-3, 2, -4]} intensity={3} color="#b6ceff" />
      <directionalLight position={[3, 1, -4]} intensity={10} color="#359aff" />
    </>
  );
}

// Radii and heights in model space, from the bottom of each part to the top.
const profile = (points) => points.map(([radius, y]) => new Vector2(radius, y));
const foot = profile([
  [0, -1.43],
  [0.37, -1.43],
  [0.405, -1.423],
  [0.43, -1.405],
  [0.442, -1.38],
  [0.449, -1.24],
  [0.445, -1.226],
  [0.43, -1.22],
]);
const collar = profile([
  [0.5, 0.682],
  [0.53, 0.685],
  [0.542, 0.693],
  [0.548, 0.752],
  [0.54, 0.764],
  [0.51, 0.766],
]);
const lid = profile([
  [0, 0.758],
  [0.515, 0.758],
  [0.545, 0.774],
  [0.55, 0.79],
  [0.544, 0.99],
  [0.534, 1.028],
  [0.51, 1.06],
  [0.475, 1.075],
  [0.432, 1.078],
  [0.405, 1.09],
  [0.35, 1.145],
  [0.295, 1.176],
  [0.22, 1.189],
  [0, 1.19],
]);
const spout = profile([
  [0.23, 1.045],
  [0.211, 1.13],
  [0.205, 1.265],
  [0.198, 1.284],
  [0, 1.284],
]);
const flipTop = profile([
  [0, -0.033],
  [0.213, -0.033],
  [0.232, -0.024],
  [0.236, 0.015],
  [0.223, 0.03],
  [0.18, 0.035],
  [0, 0.035],
]);
const handle = new CatmullRomCurve3(
  [
    [0.29, 1.12, 0],
    [0.48, 1.29, 0],
    [0.65, 1.35, 0],
    [0.764, 1.316, 0],
    [0.797, 1.206, 0],
    [0.735, 1.08, 0],
    [0.61, 0.98, 0],
    [0.49, 0.89, 0],
  ].map((point) => new Vector3(...point)),
);

function createBottleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  const paint = ctx.createLinearGradient(0, 0, 0, canvas.height);
  paint.addColorStop(0, '#06103a');
  paint.addColorStop(0.035, '#0b35a8');
  paint.addColorStop(0.92, '#072985');
  paint.addColorStop(1, '#041649');
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = '900 100px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = ctx.strokeStyle = '#f8fbff';
  ctx.lineWidth = 4;
  ctx.textAlign = 'center';
  ctx.translate(512, 212);
  ctx.transform(1, 0, -0.26, 1, 0, 0);
  for (const [word, y] of [
    ['GYM', 0],
    ['FUEL', 88],
  ]) {
    ctx.save();
    ctx.scale(275 / ctx.measureText(word).width, 1);
    ctx.strokeText(word, 0, y);
    ctx.fillText(word, 0, y);
    ctx.restore();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function BottleFinish() {
  // Compile the first material with its map attached, even on a cold start.
  const [texture] = useState(createBottleTexture);
  useEffect(() => () => texture.dispose(), [texture]);
  return <meshStandardMaterial map={texture} metalness={0.39} roughness={0.33} />;
}

function Shaker() {
  const ribs = useRef();
  useLayoutEffect(() => {
    const rib = new Object3D();
    for (let i = 0; i < ribs.current.count; i++) {
      const angle = (i / ribs.current.count) * Math.PI * 2;
      rib.position.set(Math.sin(angle) * 0.544, 0.909, Math.cos(angle) * 0.544);
      rib.rotation.set(0, angle, 0);
      rib.rotateX(-0.036);
      rib.updateMatrix();
      ribs.current.setMatrixAt(i, rib.matrix);
    }
    ribs.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <>
      <mesh position={[0, -0.265, 0]}>
        <cylinderGeometry args={[0.534, 0.448, 1.93, 64, 1, false, Math.PI]} />
        <BottleFinish />
      </mesh>
      <mesh>
        <latheGeometry args={[foot, 64]} />
        <meshStandardMaterial color="#072677" metalness={0.45} roughness={0.36} />
      </mesh>
      <mesh>
        <latheGeometry args={[collar, 64]} />
        <meshStandardMaterial color="#e2e4eb" metalness={0.91} roughness={0.24} />
      </mesh>
      <mesh>
        <latheGeometry args={[lid, 64]} />
        <meshStandardMaterial color="#16171d" roughness={0.38} />
      </mesh>
      <instancedMesh ref={ribs} args={[null, null, 18]}>
        <roundedBoxGeometry args={[0.054, 0.215, 0.041, 1, 0.015]} />
        <meshStandardMaterial color="#1b1c23" roughness={0.39} />
      </instancedMesh>
      <group rotation={[0, 0.41, 0]}>
        <mesh>
          <tubeGeometry args={[handle, 36, 0.061, 12, false]} />
          <meshStandardMaterial color="#16171d" roughness={0.4} />
        </mesh>
        <mesh position={[-0.258, 0, 0]}>
          <latheGeometry args={[spout, 40]} />
          <meshStandardMaterial color="#111217" roughness={0.55} />
        </mesh>
        <mesh position={[-0.274, 1.32, 0]}>
          <latheGeometry args={[flipTop, 40]} />
          <meshStandardMaterial color="#134ae2" roughness={0.29} />
        </mesh>
        <mesh position={[0.018, 1.298, 0]} rotation={[0, 0, -0.17]}>
          <roundedBoxGeometry args={[0.43, 0.071, 0.23, 3, 0.034]} />
          <meshStandardMaterial color="#1142db" roughness={0.31} />
        </mesh>
        <mesh position={[0.18, 1.199, 0]}>
          <roundedBoxGeometry args={[0.132, 0.205, 0.296, 3, 0.064]} />
          <meshStandardMaterial color="#1b1c22" roughness={0.38} />
        </mesh>
        <mesh position={[0.18, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.033, 0.033, 0.307, 24]} />
          <meshStandardMaterial color="#d8d9de" metalness={0.84} roughness={0.25} />
        </mesh>
      </group>
    </>
  );
}

function Lifecycle({ onReady, onFailure }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const lost = (event) => {
      event.preventDefault();
      onFailure();
    };
    gl.domElement.addEventListener('webglcontextlost', lost);
    let cancelled = false;
    const compile = gl.extensions.has('KHR_parallel_shader_compile')
      ? gl.compileAsync(scene, camera)
      : Promise.resolve().then(() => gl.compile(scene, camera));
    compile
      .then(() => {
        if (!cancelled) onReady();
      })
      .catch(() => {
        if (!cancelled) onFailure();
      });
    return () => {
      cancelled = true;
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, scene, camera, onReady, onFailure]);
  return null;
}

function PerformanceProbe() {
  const snapshot = useRef({ frames: 0, since: 0 });
  useFrame(({ gl }) => {
    if (!window.location.search.includes('sceneDebug=1')) return;
    const now = performance.now();
    const sample = snapshot.current;
    if (!sample.since) sample.since = now;
    sample.frames++;
    window.__fuelMetrics = window.__fuelMetrics || { samples: [], frames: 0 };
    window.__fuelMetrics.frames++;
    if (now - sample.since >= 1000) {
      window.__fuelMetrics.samples.push(
        Number(((sample.frames * 1000) / (now - sample.since)).toFixed(1)),
      );
      window.__fuelMetrics.samples = window.__fuelMetrics.samples.slice(-60);
      window.__fuelMetrics.drawCalls = gl.info.render.calls;
      window.__fuelMetrics.triangles = gl.info.render.triangles;
      window.__fuelMetrics.dpr = gl.getPixelRatio();
      sample.since = now;
      sample.frames = 0;
    }
  });
  return null;
}

export default function FuelScene({ active, motion, onReady, onFailure }) {
  const [mobile, setMobile] = useState(
    () => window.matchMedia('(max-width: 700px), (pointer: coarse)').matches,
  );
  const [dpr, setDpr] = useState(mobile ? 1 : 1.25);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px), (pointer: coarse)');
    const change = () => {
      setMobile(query.matches);
      setDpr(query.matches ? 1 : 1.25);
    };
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  const [compiled, setCompiled] = useState(false);
  const ready = useCallback(() => {
    setCompiled(true);
    onReady();
  }, [onReady]);
  return (
    <div className="fuel-canvas" aria-hidden="true">
      <Canvas
        frameloop={active && compiled ? 'always' : 'never'}
        dpr={dpr}
        camera={{ position: [0, 0.3, 5.3], fov: 36 }}
        gl={{ alpha: true, antialias: !mobile, powerPreference: 'low-power' }}
      >
        <PerformanceMonitor
          bounds={() => [35, 55]}
          iterations={5}
          flipflops={2}
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(mobile ? 1.25 : 1.5)}
          onFallback={() => setDpr(1)}
        />
        {import.meta.env.DEV && <PerformanceProbe />}
        <StudioLighting />
        <MotionRig motion={motion} active={active} />
        <Lifecycle onReady={ready} onFailure={onFailure} />
      </Canvas>
    </div>
  );
}

function MotionRig({ motion, active }) {
  const model = useRef();
  const reveal = useRef();
  const elapsed = useRef(0);
  useFrame(({ camera }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    elapsed.current += dt;
    const state = motion.current;
    if (!state.drag) {
      state.spin += state.velocity * dt * 60;
      state.velocity *= Math.exp(-5 * dt);
    }
    const damp = (from, to, speed = 4) => MathUtils.damp(from, to, speed, dt);
    model.current.rotation.x = damp(model.current.rotation.x, 0.1 + state.y * 0.11);
    model.current.rotation.y = damp(model.current.rotation.y, state.x * 0.2 + state.spin);
    model.current.rotation.z = damp(model.current.rotation.z, -0.22 + state.x * 0.035);
    model.current.position.y = 0.085 + Math.sin(elapsed.current * 0.8) * 0.035;
    camera.position.z = damp(camera.position.z, 5.3 - state.scroll * 0.12);
    camera.position.x = damp(camera.position.x, state.x * 0.1);
    camera.lookAt(0, 0, 0);
    reveal.current.position.set(state.x * 2, 1 - state.y * 2, 3);
    reveal.current.intensity = damp(reveal.current.intensity, state.shine * 6);
  });
  return (
    <>
      <pointLight ref={reveal} intensity={0} distance={7} color="#b9d3ff" />
      <group ref={model} rotation={[0.1, 0, -0.22]} position={[0, 0.085, 0]}>
        {MODEL_URL ? <FuelModel url={MODEL_URL} active={active} /> : <Shaker />}
      </group>
    </>
  );
}
