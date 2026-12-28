"use client";

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Eraser,
  Hand,
  Highlighter,
  Maximize2,
  Minimize2,
  PanelTopClose,
  PanelTopOpen,
  PenTool,
  Redo2,
  RotateCcw,
  Save,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Stroke, StrokePoint, StrokeTool } from "../_lib/noteContentFormat";

interface FreehandCanvasProps {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  title?: string;
  onSave?: () => void | Promise<void>;
  saving?: boolean;
}

type ActiveTool = StrokeTool;

const COLOR_SWATCHES = [
  { id: "ink", label: "Tinta", previewClass: "bg-stone-900 dark:bg-stone-100" },
  { id: "#2563eb", label: "Azul", previewClass: "bg-blue-600" },
  { id: "#e11d48", label: "Vermelho", previewClass: "bg-rose-600" },
  { id: "#059669", label: "Verde", previewClass: "bg-emerald-600" },
  { id: "#d97706", label: "Âmbar", previewClass: "bg-amber-500" },
];

const STROKE_SIZES = [
  { value: 2, label: "Fina" },
  { value: 4, label: "Média" },
  { value: 7, label: "Grossa" },
];

// Coordenadas normalizadas em uma folha base de 1000 x 620
const LOGICAL_WIDTH = 1000;
const LOGICAL_HEIGHT = 620;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;
const CONTENT_MARGIN = 80;
const MAX_CANVAS_DIM = 4096;
const MAX_CANVAS_PIXELS = 12_000_000;

function getEffectiveDpr(displayWidth: number, displayHeight: number): number {
  const dpr = window.devicePixelRatio || 1;
  const maxByDim = Math.min(
    MAX_CANVAS_DIM / Math.max(1, displayWidth),
    MAX_CANVAS_DIM / Math.max(1, displayHeight)
  );
  const maxByArea = Math.sqrt(
    MAX_CANVAS_PIXELS / Math.max(1, displayWidth * displayHeight)
  );
  return Math.max(0.5, Math.min(dpr, maxByDim, maxByArea));
}

function resolveStrokeColor(color: string, isDark: boolean): string {
  if (color === "ink") {
    return isDark ? "#f5f5f4" : "#1c1917";
  }
  return color;
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  scaleX: number,
  scaleY: number,
  isDark: boolean
) {
  const { points, tool, color, size } = stroke;
  if (points.length === 0) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (tool === "eraser") {
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "rgba(0,0,0,1)";
    ctx.fillStyle = "rgba(0,0,0,1)";
  } else {
    ctx.strokeStyle = resolveStrokeColor(color, isDark);
    ctx.fillStyle = resolveStrokeColor(color, isDark);
    if (tool === "highlighter") {
      ctx.globalAlpha = 0.32;
    }
  }

  const baseWidth =
    (tool === "highlighter"
      ? size * 3.8
      : tool === "eraser"
      ? size * 3.2
      : size) * scaleX;

  if (points.length === 1) {
    const pt = points[0];
    const radius =
      tool === "eraser"
        ? Math.max(2, baseWidth / 2)
        : Math.max(1, (baseWidth * (0.5 + pt.p * 0.8)) / 2);
    ctx.beginPath();
    ctx.arc(pt.x * scaleX, pt.y * scaleY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Ferramentas de espessura constante em único path (evita manchas e acelera renderização)
  if (tool === "highlighter" || tool === "eraser") {
    ctx.lineWidth = Math.max(1, baseWidth);
    ctx.beginPath();
    ctx.moveTo(points[0].x * scaleX, points[0].y * scaleY);

    if (points.length === 2) {
      ctx.lineTo(points[1].x * scaleX, points[1].y * scaleY);
    } else {
      for (let i = 1; i < points.length - 1; i++) {
        const curr = points[i];
        const next = points[i + 1];
        const midX = ((curr.x + next.x) / 2) * scaleX;
        const midY = ((curr.y + next.y) / 2) * scaleY;
        ctx.quadraticCurveTo(curr.x * scaleX, curr.y * scaleY, midX, midY);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x * scaleX, last.y * scaleY);
    }

    ctx.stroke();
    ctx.restore();
    return;
  }

  // Caneta: segmentos quadráticos contínuos (C¹) modulados por pressão
  if (points.length === 2) {
    const p0 = points[0];
    const p1 = points[1];
    const pressureFactor = 0.45 + ((p0.p + p1.p) / 2) * 0.95;
    ctx.lineWidth = Math.max(1, baseWidth * pressureFactor);
    ctx.beginPath();
    ctx.moveTo(p0.x * scaleX, p0.y * scaleY);
    ctx.lineTo(p1.x * scaleX, p1.y * scaleY);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const firstMidX = ((points[0].x + points[1].x) / 2) * scaleX;
  const firstMidY = ((points[0].y + points[1].y) / 2) * scaleY;
  ctx.lineWidth = Math.max(
    1,
    baseWidth * (0.45 + ((points[0].p + points[1].p) / 2) * 0.95)
  );
  ctx.beginPath();
  ctx.moveTo(points[0].x * scaleX, points[0].y * scaleY);
  ctx.lineTo(firstMidX, firstMidY);
  ctx.stroke();

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];
    const startX = ((prev.x + curr.x) / 2) * scaleX;
    const startY = ((prev.y + curr.y) / 2) * scaleY;
    const endX = ((curr.x + next.x) / 2) * scaleX;
    const endY = ((curr.y + next.y) / 2) * scaleY;
    const pressureFactor = 0.45 + curr.p * 0.95;

    ctx.lineWidth = Math.max(1, baseWidth * pressureFactor);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(curr.x * scaleX, curr.y * scaleY, endX, endY);
    ctx.stroke();
  }

  const prevLast = points[points.length - 2];
  const last = points[points.length - 1];
  const lastMidX = ((prevLast.x + last.x) / 2) * scaleX;
  const lastMidY = ((prevLast.y + last.y) / 2) * scaleY;
  ctx.lineWidth = Math.max(
    1,
    baseWidth * (0.45 + ((prevLast.p + last.p) / 2) * 0.95)
  );
  ctx.beginPath();
  ctx.moveTo(lastMidX, lastMidY);
  ctx.lineTo(last.x * scaleX, last.y * scaleY);
  ctx.stroke();

  ctx.restore();
}

export default function FreehandCanvas({
  strokes,
  onChange,
  title,
  onSave,
  saving = false,
}: FreehandCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const committedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const eraserCursorRef = useRef<HTMLDivElement | null>(null);

  const [activeTool, setActiveTool] = useState<ActiveTool>("pen");
  const [color, setColor] = useState<string>("ink");
  const [size, setSize] = useState<number>(4);
  const [penOnly, setPenOnly] = useState<boolean>(false);
  const [stylusDetected, setStylusDetected] = useState<boolean>(false);
  const [paperStyle, setPaperStyle] = useState<"ruled" | "dots">("ruled");
  const [zoom, setZoom] = useState<number>(1);
  const [viewportSize, setViewportSize] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [toolbarHidden, setToolbarHidden] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  const enteredNativeFullscreenRef = useRef<boolean>(false);
  const logicalSizeRef = useRef<{ width: number; height: number }>({
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
  });

  const [redoStack, setRedoStack] = useState<Stroke[][]>([]);
  const [history, setHistory] = useState<Stroke[][]>([]);

  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const activePointerTypeRef = useRef<string | null>(null);
  const strokeStartedAtRef = useRef<number>(0);
  const lastPenActivityAtRef = useRef<number>(0);
  const stylusDetectedRef = useRef<boolean>(false);
  const panStateRef = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
  } | null>(null);
  const canvasRectRef = useRef<DOMRect | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>(strokes);
  const renderedMetaRef = useRef<{
    strokes: Stroke[] | null;
    width: number;
    height: number;
    logicalWidth: number;
    logicalHeight: number;
    isDark: boolean;
  }>({
    strokes: null,
    width: 0,
    height: 0,
    logicalWidth: LOGICAL_WIDTH,
    logicalHeight: LOGICAL_HEIGHT,
    isDark: false,
  });

  const contentBounds = useMemo(() => {
    let maxX = LOGICAL_WIDTH;
    let maxY = LOGICAL_HEIGHT;
    for (const s of strokes) {
      for (const pt of s.points) {
        if (pt.x + CONTENT_MARGIN > maxX) maxX = pt.x + CONTENT_MARGIN;
        if (pt.y + CONTENT_MARGIN > maxY) maxY = pt.y + CONTENT_MARGIN;
      }
    }
    return { width: maxX, height: maxY };
  }, [strokes]);

  const vpW = viewportSize.width > 0 ? viewportSize.width : LOGICAL_WIDTH;
  const vpH = viewportSize.height > 0 ? viewportSize.height : LOGICAL_HEIGHT;
  const baseScale = vpW / LOGICAL_WIDTH;
  const scale = baseScale * zoom;
  const logicalWidth = Math.max(contentBounds.width, vpW / scale);
  const logicalHeight = Math.max(contentBounds.height, vpH / scale);
  const sheetWidthPx = Math.max(vpW, Math.round(logicalWidth * scale));
  const sheetHeightPx = Math.max(vpH, Math.round(logicalHeight * scale));

  logicalSizeRef.current = { width: logicalWidth, height: logicalHeight };

  const onChangeRef = useRef(onChange);
  const penOnlyRef = useRef(penOnly);
  const activeToolRef = useRef(activeTool);
  const sizeRef = useRef(size);

  strokesRef.current = strokes;
  onChangeRef.current = onChange;
  penOnlyRef.current = penOnly;
  activeToolRef.current = activeTool;
  sizeRef.current = size;

  const getCommittedCanvas = useCallback(() => {
    if (!committedCanvasRef.current && typeof document !== "undefined") {
      committedCanvasRef.current = document.createElement("canvas");
    }
    return committedCanvasRef.current;
  }, []);

  const compositeFrame = useCallback(
    (live?: Stroke | null) => {
      const canvas = canvasRef.current;
      const committed = committedCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (displayWidth === 0 || displayHeight === 0) return;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (committed && committed.width > 0 && committed.height > 0) {
        ctx.drawImage(committed, 0, 0);
      }

      if (live) {
        const effectiveDpr = getEffectiveDpr(displayWidth, displayHeight);
        ctx.setTransform(effectiveDpr, 0, 0, effectiveDpr, 0, 0);
        const { width: logicalW, height: logicalH } = logicalSizeRef.current;
        const scaleX = displayWidth / logicalW;
        const scaleY = displayHeight / logicalH;
        const isDark = document.documentElement.classList.contains("dark");
        drawStroke(ctx, live, scaleX, scaleY, isDark);
      }
    },
    []
  );

  const rebuildCommittedCanvas = useCallback(
    (strokesToDraw: Stroke[], force = false) => {
      const canvas = canvasRef.current;
      const committed = getCommittedCanvas();
      if (!canvas || !committed) return;

      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (displayWidth === 0 || displayHeight === 0) return;

      const effectiveDpr = getEffectiveDpr(displayWidth, displayHeight);
      const targetW = Math.round(displayWidth * effectiveDpr);
      const targetH = Math.round(displayHeight * effectiveDpr);
      const { width: logicalW, height: logicalH } = logicalSizeRef.current;
      const isDark = document.documentElement.classList.contains("dark");

      const sizeChanged =
        canvas.width !== targetW ||
        canvas.height !== targetH ||
        committed.width !== targetW ||
        committed.height !== targetH;

      const meta = renderedMetaRef.current;
      if (
        !force &&
        !sizeChanged &&
        meta.strokes === strokesToDraw &&
        meta.width === targetW &&
        meta.height === targetH &&
        meta.logicalWidth === logicalW &&
        meta.logicalHeight === logicalH &&
        meta.isDark === isDark
      ) {
        compositeFrame(currentStrokeRef.current);
        return;
      }

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      if (committed.width !== targetW || committed.height !== targetH) {
        committed.width = targetW;
        committed.height = targetH;
      }

      const cctx = committed.getContext("2d");
      if (!cctx) return;

      cctx.setTransform(effectiveDpr, 0, 0, effectiveDpr, 0, 0);
      cctx.clearRect(0, 0, displayWidth, displayHeight);

      const scaleX = displayWidth / logicalW;
      const scaleY = displayHeight / logicalH;

      for (const s of strokesToDraw) {
        drawStroke(cctx, s, scaleX, scaleY, isDark);
      }

      renderedMetaRef.current = {
        strokes: strokesToDraw,
        width: targetW,
        height: targetH,
        logicalWidth: logicalW,
        logicalHeight: logicalH,
        isDark,
      };

      compositeFrame(currentStrokeRef.current);
    },
    [compositeFrame, getCommittedCanvas]
  );

  const appendStrokeToCommittedCanvas = useCallback(
    (stroke: Stroke, nextStrokes: Stroke[]) => {
      const canvas = canvasRef.current;
      const committed = getCommittedCanvas();
      if (!canvas || !committed) return;

      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (displayWidth === 0 || displayHeight === 0) return;

      const effectiveDpr = getEffectiveDpr(displayWidth, displayHeight);
      const targetW = Math.round(displayWidth * effectiveDpr);
      const targetH = Math.round(displayHeight * effectiveDpr);
      const { width: logicalW, height: logicalH } = logicalSizeRef.current;
      if (
        canvas.width !== targetW ||
        canvas.height !== targetH ||
        committed.width !== targetW ||
        committed.height !== targetH
      ) {
        rebuildCommittedCanvas(nextStrokes, true);
        return;
      }

      const cctx = committed.getContext("2d");
      if (!cctx) return;

      const isDark = document.documentElement.classList.contains("dark");
      const scaleX = displayWidth / logicalW;
      const scaleY = displayHeight / logicalH;

      cctx.setTransform(effectiveDpr, 0, 0, effectiveDpr, 0, 0);
      drawStroke(cctx, stroke, scaleX, scaleY, isDark);

      renderedMetaRef.current = {
        strokes: nextStrokes,
        width: targetW,
        height: targetH,
        logicalWidth: logicalW,
        logicalHeight: logicalH,
        isDark,
      };

      compositeFrame(null);
    },
    [compositeFrame, getCommittedCanvas, rebuildCommittedCanvas]
  );

  const scheduleLivePaint = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      compositeFrame(currentStrokeRef.current);
    });
  }, [compositeFrame]);

  const cancelScheduledPaint = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const hideEraserCursor = useCallback(() => {
    const el = eraserCursorRef.current;
    if (el) {
      el.style.display = "none";
    }
  }, []);

  const updateEraserCursor = useCallback(
    (clientX: number, clientY: number) => {
      const el = eraserCursorRef.current;
      if (!el) return;
      if (activeToolRef.current !== "eraser") {
        el.style.display = "none";
        return;
      }
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvasRectRef.current ?? canvas.getBoundingClientRect();
      const scaleX = rect.width / logicalSizeRef.current.width;
      const diameter = Math.max(8, sizeRef.current * 3.2 * scaleX);
      const radius = diameter / 2;
      el.style.display = "block";
      el.style.width = `${diameter}px`;
      el.style.height = `${diameter}px`;
      el.style.transform = `translate3d(${clientX - rect.left - radius}px, ${
        clientY - rect.top - radius
      }px, 0)`;
    },
    []
  );

  useEffect(() => {
    if (activeTool !== "eraser") {
      hideEraserCursor();
    }
  }, [activeTool, hideEraserCursor]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measure = () => {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      setViewportSize((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h }
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);

    return () => {
      ro.disconnect();
    };
  }, [isFullscreen, toolbarHidden]);

  useEffect(() => {
    rebuildCommittedCanvas(strokes);
  }, [
    strokes,
    zoom,
    isFullscreen,
    logicalWidth,
    logicalHeight,
    rebuildCommittedCanvas,
  ]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      rebuildCommittedCanvas(strokesRef.current, true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isFullscreen, toolbarHidden, rebuildCommittedCanvas]);

  // Bloqueio nativo non-passive para evitar scroll/seleção/callout durante escrita com caneta/toque
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const preventTouch = (ev: TouchEvent) => {
      if (ev.cancelable) {
        ev.preventDefault();
      }
    };

    canvas.addEventListener("touchstart", preventTouch, { passive: false });
    canvas.addEventListener("touchmove", preventTouch, { passive: false });

    return () => {
      canvas.removeEventListener("touchstart", preventTouch);
      canvas.removeEventListener("touchmove", preventTouch);
    };
  }, [isFullscreen]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const ro = new ResizeObserver(() => {
      if (isDrawingRef.current && canvasRef.current) {
        canvasRectRef.current = canvasRef.current.getBoundingClientRect();
      }
      rebuildCommittedCanvas(strokesRef.current, true);
    });
    ro.observe(sheet);

    const mo = new MutationObserver(() => {
      rebuildCommittedCanvas(strokesRef.current, true);
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [isFullscreen, rebuildCommittedCanvas]);

  const markPenActivity = useCallback(() => {
    lastPenActivityAtRef.current = performance.now();
    if (!stylusDetectedRef.current) {
      stylusDetectedRef.current = true;
      setStylusDetected(true);
    }
  }, []);

  const commitStroke = useCallback(
    (finished: Stroke) => {
      const previousStrokes = strokesRef.current;
      const nextStrokes = [...previousStrokes, finished];
      strokesRef.current = nextStrokes;
      appendStrokeToCommittedCanvas(finished, nextStrokes);
      setHistory((prev) => [...prev.slice(-29), previousStrokes]);
      setRedoStack([]);
      onChangeRef.current(nextStrokes);
    },
    [appendStrokeToCommittedCanvas]
  );

  const finalizeStrokeByPointerId = useCallback(
    (pointerId: number) => {
      if (
        !isDrawingRef.current ||
        activePointerIdRef.current !== pointerId
      ) {
        return;
      }

      cancelScheduledPaint();
      isDrawingRef.current = false;
      activePointerIdRef.current = null;
      activePointerTypeRef.current = null;
      canvasRectRef.current = null;

      const canvas = canvasRef.current;
      if (canvas) {
        try {
          if (canvas.hasPointerCapture(pointerId)) {
            canvas.releasePointerCapture(pointerId);
          }
        } catch {
          // Ignora erro caso captura já tenha sido liberada pelo navegador
        }
      }

      const finished = currentStrokeRef.current;
      currentStrokeRef.current = null;

      if (finished && finished.points.length > 0) {
        commitStroke(finished);
      } else {
        compositeFrame(null);
      }
    },
    [cancelScheduledPaint, commitStroke, compositeFrame]
  );

  const endPanByPointerId = useCallback((pointerId: number) => {
    if (panStateRef.current?.pointerId !== pointerId) return;
    panStateRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        if (canvas.hasPointerCapture(pointerId)) {
          canvas.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignora erro caso captura já tenha sido liberada pelo navegador
      }
    }
  }, []);

  const resetActiveInteractions = useCallback(() => {
    cancelScheduledPaint();
    if (panStateRef.current) {
      endPanByPointerId(panStateRef.current.pointerId);
      panStateRef.current = null;
    }
    if (isDrawingRef.current && activePointerIdRef.current !== null) {
      finalizeStrokeByPointerId(activePointerIdRef.current);
    }
    canvasRectRef.current = null;
    hideEraserCursor();
  }, [
    cancelScheduledPaint,
    endPanByPointerId,
    finalizeStrokeByPointerId,
    hideEraserCursor,
  ]);

  const enterFullscreen = useCallback(() => {
    resetActiveInteractions();
    setIsFullscreen(true);
    setToolbarHidden(false);

    if (
      typeof document !== "undefined" &&
      document.documentElement.requestFullscreen &&
      !document.fullscreenElement
    ) {
      document.documentElement
        .requestFullscreen()
        .then(() => {
          enteredNativeFullscreenRef.current = true;
        })
        .catch(() => {
          enteredNativeFullscreenRef.current = false;
        });
    }
  }, [resetActiveInteractions]);

  const exitFullscreen = useCallback(() => {
    resetActiveInteractions();
    setIsFullscreen(false);
    setToolbarHidden(false);

    if (
      typeof document !== "undefined" &&
      document.fullscreenElement &&
      enteredNativeFullscreenRef.current
    ) {
      enteredNativeFullscreenRef.current = false;
      document.exitFullscreen().catch(() => {
        // Ignora erro ao sair do fullscreen nativo
      });
    }
  }, [resetActiveInteractions]);

  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        exitFullscreen();
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && enteredNativeFullscreenRef.current) {
        enteredNativeFullscreenRef.current = false;
        resetActiveInteractions();
        setIsFullscreen(false);
        setToolbarHidden(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [isFullscreen, exitFullscreen, resetActiveInteractions]);

  useEffect(() => {
    return () => {
      if (
        typeof document !== "undefined" &&
        enteredNativeFullscreenRef.current &&
        document.fullscreenElement
      ) {
        enteredNativeFullscreenRef.current = false;
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  // Garante finalização confiável mesmo se o ponteiro sair do canvas ou a captura falhar
  useEffect(() => {
    const handleWindowPointerUp = (ev: PointerEvent) => {
      if (ev.pointerType === "pen") {
        markPenActivity();
      }
      endPanByPointerId(ev.pointerId);
      finalizeStrokeByPointerId(ev.pointerId);
    };

    window.addEventListener("pointerup", handleWindowPointerUp);
    window.addEventListener("pointercancel", handleWindowPointerUp);

    return () => {
      window.removeEventListener("pointerup", handleWindowPointerUp);
      window.removeEventListener("pointercancel", handleWindowPointerUp);
      cancelScheduledPaint();
    };
  }, [
    cancelScheduledPaint,
    endPanByPointerId,
    finalizeStrokeByPointerId,
    markPenActivity,
  ]);

  const handleViewportScroll = () => {
    if (isDrawingRef.current && canvasRef.current) {
      canvasRectRef.current = canvasRef.current.getBoundingClientRect();
    }
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(MIN_ZOOM, Math.round((z - ZOOM_STEP) * 100) / 100));
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(MAX_ZOOM, Math.round((z + ZOOM_STEP) * 100) / 100));
  };

  const handleZoomReset = () => setZoom(1);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  const getLogicalPointFromEvent = (
    ev: { clientX: number; clientY: number; pointerType: string; pressure: number },
    rect: DOMRect
  ): StrokePoint => {
    const { width: logicalW, height: logicalH } = logicalSizeRef.current;
    const x = ((ev.clientX - rect.left) / rect.width) * logicalW;
    const y = ((ev.clientY - rect.top) / rect.height) * logicalH;
    const p =
      ev.pointerType === "pen" && ev.pressure > 0 ? Math.min(1, ev.pressure) : 0.5;
    return {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      p: Math.round(p * 100) / 100,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }

    if (e.pointerType === "touch") {
      // No modo "Só Caneta", um dedo faz pan programático sem acionar scroll nativo do navegador
      if (penOnlyRef.current) {
        if (!isDrawingRef.current) {
          e.preventDefault();
          panStateRef.current = {
            pointerId: e.pointerId,
            lastX: e.clientX,
            lastY: e.clientY,
          };
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignora falha de pointer capture
          }
        }
        return;
      }

      // Rejeição de palma / toque acidental durante escrita
      if (isDrawingRef.current) {
        return;
      }
      if (e.width > 24 || e.height > 24) {
        return;
      }
      if (performance.now() - lastPenActivityAtRef.current < 500) {
        return;
      }
    }

    if (e.pointerType === "pen") {
      markPenActivity();

      // Cancela qualquer pan em andamento ao encostar a caneta
      if (panStateRef.current) {
        endPanByPointerId(panStateRef.current.pointerId);
      }

      if (isDrawingRef.current) {
        if (activePointerTypeRef.current === "pen") {
          return;
        }
        // Prioridade da caneta sobre toque em andamento
        if (activePointerTypeRef.current === "touch") {
          cancelScheduledPaint();
          const prevPointerId = activePointerIdRef.current;
          const prevStroke = currentStrokeRef.current;
          const elapsed = performance.now() - strokeStartedAtRef.current;

          isDrawingRef.current = false;
          activePointerIdRef.current = null;
          activePointerTypeRef.current = null;
          currentStrokeRef.current = null;

          if (prevPointerId !== null) {
            try {
              if (e.currentTarget.hasPointerCapture(prevPointerId)) {
                e.currentTarget.releasePointerCapture(prevPointerId);
              }
            } catch {
              // Ignora erro
            }
          }

          if (prevStroke && prevStroke.points.length > 0) {
            const isAccidentalPalm =
              prevStroke.points.length < 6 && elapsed < 300;
            if (!isAccidentalPalm) {
              commitStroke(prevStroke);
            } else {
              compositeFrame(null);
            }
          }
        }
      }
    }

    if (isDrawingRef.current) {
      return;
    }

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignora falha de pointer capture (listener em window finaliza o traço)
    }

    const rect = e.currentTarget.getBoundingClientRect();
    canvasRectRef.current = rect;
    activePointerIdRef.current = e.pointerId;
    activePointerTypeRef.current = e.pointerType;
    strokeStartedAtRef.current = performance.now();
    isDrawingRef.current = true;

    updateEraserCursor(e.clientX, e.clientY);

    const pt = getLogicalPointFromEvent(e.nativeEvent, rect);

    const newStroke: Stroke = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tool: activeTool,
      color: activeTool === "eraser" ? "eraser" : color,
      size,
      points: [pt],
    };

    currentStrokeRef.current = newStroke;
    compositeFrame(newStroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "pen") {
      markPenActivity();
    }

    updateEraserCursor(e.clientX, e.clientY);

    // Pan programático com 1 dedo no modo "Só Caneta"
    const pan = panStateRef.current;
    if (pan && pan.pointerId === e.pointerId) {
      e.preventDefault();
      const dx = e.clientX - pan.lastX;
      const dy = e.clientY - pan.lastY;
      pan.lastX = e.clientX;
      pan.lastY = e.clientY;

      const viewport = viewportRef.current;
      if (viewport) {
        viewport.scrollLeft -= dx;
        const canScrollVertically =
          viewport.scrollHeight > viewport.clientHeight + 1;
        const atTop = viewport.scrollTop <= 0 && dy > 0;
        const atBottom =
          viewport.scrollTop + viewport.clientHeight >=
            viewport.scrollHeight - 1 && dy < 0;

        if (!canScrollVertically || atTop || atBottom) {
          const main = viewport.closest("main");
          if (main) {
            main.scrollTop -= dy;
          }
        } else {
          viewport.scrollTop -= dy;
        }
      }
      return;
    }

    if (!isDrawingRef.current || activePointerIdRef.current !== e.pointerId) {
      return;
    }

    // Somente para mouse: evita traço preso se soltou botão fora da janela
    if (e.pointerType === "mouse" && e.buttons === 0) {
      finalizeStrokeByPointerId(e.pointerId);
      return;
    }

    e.preventDefault();

    const stroke = currentStrokeRef.current;
    const canvas = canvasRef.current;
    if (!stroke || !canvas) return;

    const rect = canvasRectRef.current ?? canvas.getBoundingClientRect();
    const native = e.nativeEvent;
    const coalesced =
      typeof native.getCoalescedEvents === "function"
        ? native.getCoalescedEvents()
        : [];
    const events = coalesced.length > 0 ? coalesced : [native];

    let appended = false;
    for (const ev of events) {
      const pt = getLogicalPointFromEvent(ev, rect);
      const last = stroke.points[stroke.points.length - 1];
      const distSq = (pt.x - last.x) ** 2 + (pt.y - last.y) ** 2;
      if (distSq < 0.5) continue;
      stroke.points.push(pt);
      appended = true;
    }

    if (appended) {
      scheduleLivePaint();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "pen") {
      markPenActivity();
    }
    endPanByPointerId(e.pointerId);
    finalizeStrokeByPointerId(e.pointerId);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, strokesRef.current]);
    strokesRef.current = previous;
    onChange(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setHistory((prev) => [...prev, strokesRef.current]);
    strokesRef.current = next;
    onChange(next);
  };

  const handleClear = () => {
    if (strokesRef.current.length === 0) return;
    setHistory((prev) => [...prev.slice(-29), strokesRef.current]);
    setRedoStack([]);
    strokesRef.current = [];
    onChange([]);
  };

  const toolbarContent = (
    <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF6EE] dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]">
      {/* Título compacto em tela cheia */}
      {isFullscreen && title && (
        <span
          title={title}
          className="hidden md:inline-block max-w-[200px] truncate px-2 py-1 text-xs font-extrabold text-stone-800 dark:text-stone-100 border-r-2 border-dashed border-stone-300 dark:border-stone-600 pr-3"
        >
          {title}
        </span>
      )}

      {/* Ferramentas principais */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTool("pen")}
          title="Caneta"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border-2 transition-all ${
            activeTool === "pen"
              ? "bg-sky-200 dark:bg-sky-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
              : "bg-[#FFFDF9] dark:bg-[#26262D] text-stone-700 dark:text-stone-200 border-stone-900/30 dark:border-stone-600 hover:border-stone-900 dark:hover:border-stone-200"
          }`}
        >
          <PenTool size={14} />
          <span>Caneta</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTool("highlighter")}
          title="Marca-texto"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border-2 transition-all ${
            activeTool === "highlighter"
              ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
              : "bg-[#FFFDF9] dark:bg-[#26262D] text-stone-700 dark:text-stone-200 border-stone-900/30 dark:border-stone-600 hover:border-stone-900 dark:hover:border-stone-200"
          }`}
        >
          <Highlighter size={14} />
          <span>Marca-texto</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTool("eraser")}
          title="Borracha (apaga apenas a região onde você passa — use Fina/Média/Grossa para ajustar o tamanho)"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border-2 transition-all ${
            activeTool === "eraser"
              ? "bg-rose-200 dark:bg-rose-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
              : "bg-[#FFFDF9] dark:bg-[#26262D] text-stone-700 dark:text-stone-200 border-stone-900/30 dark:border-stone-600 hover:border-stone-900 dark:hover:border-stone-200"
          }`}
        >
          <Eraser size={14} />
          <span>Borracha</span>
        </button>
      </div>

      {/* Cores */}
      <div className="flex items-center gap-1.5 px-1">
        {COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch.id}
            type="button"
            aria-label={`Cor ${swatch.label}`}
            title={swatch.label}
            onClick={() => {
              setColor(swatch.id);
              if (activeTool === "eraser") setActiveTool("pen");
            }}
            className={`w-6 h-6 rounded-full border-2 transition-transform ${
              swatch.previewClass
            } ${
              color === swatch.id && activeTool !== "eraser"
                ? "border-stone-900 dark:border-white scale-110 ring-2 ring-amber-400"
                : "border-stone-900/50 dark:border-stone-400 hover:scale-105"
            }`}
          />
        ))}
      </div>

      {/* Espessura */}
      <div className="flex items-center gap-1">
        {STROKE_SIZES.map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => setSize(s.value)}
            title={`Espessura ${s.label}`}
            className={`px-2 py-1 rounded-md text-[11px] font-extrabold border-2 transition-all ${
              size === s.value
                ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 border-stone-900 dark:border-stone-100"
                : "bg-[#FFFDF9] dark:bg-[#26262D] text-stone-700 dark:text-stone-300 border-stone-900/30 dark:border-stone-600"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Controles de Zoom */}
      <div className="flex items-center gap-1 bg-[#FFFDF9] dark:bg-[#26262D] px-1.5 py-1 rounded-lg border-2 border-stone-900/40 dark:border-stone-500">
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= MIN_ZOOM}
          title="Diminuir zoom (ver mais espaço)"
          aria-label="Diminuir zoom"
          className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-40"
        >
          <ZoomOut size={14} />
        </button>
        <button
          type="button"
          onClick={handleZoomReset}
          title="Resetar zoom para 100%"
          className="px-1.5 text-[11px] font-extrabold text-stone-800 dark:text-stone-100 min-w-[42px] text-center"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= MAX_ZOOM}
          title="Aumentar zoom (mais precisão)"
          aria-label="Aumentar zoom"
          className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-40"
        >
          <ZoomIn size={14} />
        </button>
        {zoom !== 1 && (
          <button
            type="button"
            onClick={handleZoomReset}
            title="Voltar para 100%"
            aria-label="Resetar zoom"
            className="p-1 rounded hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300"
          >
            <RotateCcw size={12} />
          </button>
        )}
      </div>

      {/* Palm Rejection + Fundo + Undo/Redo/Limpar + Tela Cheia */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setPenOnly((prev) => !prev)}
          title="Ignora toques de dedo/palma para desenhar e permite rolar a folha com o dedo — ideal para Apple Pencil e S Pen"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 transition-all ${
            penOnly
              ? "bg-emerald-200 dark:bg-emerald-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
              : "bg-[#FFFDF9] dark:bg-[#26262D] text-stone-700 dark:text-stone-200 border-stone-900/30 dark:border-stone-600 hover:border-stone-900"
          }`}
        >
          <Hand size={14} />
          <span>{penOnly ? "Só Caneta" : "Caneta + Toque"}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setPaperStyle((prev) => (prev === "ruled" ? "dots" : "ruled"))
          }
          title="Alternar estilo da folha (pautada / pontilhada)"
          className="px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-700 dark:text-stone-200 border-stone-900/30 dark:border-stone-600 hover:border-stone-900"
        >
          {paperStyle === "ruled" ? "Pautada" : "Pontilhada"}
        </button>

        <button
          type="button"
          onClick={handleUndo}
          disabled={history.length === 0}
          title="Desfazer"
          aria-label="Desfazer"
          className="p-1.5 rounded-lg border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-800 dark:text-stone-100 border-stone-900/40 dark:border-stone-500 disabled:opacity-40 hover:border-stone-900"
        >
          <Undo2 size={15} />
        </button>

        <button
          type="button"
          onClick={handleRedo}
          disabled={redoStack.length === 0}
          title="Refazer"
          aria-label="Refazer"
          className="p-1.5 rounded-lg border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-800 dark:text-stone-100 border-stone-900/40 dark:border-stone-500 disabled:opacity-40 hover:border-stone-900"
        >
          <Redo2 size={15} />
        </button>

        <button
          type="button"
          onClick={handleClear}
          disabled={strokes.length === 0}
          title="Limpar folha"
          aria-label="Limpar folha"
          className="p-1.5 rounded-lg border-2 bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-stone-900/40 dark:border-stone-500 disabled:opacity-40 hover:bg-rose-200"
        >
          <Trash2 size={15} />
        </button>

        {!isFullscreen ? (
          <button
            type="button"
            onClick={enterFullscreen}
            title="Expandir para tela cheia"
            aria-label="Tela cheia"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-amber-100 hover:bg-amber-200 dark:bg-amber-400/25 dark:hover:bg-amber-400 text-stone-900 dark:text-amber-100 dark:hover:text-stone-900 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all"
          >
            <Maximize2 size={14} />
            <span>Tela cheia</span>
          </button>
        ) : (
          <>
            {onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                title="Salvar nota (Ctrl + S)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-sky-200 hover:bg-sky-300 dark:bg-sky-400 dark:hover:bg-sky-300 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917] disabled:opacity-50 transition-all"
              >
                <Save size={14} />
                <span>{saving ? "Salvando..." : "Salvar"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setToolbarHidden(true)}
              title="Ocultar barra de ferramentas"
              aria-label="Ocultar barra"
              className="p-1.5 rounded-lg border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-800 dark:text-stone-100 border-stone-900/40 dark:border-stone-500 hover:border-stone-900"
            >
              <PanelTopClose size={15} />
            </button>

            <button
              type="button"
              onClick={exitFullscreen}
              title="Sair da tela cheia (Esc)"
              aria-label="Sair da tela cheia"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-amber-200 hover:bg-amber-300 dark:bg-amber-400 dark:hover:bg-amber-300 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917] transition-all"
            >
              <Minimize2 size={14} />
              <span>Sair</span>
            </button>
          </>
        )}
      </div>
    </div>
  );

  const lineStep = Math.max(10, Math.round(32 * scale * 10) / 10);
  const dotStep = Math.max(8, Math.round(22 * scale * 10) / 10);
  const dotRadius = Math.max(0.8, Math.min(2.2, 1.25 * scale));
  const paperBackgroundStyle: React.CSSProperties =
    paperStyle === "ruled"
      ? {
          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent ${Math.max(
            9,
            lineStep - 1
          )}px, var(--paper-line) ${Math.max(
            9,
            lineStep - 1
          )}px, var(--paper-line) ${lineStep}px)`,
        }
      : {
          backgroundImage: `radial-gradient(var(--paper-dot) ${dotRadius}px, transparent ${dotRadius}px)`,
          backgroundSize: `${dotStep}px ${dotStep}px`,
        };

  const canvasViewport = (
    <div
      ref={viewportRef}
      onWheel={handleWheel}
      onScroll={handleViewportScroll}
      className={
        isFullscreen
          ? "flex-1 min-h-0 w-full overflow-auto rounded-xl border-2 border-stone-900 dark:border-stone-200 shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000] bg-[#fffdf9] dark:bg-[#1f1f24] p-0"
          : "w-full h-[460px] sm:h-[520px] overflow-auto rounded-xl border-2 border-stone-900 dark:border-stone-200 shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000] bg-[#fffdf9] dark:bg-[#1f1f24] p-0"
      }
    >
      <div
        ref={sheetRef}
        style={{
          width: `${sheetWidthPx}px`,
          height: `${sheetHeightPx}px`,
          ...paperBackgroundStyle,
        }}
        className={`relative overflow-hidden select-none ${
          paperStyle === "ruled"
            ? "bg-[#fffdf9] dark:bg-[#1f1f24] [--paper-line:#e7dfd1] dark:[--paper-line:#2f2f38]"
            : "bg-[#faf6ee] dark:bg-[#161619] [--paper-dot:#d6cbb8] dark:[--paper-dot:#2d2d34]"
        }`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={hideEraserCursor}
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          style={{
            touchAction: "none",
            userSelect: "none",
            WebkitUserSelect: "none",
            WebkitTouchCallout: "none",
          }}
          className={`absolute inset-0 w-full h-full block ${
            activeTool === "eraser" ? "cursor-none" : "cursor-crosshair"
          }`}
        />

        <div
          ref={eraserCursorRef}
          aria-hidden="true"
          style={{ display: "none", left: 0, top: 0 }}
          className="pointer-events-none absolute rounded-full border-2 border-rose-500 bg-rose-200/30 dark:border-rose-400 dark:bg-rose-400/20 will-change-transform"
        />

        {strokes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
            <p className="font-edu text-2xl text-stone-400 dark:text-stone-500">
              Use sua caneta de tablet, dedo ou mouse para escrever livremente aqui...
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const statusBar = (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
      <span>
        {stylusDetected
          ? "Caneta detectada — pressão ativa. Use o zoom ou adicione sub-notas para mais espaço."
          : "Use o zoom (ou Ctrl + Scroll) para ampliar/reduzir a folha; no modo Só Caneta o dedo rola a página."}
      </span>
      <span>
        {strokes.length} traço{strokes.length !== 1 ? "s" : ""} · Zoom{" "}
        {Math.round(zoom * 100)}%{isFullscreen ? " · Esc para sair" : ""}
      </span>
    </div>
  );

  if (isFullscreen && isMounted) {
    return createPortal(
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Modo tela cheia de escrita livre"
        className="fixed inset-0 z-[70] h-[100dvh] w-screen flex flex-col gap-2 p-2 sm:p-3 bg-[#FAF6EE] dark:bg-[#141418] text-stone-900 dark:text-stone-100 overflow-hidden"
      >
        {!toolbarHidden ? (
          toolbarContent
        ) : (
          <div className="fixed top-3 right-3 z-20 inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-[#FAF6EE]/95 dark:bg-[#1B1B1F]/95 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setToolbarHidden(false)}
              title="Mostrar barra de ferramentas"
              aria-label="Mostrar barra"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-800 dark:text-stone-100 border-stone-900/40 dark:border-stone-500 hover:border-stone-900"
            >
              <PanelTopOpen size={14} />
              <span className="hidden sm:inline">Barra</span>
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Desfazer"
              aria-label="Desfazer"
              className="p-1.5 rounded-lg border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-800 dark:text-stone-100 border-stone-900/40 dark:border-stone-500 disabled:opacity-40 hover:border-stone-900"
            >
              <Undo2 size={14} />
            </button>

            {onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                title="Salvar nota (Ctrl + S)"
                aria-label="Salvar nota"
                className="p-1.5 rounded-lg border-2 bg-sky-200 hover:bg-sky-300 dark:bg-sky-400 text-stone-900 border-stone-900 dark:border-stone-100 disabled:opacity-50"
              >
                <Save size={14} />
              </button>
            )}

            <button
              type="button"
              onClick={exitFullscreen}
              title="Sair da tela cheia (Esc)"
              aria-label="Sair da tela cheia"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-extrabold border-2 bg-amber-200 hover:bg-amber-300 dark:bg-amber-400 text-stone-900 border-stone-900 dark:border-stone-100"
            >
              <Minimize2 size={14} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        )}

        {canvasViewport}

        {!toolbarHidden && statusBar}
      </div>,
      document.body
    );
  }

  return (
    <div className="space-y-3">
      {toolbarContent}
      {canvasViewport}
      {statusBar}
    </div>
  );
}
