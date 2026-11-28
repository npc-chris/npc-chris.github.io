"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { MODEL_BY_ID, ModelId, MODELS } from "@/data/portfolio";
import { loadNormalizedGlb } from "@/lib/glbCache";

const ASCII_RAMP = " .:-=+*#%@";

export type StagePolarity = "ink" | "paper";

interface AsciiModelStageProps {
  modelId: ModelId;
  onModelChange?: (nextId: ModelId) => void;
  showModelSwitcher?: boolean;
  caption?: string;
  initialPolarity?: StagePolarity;
  minHeightClass?: string;
}

function formatDeg(radians: number): number {
  const deg = Math.round(((radians * 180) / Math.PI) % 360);
  return deg < 0 ? deg + 360 : deg;
}

function formatSignedDeg(radians: number): string {
  const deg = Math.round((radians * 180) / Math.PI);
  return deg >= 0 ? `+${deg}°` : `${deg}°`;
}

export function AsciiModelStage({
  modelId,
  onModelChange,
  showModelSwitcher = false,
  caption,
  initialPolarity = "ink",
  minHeightClass = "h-[320px] sm:h-[400px]",
}: AsciiModelStageProps) {
  const model = MODEL_BY_ID[modelId];
  const [polarity, setPolarity] = useState<StagePolarity>(initialPolarity);
  const [isVisible, setIsVisible] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [angleReadout, setAngleReadout] = useState({
    azim: formatDeg(model.azim),
    elev: formatSignedDeg(model.elev),
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const polarityRef = useRef<StagePolarity>(polarity);
  polarityRef.current = polarity;

  const reducedMotionRef = useRef<boolean>(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const stateRef = useRef({
    azim: model.azim,
    elev: model.elev,
    velAzim: 0,
    velElev: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    zoom: model.zoom,
    hasModel: false,
  });

  useEffect(() => {
    stateRef.current.azim = model.azim;
    stateRef.current.elev = model.elev;
    stateRef.current.zoom = model.zoom;
    stateRef.current.velAzim = 0;
    stateRef.current.velElev = 0;
    setAngleReadout({
      azim: formatDeg(model.azim),
      elev: formatSignedDeg(model.elev),
    });
  }, [model.id, model.azim, model.elev, model.zoom]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "150px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const container = viewportRef.current;
    const outCanvas = canvasRef.current;
    if (!container || !outCanvas) return;

    let cancelled = false;
    let rafId = 0;
    let cols = 96;
    let rows = 48;
    let pixelBuffer = new Uint8Array(cols * rows * 4);

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const gl = renderer.getContext();
    const scene = new THREE.Scene();

    const fovDeg =
      (2 * Math.atan(1 / (1.75 * model.zoom)) * 180) / Math.PI;
    const camera = new THREE.PerspectiveCamera(fovDeg, 2, 0.1, 20);

    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    const fillLight = new THREE.DirectionalLight(0xdcdcdc, 0.85);
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.7);
    scene.add(ambient, keyLight, fillLight, rimLight);

    let activeGroup: THREE.Group | null = null;
    stateRef.current.hasModel = false;

    const updateSizes = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(160, Math.floor(rect.height));

      cols = Math.max(64, Math.min(128, Math.floor(w / 6.1)));
      rows = Math.max(32, Math.min(68, Math.floor(h / 10.2)));
      pixelBuffer = new Uint8Array(cols * rows * 4);

      if (renderer) {
        renderer.setPixelRatio(1);
        renderer.setSize(cols, rows, false);
        renderer.setClearColor(0x000000, 0);
      }

      camera.aspect = w / h;
      camera.fov = (2 * Math.atan(1 / (1.75 * stateRef.current.zoom)) * 180) / Math.PI;
      camera.updateProjectionMatrix();

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      outCanvas.width = Math.floor(w * dpr);
      outCanvas.height = Math.floor(h * dpr);
    };

    updateSizes();
    const resizeObs = new ResizeObserver(() => updateSizes());
    resizeObs.observe(container);

    loadNormalizedGlb(model.glbUrl)
      .then((cached) => {
        if (cancelled) return;
        const clone = cached.clone(true);
        activeGroup = clone;
        scene.add(clone);
        stateRef.current.hasModel = true;
      })
      .catch(() => {
        if (!cancelled) setWebglFailed(true);
      });

    let lastTime = performance.now();
    let frameDrawn = false;

    const renderLoop = (now: number) => {
      if (cancelled || !renderer) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const s = stateRef.current;
      if (!s.dragging) {
        if (Math.abs(s.velAzim) > 0.002 || Math.abs(s.velElev) > 0.002) {
          s.azim += s.velAzim;
          s.elev = Math.max(-1.2, Math.min(1.2, s.elev + s.velElev));
          s.velAzim *= 0.92;
          s.velElev *= 0.92;
        } else if (!reducedMotionRef.current) {
          s.azim += dt * 0.24;
        }
      }

      if (s.hasModel) {
        const camDist = 2.65;
        const cosE = Math.cos(s.elev);
        camera.position.set(
          camDist * cosE * Math.cos(s.azim),
          camDist * Math.sin(s.elev),
          camDist * cosE * Math.sin(s.azim)
        );
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();

        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        const right = new THREE.Vector3()
          .crossVectors(forward, new THREE.Vector3(0, 1, 0))
          .normalize();
        const up = new THREE.Vector3().crossVectors(right, forward).normalize();

        keyLight.position
          .copy(right)
          .multiplyScalar(0.55)
          .addScaledVector(up, 0.7)
          .addScaledVector(forward, -0.45);
        fillLight.position
          .copy(right)
          .multiplyScalar(-0.65)
          .addScaledVector(up, 0.2)
          .addScaledVector(forward, 0.35);
        rimLight.position
          .copy(up)
          .multiplyScalar(0.9)
          .addScaledVector(forward, 0.6);

        renderer.render(scene, camera);
        gl.readPixels(
          0,
          0,
          cols,
          rows,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          pixelBuffer
        );

        const ctx = outCanvas.getContext("2d");
        if (ctx) {
          const isInk = polarityRef.current === "ink";
          const w = outCanvas.width;
          const h = outCanvas.height;
          ctx.fillStyle = isInk ? "#141413" : "#F4F2EC";
          ctx.fillRect(0, 0, w, h);

          const cellW = w / cols;
          const cellH = h / rows;
          const fontSize = Math.max(8, Math.floor(cellH * 0.94));
          ctx.font = `500 ${fontSize}px "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace`;
          ctx.textBaseline = "middle";
          ctx.textAlign = "center";
          ctx.fillStyle = isInk ? "#F4F2EC" : "#141413";

          const rampLen = ASCII_RAMP.length - 1;
          for (let r = 0; r < rows; r++) {
            const glRow = rows - 1 - r;
            const cy = (r + 0.5) * cellH;
            for (let c = 0; c < cols; c++) {
              const idx = (glRow * cols + c) * 4;
              const alpha = pixelBuffer[idx + 3];
              if (alpha < 24) continue;
              const lum =
                (0.299 * pixelBuffer[idx] +
                  0.587 * pixelBuffer[idx + 1] +
                  0.114 * pixelBuffer[idx + 2]) /
                255;
              const boosted = Math.min(1, Math.pow(lum, 0.82) * 1.08);
              const charIdx = Math.max(
                1,
                Math.min(rampLen, Math.round(boosted * rampLen))
              );
              ctx.fillText(ASCII_RAMP[charIdx], (c + 0.5) * cellW, cy);
            }
          }

          if (!frameDrawn) {
            frameDrawn = true;
            setWebglReady(true);
            setWebglFailed(false);
          }
        }
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      if (activeGroup) {
        scene.remove(activeGroup);
      }
      renderer?.dispose();
    };
  }, [isVisible, model.glbUrl, model.zoom]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stateRef.current.dragging = true;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    stateRef.current.velAzim = 0;
    stateRef.current.velElev = 0;
    setIsDragging(true);
    setAngleReadout({
      azim: formatDeg(stateRef.current.azim),
      elev: formatSignedDeg(stateRef.current.elev),
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.dragging) return;
    const dx = e.clientX - stateRef.current.lastX;
    const dy = e.clientY - stateRef.current.lastY;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;

    const dAzim = -dx * 0.011;
    const dElev = dy * 0.008;
    stateRef.current.azim += dAzim;
    stateRef.current.elev = Math.max(
      -1.2,
      Math.min(1.2, stateRef.current.elev + dElev)
    );
    stateRef.current.velAzim = dAzim * 0.7;
    stateRef.current.velElev = dElev * 0.7;

    setAngleReadout({
      azim: formatDeg(stateRef.current.azim),
      elev: formatSignedDeg(stateRef.current.elev),
    });
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    stateRef.current.dragging = false;
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 0.14;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stateRef.current.azim -= step;
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stateRef.current.azim += step;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      stateRef.current.elev = Math.min(1.2, stateRef.current.elev + step);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      stateRef.current.elev = Math.max(-1.2, stateRef.current.elev - step);
    } else if (e.key === "Home") {
      e.preventDefault();
      stateRef.current.azim = model.azim;
      stateRef.current.elev = model.elev;
    } else {
      return;
    }
    setAngleReadout({
      azim: formatDeg(stateRef.current.azim),
      elev: formatSignedDeg(stateRef.current.elev),
    });
  };

  const isInk = polarity === "ink";
  const stageBg = isInk ? "bg-[#141413]" : "bg-[#F4F2EC]";
  const headerBorder = isInk ? "border-[#2B2B28]" : "border-[#CFCBC2]";
  const mutedText = isInk ? "text-[#A3A096]" : "text-[#67645C]";
  const accentText = isInk ? "text-[#FF7B57]" : "text-[#B02F0F]";

  const fallbackImg = webglFailed
    ? isInk
      ? reducedMotion
        ? model.fallbackDarkPng
        : model.fallbackDarkGif
      : reducedMotion
      ? model.fallbackLightPng
      : model.fallbackLightGif
    : isInk
    ? model.fallbackDarkPng
    : model.fallbackLightPng;

  return (
    <div
      ref={stageRef}
      className={`relative flex flex-col border border-[#141413] ${stageBg} ${
        isDragging ? "outline-2 outline-[#D9431F] -outline-offset-2" : ""
      }`}
    >
      {/* Top stage header bar */}
      <div
        className={`flex min-h-[38px] items-center justify-between gap-2 border-b px-3 py-2 font-mono text-[10px] tracking-[0.04em] sm:px-4 sm:text-[11px] ${headerBorder}`}
      >
        <span className={`min-w-0 truncate ${mutedText}`}>
          <span className="sm:hidden">{model.stageLabelMobile}</span>
          <span className="hidden sm:inline">{model.stageLabelDesktop}</span>
        </span>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <span className={`${accentText} tabular-nums`}>
            {isDragging ? (
              `ROTATING (${angleReadout.azim}°, ${angleReadout.elev}) ↻`
            ) : (
              <>
                <span className="sm:hidden">DRAG ↻</span>
                <span className="hidden sm:inline">DRAG TO ROTATE ↻</span>
              </>
            )}
          </span>

          <button
            type="button"
            aria-pressed={polarity === "paper"}
            aria-label="Toggle ASCII stage polarity between ink and paper"
            onClick={() =>
              setPolarity((prev) => (prev === "ink" ? "paper" : "ink"))
            }
            className={`min-h-[28px] cursor-pointer px-1.5 py-0.5 font-mono text-[10px] transition-colors sm:text-[11px] ${
              isInk
                ? "text-[#F4F2EC] hover:text-[#FF7B57]"
                : "text-[#141413] hover:text-[#B02F0F]"
            }`}
          >
            [ INK / PAPER ]
          </button>
        </div>
      </div>

      {/* Interactive ASCII viewport */}
      <div
        ref={viewportRef}
        role="application"
        tabIndex={0}
        aria-label={`Interactive 3D ASCII CAD viewer for ${model.shortLabel}. Drag with pointer or use arrow keys to rotate, double click to reset.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={() => {
          stateRef.current.azim = model.azim;
          stateRef.current.elev = model.elev;
          stateRef.current.velAzim = 0;
          stateRef.current.velElev = 0;
        }}
        onKeyDown={handleKeyDown}
        className={`relative w-full touch-pan-y select-none overflow-hidden ${minHeightClass} ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Static/GIF fallback displayed cleanly until live WebGL frame renders */}
        <img
          src={fallbackImg}
          alt={`${model.stageLabelDesktop} ASCII preview`}
          draggable={false}
          className={`pixel-plate pointer-events-none absolute inset-0 h-full w-full object-contain p-4 transition-opacity duration-150 ${
            webglReady && !webglFailed ? "opacity-0" : "opacity-100"
          }`}
        />

        {!webglFailed && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        )}
      </div>

      {/* Optional Hero Model Switcher Strip OR Footer Caption */}
      {showModelSwitcher ? (
        <div
          className={`border-t px-3 py-2 sm:px-4 ${headerBorder}`}
          role="tablist"
          aria-label="Select interactive 3D mechanical CAD model"
        >
          <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-5">
            {MODELS.map((item) => {
              const active = item.id === modelId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onModelChange?.(item.id)}
                  className={`relative cursor-pointer py-1.5 font-mono text-[10px] whitespace-nowrap transition-colors sm:text-[11px] ${
                    active
                      ? isInk
                        ? "font-medium text-[#F4F2EC]"
                        : "font-medium text-[#141413]"
                      : isInk
                      ? "text-[#A3A096] hover:text-[#F4F2EC]"
                      : "text-[#67645C] hover:text-[#141413]"
                  }`}
                >
                  <span className="sm:hidden">{item.mobileTabLabel}</span>
                  <span className="hidden sm:inline">
                    {item.indexLabel} {item.shortLabel}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#D9431F]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          className={`border-t px-3 py-2 font-mono text-[11px] sm:px-4 ${headerBorder} ${mutedText}`}
        >
          {caption ?? model.caption}
        </div>
      )}
    </div>
  );
}
