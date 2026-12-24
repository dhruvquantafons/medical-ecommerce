import { BrandLogo } from '../brand/BrandLogo';

/** The shared logo lockup, following the theme. */
export function Logo({ height = 32, className }: { height?: number; className?: string }) {
  return <BrandLogo height={height} className={className} />;
}
