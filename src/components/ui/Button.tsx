import clsx from "clsx";
import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "light" | "primary" | "accent" | "outline" | "ghost" | "dark";
type Size = "xs" | "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-brand-gradient text-white hover:bg-brand-gradient-strong disabled:bg-gray-300",
  accent: "bg-accent text-brand-800 hover:bg-accent-strong disabled:bg-gray-200 disabled:text-gray-500",
  /** For violet panels, in both themes. */
  light: "bg-lavender text-[#2a1f66] hover:bg-white",
  dark: "bg-ink text-page hover:bg-brand-800 disabled:bg-gray-300",
  outline: "border border-brand-600/30 text-brand-700 hover:border-brand-600 hover:bg-brand-50 disabled:border-gray-300 disabled:text-gray-400",
  ghost: "text-brand-700 hover:bg-brand-50",
};
const sizes: Record<Size, string> = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,border-color,color,scale] duration-200 active:scale-[0.97] disabled:cursor-not-allowed",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
