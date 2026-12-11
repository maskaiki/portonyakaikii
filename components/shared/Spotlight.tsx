import type { CSSProperties } from "react";

interface SpotlightProps {
  /** "r, g, b" */
  rgb: string;
  alpha: number;
  /** Diameter and blur radius of the soft disc being imitated, in px. */
  size: number;
  blur: number;
  position: Partial<Record<"top" | "right" | "bottom" | "left", string>>;
}

/**
 * Ambient glow drawn as a radial gradient. It matches the falloff of a blurred
 * disc without asking the GPU to run a large Gaussian filter while scrolling.
 */
export function Spotlight({ rgb, alpha, size, blur, position }: SpotlightProps) {
  const spread = blur * 2;
  const stop = (strength: number) => `rgba(${rgb}, ${(alpha * strength).toFixed(4)})`;
  const style: CSSProperties = {
    width: size + spread * 2,
    height: size + spread * 2,
    background: `radial-gradient(closest-side, ${stop(0.77)}, ${stop(0.66)} 23%, ${stop(0.4)} 46%, ${stop(0.15)} 69%, ${stop(0.04)} 84%, transparent)`,
  };
  for (const [edge, value] of Object.entries(position)) {
    style[edge as keyof SpotlightProps["position"]] = `calc(${value} - ${spread}px)`;
  }

  return <div aria-hidden="true" className="absolute pointer-events-none" style={style} />;
}
