import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { LuRotateCcw, LuRotateCw, LuPause, LuPlay, LuRefreshCcw } from 'react-icons/lu';
import openingFrame from '../../images/shaker-first-frame.webp';

const FuelScene = lazy(() => import('./FuelScene'));

export function canRenderScene() {
  if (!window.IntersectionObserver) return false;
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
    yaw: 0,
    pitch: 0,
    inspecting: false,
    drag: null,
    scroll: 0,
  });
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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
      setReduced(media.matches);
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
      if (visible) setRequested(true);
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
  const live = enabled && !failed;
  const orient = useCallback((yaw, pitch, inspecting = true) => {
    const state = motion.current;
    state.yaw = yaw;
    state.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch));
    state.inspecting = inspecting;
    state.invalidate?.();
  }, []);
  const center = useCallback(() => {
    motion.current.drag = null;
    orient(0, 0, false);
  }, [orient]);
  useEffect(() => {
    if (paused) return;
    window.addEventListener('blur', center);
    return () => window.removeEventListener('blur', center);
  }, [center, paused]);

  const move = (event) => {
    if (paused || !event.isPrimary) return;
    const { drag } = motion.current;
    if (!drag && event.pointerType === 'touch') return;
    const box = event.currentTarget.getBoundingClientRect();
    if (drag) {
      const yaw = drag.yaw + ((event.clientX - drag.x) / box.width) * Math.PI * 2;
      const pitch = drag.pitch - ((event.clientY - drag.y) / box.height) * Math.PI;
      orient(yaw, pitch);
      return;
    }
    // The center is the label. Reach the back before the cursor leaves the bottle.
    const x = ((event.clientX - box.left) / box.width - 0.5) / 0.32;
    const y = (0.5 - (event.clientY - box.top) / box.height) / 0.44;
    orient(Math.max(-1, Math.min(1, x)) * Math.PI, y * Math.abs(y) * Math.PI / 2);
  };
  const release = () => {
    motion.current.drag = null;
  };
  const reset = () => {
    center();
    setPaused(false);
  };
  const pauseButton = (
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
  );
  return (
    <div
      ref={container}
      className="fuel-stage"
      data-scene-state={live ? (ready ? 'ready' : 'loading') : 'poster'}
    >
      {(!live || !ready) && (
        <div className="fuel-poster" aria-hidden="true">
          <img src={openingFrame} width="900" height="1125" alt="" draggable={false} />
        </div>
      )}
      {live && requested && (
        <SceneBoundary onFailure={onFailure}>
          <Suspense fallback={null}>
            <FuelScene
              active={active && !paused}
              reduced={reduced}
              motion={motion}
              onReady={onReady}
              onFailure={onFailure}
            />
          </Suspense>
        </SceneBoundary>
      )}
      <div
        className="fuel-orbit"
        aria-hidden="true"
        onPointerMove={move}
        onPointerDown={(event) => {
          if (paused || !event.isPrimary || event.button !== 0) return;
          const { yaw, pitch } = motion.current;
          motion.current.drag = { x: event.clientX, y: event.clientY, yaw, pitch };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onLostPointerCapture={release}
        onPointerUp={release}
        onPointerCancel={center}
        onPointerLeave={(event) => {
          if (!paused && event.pointerType !== 'touch' && !motion.current.drag) center();
        }}
      />
      {live && ready && (
        <div className="fuel-scene-controls" role="group" aria-label="Shaker view controls">
          <button
            type="button"
            disabled={paused}
            aria-label="Rotate shaker left"
            onClick={() => {
              orient(motion.current.yaw - Math.PI / 2, motion.current.pitch);
            }}
          >
            <LuRotateCcw />
          </button>
          <button
            type="button"
            disabled={paused}
            aria-label="Rotate shaker right"
            onClick={() => {
              orient(motion.current.yaw + Math.PI / 2, motion.current.pitch);
            }}
          >
            <LuRotateCw />
          </button>
          {pauseButton}
          <button type="button" aria-label="Reset shaker view" onClick={reset}>
            <LuRefreshCcw />
          </button>
        </div>
      )}
      {live && ready && (
        <span className="fuel-drag-hint" aria-hidden="true">
          HOVER OR DRAG TO ROTATE
        </span>
      )}
      <div className="fuel-stage__caption">
        <span className="fuel-status-dot" />
        SMALL HABITS. STRONGER EVERY DAY.
      </div>
    </div>
  );
}
