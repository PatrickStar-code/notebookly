"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Eraser,
  Hand,
  Highlighter,
  PenTool,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Stroke, StrokePoint, StrokeTool } from "../_lib/noteContentFormat";

interface FreehandCanvasProps {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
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
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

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

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const pressureFactor =
      tool === "highlighter" || tool === "eraser"
        ? 1
        : 0.45 + ((prev.p + curr.p) / 2) * 0.95;

    ctx.lineWidth = Math.max(1, baseWidth * pressureFactor);
    ctx.beginPath();

    const startX =
      i === 1 ? prev.x * scaleX : ((prev.x + curr.x) / 2) * scaleX;
    const startY =
      i === 1 ? prev.y * scaleY : ((prev.y + curr.y) / 2) * scaleY;

    ctx.moveTo(startX, startY);

    if (next) {
      const midX = ((curr.x + next.x) / 2) * scaleX;
      const midY = ((curr.y + next.y) / 2) * scaleY;
      ctx.quadraticCurveTo(curr.x * scaleX, curr.y * scaleY, midX, midY);
    } else {
      ctx.lineTo(curr.x * scaleX, curr.y * scaleY);
    }

    ctx.stroke();
  }

  ctx.restore();
}

export default function FreehandCanvas({
  strokes,
  onChange,
}: FreehandCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const [activeTool, setActiveTool] = useState<ActiveTool>("pen");
  const [color, setColor] = useState<string>("ink");
  const [size, setSize] = useState<number>(4);
  const [penOnly, setPenOnly] = useState<boolean>(false);
  const [stylusDetected, setStylusDetected] = useState<boolean>(false);
  const [paperStyle, setPaperStyle] = useState<"ruled" | "dots">("ruled");
  const [zoom, setZoom] = useState<number>(1);
  const [eraserCursor, setEraserCursor] = useState<{
    x: number;
    y: number;
    diameter: number;
  } | null>(null);

  const [redoStack, setRedoStack] = useState<Stroke[][]>([]);
  const [history, setHistory] = useState<Stroke[][]>([]);

  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>(strokes);
  strokesRef.current = strokes;

  const renderAll = useCallback((strokesToDraw: Stroke[], live?: Stroke | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;
    if (displayWidth === 0 || displayHeight === 0) return;

    if (
      canvas.width !== Math.round(displayWidth * dpr) ||
      canvas.height !== Math.round(displayHeight * dpr)
    ) {
      canvas.width = Math.round(displayWidth * dpr);
      canvas.height = Math.round(displayHeight * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, displayWidth, displayHeight);

    const scaleX = displayWidth / LOGICAL_WIDTH;
    const scaleY = displayHeight / LOGICAL_HEIGHT;
    const isDark = document.documentElement.classList.contains("dark");

    for (const s of strokesToDraw) {
      drawStroke(ctx, s, scaleX, scaleY, isDark);
    }
    if (live) {
      drawStroke(ctx, live, scaleX, scaleY, isDark);
    }
  }, []);

  useEffect(() => {
    renderAll(strokes, currentStrokeRef.current);
  }, [strokes, zoom, renderAll]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const ro = new ResizeObserver(() => {
      renderAll(strokesRef.current, currentStrokeRef.current);
    });
    ro.observe(sheet);

    const mo = new MutationObserver(() => {
      renderAll(strokesRef.current, currentStrokeRef.current);
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [renderAll]);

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

  const getLogicalPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
    const p =
      e.pointerType === "pen" && e.pressure > 0 ? Math.min(1, e.pressure) : 0.5;
    return {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      p: Math.round(p * 100) / 100,
    };
  };

  const updateEraserCursor = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeTool !== "eraser") {
      if (eraserCursor) setEraserCursor(null);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / LOGICAL_WIDTH;
    setEraserCursor({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      diameter: Math.max(8, size * 3.2 * scaleX),
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "pen") {
      setStylusDetected(true);
    }

    // Palm rejection: no modo "Só Caneta", o toque do dedo rola a página naturalmente
    if (penOnly && e.pointerType === "touch") {
      return;
    }

    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerIdRef.current = e.pointerId;
    isDrawingRef.current = true;
    updateEraserCursor(e);

    const pt = getLogicalPoint(e);

    const newStroke: Stroke = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tool: activeTool,
      color: activeTool === "eraser" ? "eraser" : color,
      size,
      points: [pt],
    };

    currentStrokeRef.current = newStroke;
    renderAll(strokesRef.current, newStroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updateEraserCursor(e);

    if (!isDrawingRef.current || activePointerIdRef.current !== e.pointerId) {
      return;
    }
    e.preventDefault();

    const pt = getLogicalPoint(e);

    const stroke = currentStrokeRef.current;
    if (!stroke) return;

    const last = stroke.points[stroke.points.length - 1];
    const distSq = (pt.x - last.x) ** 2 + (pt.y - last.y) ** 2;
    if (distSq < 1.2) return;

    stroke.points.push(pt);
    renderAll(strokesRef.current, stroke);
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || activePointerIdRef.current !== e.pointerId) {
      return;
    }
    isDrawingRef.current = false;
    activePointerIdRef.current = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;

    if (finished && finished.points.length > 0) {
      setHistory((prev) => [...prev.slice(-29), strokesRef.current]);
      setRedoStack([]);
      onChange([...strokesRef.current, finished]);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, strokes]);
    onChange(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setHistory((prev) => [...prev, strokes]);
    onChange(next);
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    setHistory((prev) => [...prev.slice(-29), strokes]);
    setRedoStack([]);
    onChange([]);
  };

  return (
    <div className="space-y-3">
      {/* Barra de ferramentas da caneta */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF6EE] dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]">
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

        {/* Palm Rejection + Fundo + Undo/Redo/Limpar */}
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
            className="p-1.5 rounded-lg border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-800 dark:text-stone-100 border-stone-900/40 dark:border-stone-500 disabled:opacity-40 hover:border-stone-900"
          >
            <Undo2 size={15} />
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Refazer"
            className="p-1.5 rounded-lg border-2 bg-[#FFFDF9] dark:bg-[#26262D] text-stone-800 dark:text-stone-100 border-stone-900/40 dark:border-stone-500 disabled:opacity-40 hover:border-stone-900"
          >
            <Redo2 size={15} />
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            title="Limpar folha"
            className="p-1.5 rounded-lg border-2 bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-stone-900/40 dark:border-stone-500 disabled:opacity-40 hover:bg-rose-200"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Viewport rolável com suporte a zoom */}
      <div
        onWheel={handleWheel}
        className="w-full max-h-[540px] overflow-auto rounded-xl border-2 border-stone-900 dark:border-stone-200 shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000] bg-stone-200/70 dark:bg-[#141418] p-2 sm:p-3"
      >
        <div
          ref={sheetRef}
          style={{
            width: `${Math.round(zoom * 100)}%`,
            minWidth: zoom < 1 ? undefined : "100%",
          }}
          className={`relative mx-auto aspect-[1000/620] min-h-[360px] rounded-lg border border-stone-900/20 dark:border-stone-600/40 overflow-hidden select-none transition-[width] duration-150 ${
            paperStyle === "ruled" ? "bg-ruled-paper" : "bg-sketch-grid"
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            onPointerLeave={() => setEraserCursor(null)}
            style={{ touchAction: penOnly ? "pan-x pan-y" : "none" }}
            className={`w-full h-full block ${
              activeTool === "eraser" ? "cursor-none" : "cursor-crosshair"
            }`}
          />

          {activeTool === "eraser" && eraserCursor && (
            <div
              aria-hidden="true"
              style={{
                left: eraserCursor.x - eraserCursor.diameter / 2,
                top: eraserCursor.y - eraserCursor.diameter / 2,
                width: eraserCursor.diameter,
                height: eraserCursor.diameter,
              }}
              className="pointer-events-none absolute rounded-full border-2 border-rose-500 bg-rose-200/30 dark:border-rose-400 dark:bg-rose-400/20"
            />
          )}

          {strokes.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
              <p className="font-edu text-2xl text-stone-400 dark:text-stone-500">
                Use sua caneta de tablet, dedo ou mouse para escrever livremente aqui...
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dica de status da caneta e zoom */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
        <span>
          {stylusDetected
            ? "Caneta detectada — pressão ativa. Use o zoom ou adicione sub-notas para mais espaço."
            : "Use o zoom (ou Ctrl + Scroll) para ampliar/reduzir a folha; no modo Só Caneta o dedo rola a página."}
        </span>
        <span>
          {strokes.length} traço{strokes.length !== 1 ? "s" : ""} · Zoom{" "}
          {Math.round(zoom * 100)}%
        </span>
      </div>
    </div>
  );
}
