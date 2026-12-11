"use client";

import { useEffect, useRef } from "react";

interface RainSimulationCanvasProps {
  intensity: number;
  speed: number;
  size: number;
  isPaused: boolean;
  onWetnessChange?: (wetness: number) => void;
  className?: string;
}

interface Drop {
  x: number;
  y: number;
  speed: number;
  len: number;
  width: number;
  opacity: number;
  layer: number;
  angleSin: number;
  angleCos: number;
  active: boolean;
}

interface Splash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  opacity: number;
  color: string;
  active: boolean;
}

interface Bead {
  x: number;
  y: number;
  slideSpeed: number;
  life: number;
  maxLife: number;
  radius: number;
  opacity: number;
  active: boolean;
}

interface ImpactRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  active: boolean;
}

class StormWetnessModel {
  value = 0;
  pendingWater = 0;
  exposure = 0;
  responseAge = 0;
  shedding = 0;

  setExposure(e: number) {
    if (e > this.exposure + 1e-4) {
      this.responseAge = 0;
      this.shedding *= 0.35;
    }
    this.exposure = e;
  }

  impact(e: number) {
    this.pendingWater += e;
  }

  update(dt: number) {
    this.responseAge += dt;
    const t = this.responseAge > 1.6 || this.exposure === 0 ? 1 : 0;
    this.shedding += (t - this.shedding) * (1 - Math.exp(-dt * 1.7));
    this.value += this.pendingWater * (1 - this.shedding * 0.82);
    this.pendingWater = 0;
    this.value *= Math.exp(-dt * (0.22 + this.shedding * 0.95));
    this.value = Math.min(95, this.value);
    if (this.exposure === 0 && this.value < 0.025) this.value = 0;
    return this.value;
  }
}

const SPRITE_W = 24;
const SPRITE_BODY = 256;
const SPRITE_CAP = SPRITE_W / 2;

/**
 * A raindrop at full opacity: the tail-to-head gradient plus its round head cap.
 * Every stop scales linearly with opacity, so globalAlpha reproduces any drop.
 * The tail cap is fully transparent, so it needs no pixels.
 */
function createDropSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_W;
  sprite.height = SPRITE_BODY + SPRITE_CAP;
  const s = sprite.getContext("2d");
  if (!s) return sprite;

  const grad = s.createLinearGradient(0, 0, 0, SPRITE_BODY);
  grad.addColorStop(0, "rgba(0, 210, 255, 0)");
  grad.addColorStop(0.5, "rgba(56, 189, 248, 0.4)");
  grad.addColorStop(0.88, "rgba(0, 210, 255, 0.9)");
  grad.addColorStop(1, "rgba(17, 17, 18, 0.95)");
  s.fillStyle = grad;
  s.fillRect(0, 0, SPRITE_W, SPRITE_BODY);

  s.fillStyle = "rgba(17, 17, 18, 0.95)";
  s.beginPath();
  s.arc(SPRITE_W / 2, SPRITE_BODY, SPRITE_CAP, 0, Math.PI);
  s.fill();
  return sprite;
}

export function RainSimulationCanvas({
  intensity,
  speed,
  size,
  isPaused,
  onWetnessChange,
  className = "",
}: RainSimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wetnessModelRef = useRef<StormWetnessModel>(new StormWetnessModel());
  const onWetnessRef = useRef(onWetnessChange);
  useEffect(() => {
    onWetnessRef.current = onWetnessChange;
  }, [onWetnessChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const dropSprite = createDropSprite();

    const handleResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const BASE_ANGLE_SIN = -0.481;
    const BASE_ANGLE_COS = Math.sqrt(1 - BASE_ANGLE_SIN * BASE_ANGLE_SIN);

    const isMobile = width < 768;
    const MAX_DROPS = isMobile ? 160 : 320;
    const drops: Drop[] = [];
    for (let i = 0; i < MAX_DROPS; i++) {
      drops.push({
        x: 0,
        y: 0,
        speed: 1,
        len: 1,
        width: 1,
        opacity: 0.4,
        layer: 1,
        angleSin: BASE_ANGLE_SIN,
        angleCos: BASE_ANGLE_COS,
        active: false,
      });
    }

    const MAX_SPLASHES = isMobile ? 120 : 280;
    const splashes: Splash[] = [];
    for (let i = 0; i < MAX_SPLASHES; i++) {
      splashes.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 1,
        opacity: 1,
        color: "rgba(0, 210, 255, 0.85)",
        active: false,
      });
    }

    const MAX_BEADS = isMobile ? 60 : 140;
    const beads: Bead[] = [];
    for (let i = 0; i < MAX_BEADS; i++) {
      beads.push({
        x: 0,
        y: 0,
        slideSpeed: 0,
        life: 0,
        maxLife: 1,
        radius: 1,
        opacity: 1,
        active: false,
      });
    }

    const MAX_RINGS = 60;
    const rings: ImpactRing[] = [];
    for (let i = 0; i < MAX_RINGS; i++) {
      rings.push({
        x: 0,
        y: 0,
        radius: 0,
        maxRadius: 10,
        opacity: 1,
        active: false,
      });
    }

    let splashCursor = 0;
    let beadCursor = 0;
    let ringCursor = 0;

    const wetnessModel = wetnessModelRef.current;
    const exposure =
      (intensity / 100) * (0.3 + (speed / 100) * 0.7) * (0.5 + size / 100);
    wetnessModel.setExposure(exposure);

    const spawnBodyHit = (
      x: number,
      y: number,
      normX: number,
      normY: number,
      dropWidth: number,
      dropSpeedScale: number
    ) => {
      wetnessModel.impact(0.025 + (size / 100) * 0.075 * 1.5);

      const splashCount = 3 + Math.round(size / 30);
      for (let i = 0; i < splashCount; i++) {
        const s = splashes[splashCursor % MAX_SPLASHES];
        splashCursor++;

        const tanX = -normY;
        const tanY = normX;
        const spread = (Math.random() - 0.5) * 4.2;
        const bounce = (Math.random() * 2.6 + 1.2) * dropSpeedScale;

        s.x = x + normX * 2;
        s.y = y + normY * 2;
        s.vx = normX * bounce + tanX * spread - 0.6;
        s.vy = normY * bounce + tanY * spread - 1.4;
        s.life = 0;
        s.maxLife = Math.random() * 24 + 14;
        s.size = (Math.random() * 1.8 + 1.2) * (dropWidth / 2);
        s.opacity = 0.75 + Math.random() * 0.25;
        s.color =
          Math.random() < 0.6
            ? "rgba(0, 210, 255, 0.9)"
            : "rgba(225, 245, 255, 0.95)";
        s.active = true;
      }

      if (Math.random() < 0.65) {
        const b = beads[beadCursor % MAX_BEADS];
        beadCursor++;
        b.x = x + (Math.random() - 0.5) * 6;
        b.y = y + (Math.random() - 0.5) * 4;
        b.slideSpeed = Math.random() * 18 + 8;
        b.life = 0;
        b.maxLife = Math.random() * 45 + 30;
        b.radius = Math.random() * 2.2 + 1.4;
        b.opacity = 0.85;
        b.active = true;
      }

      const r = rings[ringCursor % MAX_RINGS];
      ringCursor++;
      r.x = x;
      r.y = y;
      r.radius = 2;
      r.maxRadius = Math.random() * 14 + 8;
      r.opacity = 0.7;
      r.active = true;
    };

    let lastTime = performance.now();
    let spawnAccumulator = 24; // Pre-seed initial drops for frame 0
    let uiTimer = 0;
    let isVisible = true;
    let isLoopActive = false;

    const stepSimulation = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      const normalizedIntensity = intensity / 100;
      const normalizedSpeed = speed / 100;
      const normalizedSize = size / 100;

      const targetActiveDrops = Math.floor(normalizedIntensity * MAX_DROPS);
      const baseVelocity = 680 + normalizedSpeed * 1150;
      const baseLength = 28 + normalizedSize * 48 + normalizedSpeed * 22;
      const baseThickness = 1.8 + normalizedSize * 3.0;

      const centerX = width * 0.5;
      const portraitTopY = height * 0.07;
      const headHeight = height * 0.17;
      const headRadius = width * 0.082;
      const neckRadius = width * 0.06;
      const shoulderTopY = portraitTopY + headHeight + height * 0.04;
      const shoulderBottomY = shoulderTopY + height * 0.16;
      const shoulderMaxRadius = width * 0.245;
      const torsoRadius = width * 0.25;

      spawnAccumulator += targetActiveDrops * dt * 2.0;
      while (spawnAccumulator > 1) {
        spawnAccumulator -= 1;
        const freeDrop = drops.find((d) => !d.active);
        if (freeDrop) {
          const randLayer = Math.random();
          freeDrop.layer = randLayer < 0.25 ? 0 : randLayer < 0.82 ? 1 : 2;

          const layerScale =
            freeDrop.layer === 0 ? 0.65 : freeDrop.layer === 1 ? 1.0 : 1.45;
          const individualVariation = 0.75 + Math.random() * 0.5;

          const windAngle = BASE_ANGLE_SIN + (Math.random() - 0.5) * 0.07;
          freeDrop.angleSin = windAngle;
          freeDrop.angleCos = Math.sqrt(1 - windAngle * windAngle);

          freeDrop.x = Math.random() * (width + 550) - 100;
          freeDrop.y = isLoopActive
            ? -baseLength * layerScale - Math.random() * 80
            : Math.random() * height * 0.85;

          freeDrop.speed = baseVelocity * layerScale * individualVariation;
          freeDrop.len = baseLength * layerScale * individualVariation;
          freeDrop.width = baseThickness * layerScale * individualVariation;
          freeDrop.opacity =
            freeDrop.layer === 0
              ? 0.25 + Math.random() * 0.2
              : freeDrop.layer === 1
              ? 0.5 + Math.random() * 0.35
              : 0.7 + Math.random() * 0.3;

          freeDrop.active = true;
        }
      }

      for (const d of drops) {
        if (!d.active) continue;

        const prevY = d.y;
        const dist = d.speed * dt;
        d.x += d.angleSin * dist;
        d.y += d.angleCos * dist;

        if (d.layer === 1 && d.y >= portraitTopY && d.y <= height) {
          const dxFromCenter = Math.abs(d.x - centerX);
          let isHit = false;
          let normX = 0;
          let normY = -1;

          if (d.y <= portraitTopY + headHeight) {
            const dyHead =
              (d.y - (portraitTopY + headHeight * 0.5)) / (headHeight * 0.5);
            const dxHead = dxFromCenter / headRadius;
            if (
              dxHead * dxHead + dyHead * dyHead <= 1.05 &&
              prevY <= portraitTopY + headHeight
            ) {
              isHit = true;
              normX = (d.x - centerX) / headRadius;
              normY = -0.85;
            }
          } else if (
            d.y > portraitTopY + headHeight &&
            d.y <= shoulderBottomY
          ) {
            const shoulderProgress =
              (d.y - shoulderTopY) / (shoulderBottomY - shoulderTopY);
            const currentShoulderWidth =
              neckRadius +
              (shoulderMaxRadius - neckRadius) *
                Math.min(1, Math.max(0, shoulderProgress));

            if (dxFromCenter <= currentShoulderWidth && prevY <= d.y) {
              isHit = true;
              normX = d.x - centerX > 0 ? 0.7 : -0.7;
              normY = -0.7;
            }
          } else if (d.y > shoulderBottomY && d.y <= height) {
            if (dxFromCenter <= torsoRadius && Math.random() < 0.05) {
              isHit = true;
              normX = d.x - centerX > 0 ? 0.3 : -0.3;
              normY = -0.95;
            }
          }

          if (isHit) {
            d.active = false;
            if (d.y > shoulderBottomY) {
              const s = splashes[splashCursor % MAX_SPLASHES];
              splashCursor++;
              s.x = d.x;
              s.y = d.y;
              s.vx = (Math.random() - 0.5) * 1.5;
              s.vy = -1.2;
              s.life = 0;
              s.maxLife = 14;
              s.size = 1.2;
              s.opacity = 0.55;
              s.color = "rgba(0, 210, 255, 0.7)";
              s.active = true;
            } else {
              spawnBodyHit(
                d.x,
                d.y,
                normX,
                normY,
                d.width,
                d.speed / baseVelocity
              );
            }
            continue;
          }
        }

        if (d.y > height + d.len || d.x < -150) {
          d.active = false;
          if (d.y >= height && Math.random() < 0.3) {
            spawnBodyHit(d.x, height - 2, 0, -1, d.width * 0.8, 0.7);
          }
          continue;
        }

        const headX = d.x;
        const headY = d.y;
        const tailX = d.x - d.angleSin * d.len;
        const tailY = d.y - d.angleCos * d.len;

        // Local +y runs from the tail to the head along the drop's wind angle.
        ctx.setTransform(
          dpr * d.angleCos,
          -dpr * d.angleSin,
          dpr * d.angleSin,
          dpr * d.angleCos,
          dpr * tailX,
          dpr * tailY
        );
        ctx.globalAlpha = d.opacity;
        const half = d.width / 2;
        ctx.drawImage(dropSprite, 0, 0, SPRITE_W, SPRITE_BODY, -half, 0, d.width, d.len);
        ctx.drawImage(dropSprite, 0, SPRITE_BODY, SPRITE_W, SPRITE_CAP, -half, d.len, d.width, half);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = 1;

        if (d.width > 2.0) {
          ctx.fillStyle = `rgba(0, 210, 255, ${d.opacity * 0.85})`;
          ctx.beginPath();
          ctx.arc(headX, headY, d.width * 0.7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(230, 250, 255, ${d.opacity * 0.95})`;
          ctx.beginPath();
          ctx.arc(
            headX - d.width * 0.2,
            headY - d.width * 0.2,
            d.width * 0.3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      for (const s of splashes) {
        if (!s.active) continue;
        s.life += dt * 60;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.36;
        const progress = s.life / s.maxLife;
        const alpha = Math.max(0, (1 - progress) * s.opacity);
        const currentSize = s.size * (1 - progress * 0.4);
        ctx.fillStyle = s.color.replace(/[\d.]+\)$/, `${alpha})`);
        ctx.beginPath();
        ctx.arc(s.x, s.y, currentSize, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const b of beads) {
        if (!b.active) continue;
        b.life += dt * 60;
        if (b.life >= b.maxLife) {
          b.active = false;
          continue;
        }
        b.y += b.slideSpeed * dt;
        b.x += (Math.random() - 0.5) * 0.2;
        const progress = b.life / b.maxLife;
        const alpha = Math.max(0, (1 - progress) * b.opacity);
        ctx.fillStyle = `rgba(0, 210, 255, ${alpha * 0.6})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
        ctx.beginPath();
        ctx.arc(
          b.x - b.radius * 0.3,
          b.y - b.radius * 0.3,
          b.radius * 0.4,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      for (const r of rings) {
        if (!r.active) continue;
        r.radius += (r.maxRadius - r.radius) * 0.2;
        r.opacity -= dt * 3.5;
        if (r.opacity <= 0.05 || r.radius >= r.maxRadius - 0.5) {
          r.active = false;
          continue;
        }
        ctx.strokeStyle = `rgba(0, 210, 255, ${r.opacity * 0.7})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      const currentWetness = wetnessModel.update(dt);
      uiTimer += dt;
      if (uiTimer >= 0.1) {
        uiTimer = 0;
        if (onWetnessRef.current) {
          onWetnessRef.current(Math.round(currentWetness));
        }
      }
    };

    // Gambar 1 frame pertama secara instan saat mount!
    stepSimulation(0.016);

    let isTabVisible = !document.hidden;

    const render = (now: number) => {
      if (!isVisible || !isLoopActive || !isTabVisible) {
        animationFrameId = 0;
        return;
      }
      animationFrameId = requestAnimationFrame(render);
      if (isPaused) return;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      stepSimulation(dt);
    };

    const startLoop = () => {
      if (isLoopActive) return;
      isLoopActive = true;
      if (isVisible && isTabVisible && !animationFrameId) {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    let fallbackTimer = 0;
    const preloaderActive = Boolean(
      document.querySelector('.atmo-preloader[data-atmo="play"]')
    );
    if (preloaderActive) {
      window.addEventListener("kaiki:atmo-handoff", startLoop, { once: true });
      window.addEventListener("kaiki:atmo-done", startLoop, { once: true });
      fallbackTimer = window.setTimeout(startLoop, 9500);
    } else {
      startLoop();
    }

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isVisible && isLoopActive && !animationFrameId) {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      } else if (!isTabVisible && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        if (visible && !isVisible) {
          isVisible = true;
          if (isLoopActive && isTabVisible && !animationFrameId) {
            lastTime = performance.now();
            animationFrameId = requestAnimationFrame(render);
          }
        } else if (!visible && isVisible) {
          isVisible = false;
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = 0;
          }
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    return () => {
      isLoopActive = false;
      window.clearTimeout(fallbackTimer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("kaiki:atmo-handoff", startLoop);
      window.removeEventListener("kaiki:atmo-done", startLoop);
    };
  }, [intensity, speed, size, isPaused]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none z-30 ${className}`}
      style={{ width: "100%", height: "100%" }}
    />
  );
}
