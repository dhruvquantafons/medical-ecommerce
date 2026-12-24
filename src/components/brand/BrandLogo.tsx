import Image from "next/image";

/**
 * Horizontal logo lockup (472 x 132). `auto` follows the theme; `light` is for dark or violet surfaces.
 * logo-lockup-light.png was derived from logo-lockup.png. TODO(owner): supply the vector logo.
 */
export function BrandLogo({ height = 32, tone = "auto", className = "" }: { height?: number; tone?: "auto" | "light"; className?: string }) {
  const width = Math.round((472 / 132) * height);
  const common = { width, height, style: { height, width } } as const;
  if (tone === "light") return <Image src="/brand/logo-lockup-light.png" alt="Syncytium Health" {...common} className={className} />;
  return (
    <>
      <Image src="/brand/logo-lockup.png" alt="Syncytium Health" {...common} loading="eager" className={`logo-on-light ${className}`} />
      <Image src="/brand/logo-lockup-light.png" alt="Syncytium Health" {...common} loading="eager" className={`logo-on-dark ${className}`} />
    </>
  );
}
