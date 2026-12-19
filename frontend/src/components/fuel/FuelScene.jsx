import React, { lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, extend, useFrame, useLoader, useThree } from '@react-three/fiber';
import {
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
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import studioMap from './studio-map.json';
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor';
import BottleFinish, { useLidProjection } from './BottleFinish';

// Keep GLB decoders out of the procedural scene's download and startup path.
const FuelModel = lazy(() => import('./FuelModel'));

// One-line asset swap: set a centered, ~2.8-unit tall optimized GLB URL here.
const MODEL_URL = null;
const CAMERA_DISTANCE = 13.1;
const REST_TILT = -13 * Math.PI / 180;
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
    scene.environmentIntensity = 0.22;
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [buffer, scene]);
  return (
    <>
      <hemisphereLight args={['#fff9f5', '#172356', 0.45]} />
      <directionalLight position={[-6, 4, 2]} intensity={1.95} color="#fff3e6" />
      <directionalLight position={[-2, 6, 1]} intensity={1.35} color="#fffbf6" />
      <directionalLight position={[-4, 1, -3]} intensity={3.5} color="#f1efeb" />
      <directionalLight position={[4, 0, -4]} intensity={8} color="#008dff" />
    </>
  );
}

// Radii and heights in model space, from the bottom of each part to the top.
const profile = (points) => points.map(([radius, y]) => new Vector2(radius, y));
const foot = profile([
  [0, -1.396],
  [0.23, -1.396],
  [0.24, -1.402],
  [0.265, -1.402],
  [0.275, -1.396],
  [0.33, -1.396],
  [0.35, -1.426],
  [0.37, -1.43],
  [0.404, -1.421],
  [0.424, -1.398],
  [0.432, -1.36],
  [0.437, -1.25],
  [0.433, -1.239],
  [0.425, -1.234],
  [0.425, -1.219],
]);
const collar = profile([
  [0.5, 0.682],
  [0.522, 0.686],
  [0.524, 0.692],
  [0.524, 0.75],
  [0.518, 0.754],
  [0.506, 0.76],
]);
const lid = profile([
  [0, 0.758],
  [0.502, 0.758],
  [0.52, 0.771],
  [0.524, 0.779],
  [0.522, 0.79],
  [0.517, 0.794],
  [0.517, 0.984],
  [0.51, 1.018],
  [0.487, 1.05],
  [0.465, 1.067],
  [0.432, 1.078],
  [0.405, 1.09],
  [0.35, 1.145],
  [0.295, 1.176],
  [0.22, 1.189],
  [0, 1.19],
]);
const spout = profile([
  [0.231, 1.038],
  [0.218, 1.126],
  [0.218, 1.145],
  [0.211, 1.149],
  [0.215, 1.154],
  [0.206, 1.265],
  [0.198, 1.284],
  [0, 1.284],
]);
const flipTop = profile([
  [0, -0.033],
  [0.213, -0.033],
  [0.232, -0.026],
  [0.236, -0.007],
  [0.232, 0.01],
  [0.206, 0.023],
  [0.17, 0.029],
  [0, 0.029],
]);
const handle = new CatmullRomCurve3(
  [
    [0.32, 1.113, 0],
    [0.49, 1.292, 0],
    [0.654, 1.345, 0],
    [0.737, 1.304, 0],
    [0.725, 1.206, 0],
    [0.65, 1.079, 0],
    [0.58, 1.008, 0],
    [0.457, 0.955, 0],
  ].map((point) => new Vector3(...point)),
);

function Shaker({ model }) {
  const { project, viewToBottle } = useLidProjection();
  useFrame(({ camera }) => {
    model.current.updateMatrixWorld();
    camera.updateMatrixWorld();
    viewToBottle.copy(model.current.matrixWorld).invert().multiply(camera.matrixWorld);
  });
  const ribs = useRef();
  useLayoutEffect(() => {
    const rib = new Object3D();
    for (let i = 0; i < ribs.current.count; i++) {
      const angle = (i / ribs.current.count) * Math.PI * 2;
      rib.position.set(Math.sin(angle) * 0.516, 0.916, Math.cos(angle) * 0.516);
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
        <cylinderGeometry args={[0.522, 0.437, 1.93, 128, 1, true, Math.PI]} />
        <BottleFinish />
      </mesh>
      <mesh>
        <latheGeometry args={[foot, 64]} />
        <BottleFinish base />
      </mesh>
      <mesh>
        <latheGeometry args={[collar, 64]} />
        <meshStandardMaterial onBeforeCompile={project} color="#dcd4d0" metalness={0.88} roughness={0.23} envMapIntensity={0.57} />
      </mesh>
      <mesh>
        <latheGeometry args={[lid, 64]} />
        <meshStandardMaterial onBeforeCompile={project} color="#1b191b" roughness={0.58} />
      </mesh>
      <instancedMesh ref={ribs} args={[null, null, 18]}>
        <roundedBoxGeometry args={[0.058, 0.225, 0.034, 2, 0.014]} />
        <meshStandardMaterial onBeforeCompile={project} color="#1b191c" roughness={0.56} />
      </instancedMesh>
      <group rotation={[0, 0.2, 0]}>
        <mesh>
          <tubeGeometry args={[handle, 40, 0.052, 20, false]} />
          <meshStandardMaterial onBeforeCompile={project} color="#151416" roughness={0.49} />
        </mesh>
        <mesh position={[-0.258, 0, 0]}>
          <latheGeometry args={[spout, 40]} />
          <meshStandardMaterial onBeforeCompile={project} color="#111217" roughness={0.55} />
        </mesh>
        <mesh position={[-0.265, 1.316, 0]} rotation={[0, 0, 0.09]}>
          <latheGeometry args={[flipTop, 40]} />
          <meshStandardMaterial onBeforeCompile={project} color="#0634ba" roughness={0.42} />
        </mesh>
        <mesh position={[0.025, 1.285, 0]} rotation={[0, 0, -0.245]}>
          <roundedBoxGeometry args={[0.352, 0.073, 0.23, 3, 0.035]} />
          <meshStandardMaterial onBeforeCompile={project} color="#0634ba" roughness={0.42} />
        </mesh>
        <group position={[-0.31, 1.34, 0]} rotation={[0, 0, 0.09]}>
          {[-2, -1, 0, 1, 2].map((i) => (
            <mesh key={i} position={[i * 0.047, 0, 0]}>
              <roundedBoxGeometry args={[0.022, 0.019, 0.27 - Math.abs(i) * 0.031, 1, 0.009]} />
              <meshStandardMaterial onBeforeCompile={project} color="#0b3fbb" roughness={0.46} />
            </mesh>
          ))}
        </group>
        <mesh position={[0.18, 1.199, 0]}>
          <roundedBoxGeometry args={[0.132, 0.205, 0.296, 3, 0.064]} />
          <meshStandardMaterial onBeforeCompile={project} color="#1b1c22" roughness={0.38} />
        </mesh>
        <mesh position={[0.18, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.033, 0.033, 0.307, 24]} />
          <meshStandardMaterial onBeforeCompile={project} color="#d8d9de" metalness={0.84} roughness={0.25} />
        </mesh>
      </group>
    </>
  );
}

function Lifecycle({ onCompiled, onReady, onFailure }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const lost = (event) => {
      event.preventDefault();
      onFailure();
    };
    gl.domElement.addEventListener('webglcontextlost', lost);
    let cancelled = false;
    const previous = scene.onAfterRender;
    const reveal = (...args) => {
      scene.onAfterRender = previous;
      previous.apply(scene, args);
      onReady();
    };
    const compile = gl.extensions.has('KHR_parallel_shader_compile')
      ? gl.compileAsync(scene, camera)
      : Promise.resolve().then(() => gl.compile(scene, camera));
    compile
      .then(() => {
        if (cancelled) return;
        // Compiling shaders doesn't draw the bottle. Keep the poster until the first draw.
        scene.onAfterRender = reveal;
        onCompiled(true);
      })
      .catch(() => {
        if (!cancelled) onFailure();
      });
    return () => {
      cancelled = true;
      if (scene.onAfterRender === reveal) scene.onAfterRender = previous;
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, scene, camera, onCompiled, onReady, onFailure]);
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

export default function FuelScene({ active, reduced, motion, onReady, onFailure }) {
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
  return (
    <div className="fuel-canvas" aria-hidden="true">
      <Canvas
        frameloop={!active || !compiled ? 'never' : reduced ? 'demand' : 'always'}
        dpr={dpr}
        camera={{ position: [0, 0, CAMERA_DISTANCE], fov: 14 }}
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
        <MotionRig motion={motion} active={active} reduced={reduced} />
        <Lifecycle onCompiled={setCompiled} onReady={onReady} onFailure={onFailure} />
      </Canvas>
    </div>
  );
}

function MotionRig({ motion, active, reduced }) {
  const model = useRef();
  const elapsed = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const state = motion.current;
    if (!reduced || !active) return;
    state.invalidate = invalidate;
    invalidate();
    return () => { delete state.invalidate; };
  }, [motion, active, reduced, invalidate]);
  useFrame(({ camera }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    elapsed.current += dt;
    const { yaw, pitch, inspecting, scroll } = motion.current;
    const damp = (from, to) => reduced ? to : MathUtils.damp(from, to, 12, dt);
    const { rotation, position } = model.current;
    // Turn around the bottle's own axis before tipping it toward the camera.
    // The shortest angular distance avoids unwinding after several turns.
    const delta = yaw - rotation.y;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    rotation.set(
      damp(rotation.x, pitch + 0.025 * Math.cos(pitch)),
      reduced ? yaw : rotation.y + damp(0, turn),
      REST_TILT,
      'ZXY',
    );
    if (import.meta.env.DEV && window.__fuelMetrics) {
      window.__fuelMetrics.view = {
        yaw: Math.atan2(Math.sin(rotation.y), Math.cos(rotation.y)),
        pitch: rotation.x,
      };
    }
    const float = reduced || inspecting ? 0 : Math.sin(elapsed.current * 0.8) * 0.019;
    position.y = damp(position.y, 0.015 + float);
    // Leave clearance for the carry loop as it turns toward the lens.
    const distance = CAMERA_DISTANCE + 0.55 * Math.abs(Math.sin(rotation.y));
    camera.position.z = damp(camera.position.z, distance - (reduced ? 0 : scroll * 0.12));
  }, -1); // Set the pose before sampling the lid projection, including on-demand frames.
  return (
    <group ref={model} rotation={[0.025, 0, REST_TILT]} position={[0, 0.015, 0]}>
      {MODEL_URL ? <FuelModel url={MODEL_URL} active={active} /> : <Shaker model={model} />}
    </group>
  );
}
