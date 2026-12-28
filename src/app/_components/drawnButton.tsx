import { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  variant?:
    | "primary"
    | "secondary"
    | "danger"
    | "no_variant"
    | "cancel"
    | "outline"
    | "amber";
  size?: "sm" | "md" | "lg";
  rounded?: boolean;
  customRounded?: string;
  icon?: ReactNode;
  customColors?: {
    background?: string;
    hover?: string;
    text?: string;
    border?: string;
  };
}

export default function DrawnButton({
  children,
  variant = "no_variant",
  rounded = false,
  customRounded,
  icon,
  customColors,
  className,
  ...props
}: ButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center gap-2 text-sm text-center px-5 py-2 font-extrabold border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out disabled:opacity-60 disabled:cursor-not-allowed";

  const variantClasses = {
    primary:
      "bg-sky-200 hover:bg-sky-300 dark:bg-sky-400 dark:hover:bg-sky-300 text-stone-900 dark:border-stone-100",
    amber:
      "bg-amber-200 hover:bg-amber-300 dark:bg-amber-400 dark:hover:bg-amber-300 text-stone-900 dark:border-stone-100",
    secondary:
      "bg-[#FFFDF9] hover:bg-stone-100 dark:bg-[#2A2A31] dark:hover:bg-[#34343D] text-stone-900 dark:text-stone-100",
    danger:
      "bg-rose-200 hover:bg-rose-300 dark:bg-rose-400 dark:hover:bg-rose-300 text-stone-900 dark:border-stone-100",
    cancel:
      "bg-stone-100 hover:bg-stone-200 dark:bg-[#2A2A31] dark:hover:bg-[#34343D] text-stone-800 dark:text-stone-100",
    outline:
      "bg-[#FFFDF9] hover:bg-amber-100 dark:bg-[#222227] dark:hover:bg-[#2E2E36] text-stone-900 dark:text-stone-100",
    no_variant: "",
  };

  const roundedClass =
    customRounded || (rounded ? "rounded-full p-2" : "rounded-lg");

  const customColorClasses = customColors
    ? clsx(
        customColors.background,
        customColors.hover ? `hover:${customColors.hover}` : "",
        customColors.text,
        customColors.border
      )
    : variantClasses[variant];

  return (
    <button
      className={clsx(
        baseClasses,
        customColorClasses,
        roundedClass,
        "hover:shadow-[4px_4px_0px_#1c1917] dark:hover:shadow-[4px_4px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-[1px_1px_0px_#1c1917] dark:active:shadow-[1px_1px_0px_#000] active:translate-x-[2px] active:translate-y-[2px]",
        className
      )}
      {...props}
    >
      {icon && <span className="inline-flex items-center">{icon}</span>}
      {children}
    </button>
  );
}
