import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { LuRotateCcw, LuRotateCw, LuPause, LuPlay, LuRefreshCcw } from 'react-icons/lu';
import smallPoster from '../../images/gymfuel-shaker-small.webp';
import shakerPoster from '../../images/gymfuel-shaker.webp';

const FuelScene = lazy(() => import('./FuelScene'));

export function canRenderScene() {
  if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return false;
  if (
    navigator.connection?.saveData ||
    navigator.deviceMemory <= 2 ||
    navigator.hardwareConcurrency <= 2
  )
    return false;
  try {
    const context = document
      .createElement('canvas')
      .getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function FuelHero() {
  const container = useRef(null);
  const motion = useRef({
    x: 0,
    y: 0,
    spin: 0,
    velocity: 0,
    drag: false,
    lastX: 0,
    scroll: 0,
    shine: 0,
  });
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [requested, setRequested] = useState(false);
  const [paused, setPaused] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setFailed(true), []);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    const update = () => {
      const available = canRenderScene();
      setEnabled(available);
      if (!available) setReady(false);
    };
    update();
    media.addEventListener('change', update);
    connection?.addEventListener('change', update);
    let visible = false;
    const sync = () => setActive(visible && !document.hidden);
    if (!window.IntersectionObserver)
      return () => {
        media.removeEventListener('change', update);
        connection?.removeEventListener('change', update);
      };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(container.current);
    document.addEventListener('visibilitychange', sync);
    const scroll = () => {
      if (!container.current) return;
      const rect = container.current.getBoundingClientRect();
      motion.current.scroll = Math.max(
        -1,
        Math.min(1, (window.innerHeight / 2 - rect.top - rect.height / 2) / window.innerHeight),
      );
    };
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      media.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
      window.removeEventListener('scroll', scroll);
    };
  }, []);
  useEffect(() => {
    if (!enabled || !active || requested) return;
    if ('requestIdleCallback' in window) {
      const handle = window.requestIdleCallback(() => setRequested(true), { timeout: 1200 });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(() => setRequested(true), 250);
    return () => window.clearTimeout(handle);
  }, [enabled, active, requested]);
  const live = enabled && !failed;
  const move = (event) => {
    if (!ready || !live || paused || event.target.closest('button')) return;
    const rect = container.current.getBoundingClientRect();
    const state = motion.current;
    state.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    state.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    state.shine = 1;
    if (state.drag) {
      state.velocity = Math.max(-0.07, Math.min(0.07, (event.clientX - state.lastX) * 0.007));
      state.spin += state.velocity;
      state.lastX = event.clientX;
    }
  };
  const release = () => {
    motion.current.drag = false;
  };
  const reset = () => {
    Object.assign(motion.current, { x: 0, y: 0, spin: 0, velocity: 0, drag: false, shine: 0 });
    setPaused(false);
  };
  return (
    <div
      ref={container}
      className="fuel-stage"
      data-scene-state={live ? (ready ? 'ready' : 'loading') : 'poster'}
      onPointerMove={move}
      onPointerDown={(event) => {
        if (!live || paused || event.target.closest('button')) return;
        motion.current.drag = true;
        motion.current.lastX = event.clientX;
        motion.current.velocity = 0;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onLostPointerCapture={release}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={() => {
        motion.current.x = 0;
        motion.current.y = 0;
        motion.current.shine = 0;
        release();
      }}
    >
      <div className={`fuel-poster ${live && ready ? 'fuel-poster--hidden' : ''}`} aria-hidden="true">
        <img
          src={shakerPoster}
          srcSet={`${smallPoster} 288w, ${shakerPoster} 512w`}
          sizes="(max-width: 500px) 150px, (max-width: 760px) 202px, 512px"
          width="512"
          height="768"
          alt=""
          draggable={false}
        />
      </div>
      {live && requested && (
        <SceneBoundary onFailure={onFailure}>
          <Suspense fallback={null}>
            <FuelScene
              active={active && !paused}
              motion={motion}
              onReady={onReady}
              onFailure={onFailure}
            />
          </Suspense>
        </SceneBoundary>
      )}
      {live && ready && (
        <div className="fuel-scene-controls" role="group" aria-label="Shaker view controls">
          <button
            type="button"
            disabled={paused}
            aria-label="Rotate shaker left"
            onClick={() => {
              motion.current.spin -= 0.5;
            }}
          >
            <LuRotateCcw />
          </button>
          <button
            type="button"
            disabled={paused}
            aria-label="Rotate shaker right"
            onClick={() => {
              motion.current.spin += 0.5;
            }}
          >
            <LuRotateCw />
          </button>
          <button
            type="button"
            aria-label={paused ? 'Resume shaker animation' : 'Pause shaker animation'}
            aria-pressed={paused}
            onClick={() => {
              release();
              setPaused((value) => !value);
            }}
          >
            {paused ? <LuPlay /> : <LuPause />}
          </button>
          <button type="button" aria-label="Reset shaker view" onClick={reset}>
            <LuRefreshCcw />
          </button>
        </div>
      )}
      {live && ready && (
        <span className="fuel-drag-hint" aria-hidden="true">
          DRAG TO EXPLORE
        </span>
      )}
      <div className="fuel-stage__caption">
        <span className="fuel-status-dot" />
        SMALL HABITS. STRONGER EVERY DAY.
      </div>
    </div>
  );
}
