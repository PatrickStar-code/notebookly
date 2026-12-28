"use client";

import React from "react";
import { ToastContainer, IconProps } from "react-toastify";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Info,
  X,
} from "lucide-react";

function SketchCloseButton({
  closeToast,
}: {
  closeToast: (e: React.MouseEvent<HTMLElement>) => void;
}) {
  return (
    <button
      type="button"
      onClick={closeToast}
      aria-label="Fechar notificação"
      className="self-start ml-2 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-stone-900 dark:border-stone-200 bg-[#FAF6EE] hover:bg-amber-200 dark:bg-[#1B1B1F] dark:hover:bg-amber-400 text-stone-900 dark:text-stone-100 dark:hover:text-stone-900 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all active:translate-x-[1px] active:translate-y-[1px]"
    >
      <X size={13} strokeWidth={2.75} />
    </button>
  );
}

function SketchToastIcon({ type }: IconProps) {
  switch (type) {
    case "success":
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-stone-900 dark:border-stone-100 bg-emerald-200 dark:bg-emerald-400 text-stone-900 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
          <Check size={15} strokeWidth={3} />
        </span>
      );
    case "error":
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-stone-900 dark:border-stone-100 bg-rose-200 dark:bg-rose-400 text-stone-900 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
          <AlertTriangle size={15} strokeWidth={2.75} />
        </span>
      );
    case "warning":
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-stone-900 dark:border-stone-100 bg-amber-200 dark:bg-amber-400 text-stone-900 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
          <AlertCircle size={15} strokeWidth={2.75} />
        </span>
      );
    default:
      return (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-stone-900 dark:border-stone-100 bg-sky-200 dark:bg-sky-400 text-stone-900 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
          <Info size={15} strokeWidth={2.75} />
        </span>
      );
  }
}

export default function SketchToastProvider() {
  return (
    <ToastContainer
      position="bottom-left"
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      closeButton={SketchCloseButton}
      icon={SketchToastIcon}
      toastClassName="sketch-toast"
      bodyClassName="sketch-toast-body"
      progressClassName="sketch-toast-progress"
    />
  );
}
