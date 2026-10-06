import React, { useEffect } from 'react';
import { useGLTF } from '@react-three/drei/core/Gltf';
import { useAnimations } from '@react-three/drei/core/useAnimations';

// Optional GLB support is only downloaded when MODEL_URL is configured.
export default function FuelModel({ url, active }) {
  const { scene, animations } = useGLTF(url);
  const { actions } = useAnimations(animations, scene);
  useEffect(() => {
    const clips = Object.values(actions).filter(Boolean);
    clips.forEach(action => { action.play(); action.paused = !active; });
    return () => clips.forEach(action => action.stop());
  }, [actions, active]);
  return <primitive object={scene} />;
}
