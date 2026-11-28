import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ShaderBackdropProps {
  variant: 'hero' | 'cta' | 'subpage';
  className?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Custom GLSL volumetric diagonal crimson-vermilion-orange grainy light-beam shader
 * recreating the animated Hero, Subpage Banner, and CTA backgrounds of Atlas Studio.
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uVariant;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Subtle mouse parallax shift
    vec2 m = (uMouse - 0.5) * 0.08;
    vec2 p = uv + m;

    float t = uTime * 0.22;

    vec3 colBlack = vec3(0.015, 0.015, 0.018);
    vec3 colDeepCrimson = vec3(0.38, 0.015, 0.01);
    vec3 colCrimson = vec3(0.84, 0.055, 0.018);
    vec3 colBrightOrange = vec3(0.96, 0.30, 0.04);
    vec3 colWarmAmber = vec3(0.82, 0.34, 0.06);

    vec3 color = colBlack;

    if (uVariant < 0.5) {
      // HERO VARIANT (matches live atlasdesign.framer.ai):
      // Sweeping, undulating ~60-degree diagonal light beams (bottom-left -> top-right)
      // over deep obsidian left/bottom-left + deep crimson center-right/upper-right.
      float cycle = uTime * 0.45;
      float drift = fbm(vec2(p.x * 1.75 - cycle * 0.16, p.y * 1.75 + cycle * 0.12)) * 0.055;

      // ~60 deg diagonal coordinate (bottom-left to top-right)
      float diag = (p.x * 0.86 - p.y * 0.52) + drift;
      float crossDiag = (p.x * 0.76 - p.y * 0.65) - drift * 0.7;

      // 3 soft-edged rays drifting laterally and brightening/dimming organically over ~12s cycle
      float ray1Offset = sin(cycle * 0.52) * 0.24 - 0.08;
      float ray2Offset = cos(cycle * 0.41 + 1.1) * 0.28 + 0.18;
      float ray3Offset = sin(cycle * 0.36 + 2.4) * 0.22 - 0.36;

      float ray1 = exp(-pow((diag - ray1Offset) * 4.2, 2.0)) * (0.65 + 0.35 * sin(cycle * 0.65));
      float ray2 = exp(-pow((crossDiag - ray2Offset) * 3.4, 2.0)) * (0.60 + 0.40 * cos(cycle * 0.48 + 0.8));
      float ray3 = exp(-pow((diag - ray3Offset) * 5.8, 2.0)) * (0.45 + 0.55 * sin(cycle * 0.58 + 1.9));

      // Anchor pure black in left/bottom-left (~40%) and deep crimson across center-right/upper-right
      float rightField = smoothstep(0.12, 0.78, p.x * 0.85 + p.y * 0.25 + drift * 0.5);
      float upperMask = smoothstep(0.05, 0.75, p.y);

      vec3 colPureBlack = vec3(0.008, 0.008, 0.010);
      vec3 colRichCrimson = vec3(0.58, 0.015, 0.012);
      vec3 colRayOrange = vec3(0.98, 0.26, 0.03);
      vec3 colRayAmber = vec3(0.95, 0.48, 0.08);

      color = colPureBlack;
      color = mix(color, colRichCrimson, rightField * upperMask * 0.72);
      color += colCrimson * (ray1 * 0.72 + ray2 * 0.68) * upperMask;
      color += mix(colRayOrange, colRayAmber, smoothstep(0.25, 0.88, p.y)) * pow(ray1, 1.8) * 0.55;
      color += colRayOrange * pow(ray2, 2.0) * 0.45;
      color += mix(colCrimson, colRayOrange, 0.65) * ray3 * 0.58 * smoothstep(0.35, 0.95, p.y);
    } else if (uVariant < 1.5) {
      // SUBPAGE HERO VARIANT (Selected Works, Insights for Growth, Contact us):
      float drift = fbm(vec2(p.x * 2.0 - t * 0.28, p.y * 2.0 + t * 0.18)) * 0.038;
      float leftGlow = smoothstep(0.68, 0.04, p.x * 0.92 - p.y * 0.32 + drift);
      float leftHighlight = smoothstep(0.45, -0.10, p.x * 0.85 - p.y * 0.42 + drift * 0.7);

      float rightDiag = (p.x * 0.78 - p.y * 0.64) + drift * 0.85;
      float crimsonBeam = exp(-pow((rightDiag - 0.24) * 14.5, 2.0));
      float amberBeam = exp(-pow((rightDiag - 0.44) * 11.0, 2.0));
      float rightTail = exp(-pow((rightDiag - 0.62) * 8.0, 2.0));

      float vertMask = smoothstep(0.0, 0.26, p.y);

      color = colBlack;
      color = mix(color, colCrimson * 0.92, leftGlow * 0.85 * mix(0.35, 1.0, p.y));
      color = mix(color, colBrightOrange, leftHighlight * 0.82 * smoothstep(0.15, 0.95, p.y));
      color += colCrimson * crimsonBeam * 0.92 * mix(0.3, 1.0, p.y);
      color += mix(colWarmAmber, colBrightOrange, smoothstep(0.25, 0.9, p.y)) * amberBeam * 0.85;
      color += colDeepCrimson * rightTail * 0.55;
      color *= mix(0.28, 1.0, vertMask);
    } else {
      // FINAL CTA VARIANT (matches Transform Your Digital Presence Today reference):
      // Deep obsidian diagonal shadow wedge through lower-left/center-left,
      // soft ruby-crimson bloom in upper-left corner, and bold luminous scarlet-red
      // sweeping curtain across center-right & top-right fading cleanly into obsidian at bottom.
      float drift = fbm(vec2(p.x * 1.8 - t * 0.22, p.y * 1.8 + t * 0.16)) * 0.032;

      vec3 colCtaBlack = vec3(0.012, 0.012, 0.015);
      vec3 colCtaOxblood = vec3(0.46, 0.014, 0.008);
      vec3 colCtaScarlet = vec3(0.88, 0.058, 0.018);
      vec3 colCtaHotRed = vec3(0.98, 0.115, 0.03);

      // Primary diagonal edge rising from (x=0.26, y=0.0) to (x=0.44, y=1.0)
      float edgeDist = (p.x - (0.26 + 0.18 * p.y)) + drift * 0.55;
      float rightCurtain = smoothstep(-0.045, 0.095, edgeDist);

      // Luminous hot scarlet band along the upper diagonal crest & upper-center-right
      float crestGlow = exp(-pow((edgeDist - 0.13) * 2.6, 2.0)) * smoothstep(0.22, 0.95, p.y);
      float upperRightBloom = smoothstep(0.18, 0.92, p.y) * smoothstep(-0.02, 0.38, edgeDist);

      // Secondary deep ruby glow tucked into the top-left corner behind the diagonal shadow
      float topLeftDiag = (-p.x * 0.92 + p.y * 0.65) - 0.20 + drift * 0.4;
      float topLeftGlow = smoothstep(0.0, 0.42, topLeftDiag);

      // Smooth fade to obsidian along the bottom discipline bar band
      float bottomFade = smoothstep(0.06, 0.46, p.y);
      float lowerRightVeil = smoothstep(0.04, 0.68, p.y);

      color = colCtaBlack;
      // Top-left ruby glow
      color = mix(color, colCtaOxblood * 1.08, topLeftGlow * 0.92);
      color += colCtaScarlet * pow(topLeftGlow, 2.2) * 0.34;

      // Main right-side scarlet curtain
      vec3 curtainTone = mix(colCtaOxblood, colCtaScarlet, clamp(upperRightBloom * 0.92 + 0.12, 0.0, 1.0));
      curtainTone = mix(curtainTone, colCtaHotRed, clamp(crestGlow * 0.65, 0.0, 1.0));
      color = mix(color, curtainTone, rightCurtain * mix(0.22, 1.0, lowerRightVeil));
      color *= mix(0.08, 1.0, bottomFade);
    }

    // Fine organic analog film grain (slightly crisper tactile grain on CTA scarlet curtain)
    float grainAmp = uVariant > 1.5 ? 0.085 : 0.055;
    float lumaMask = uVariant > 1.5 ? mix(0.32, 1.15, smoothstep(0.02, 0.38, dot(color, vec3(0.3, 0.59, 0.11)))) : 1.0;
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * grainAmp * lumaMask;
    color += grain;

    // Gentle bottom edge blend into #0C0E12 (or deep #06070A on CTA)
    float bottomEdge = smoothstep(0.0, 0.14, uv.y);
    vec3 edgeTarget = uVariant > 1.5 ? vec3(0.024, 0.026, 0.032) : vec3(0.047, 0.055, 0.071);
    color = mix(edgeTarget, color, mix(0.7, 1.0, bottomEdge));

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

let cachedIsSoftwareGl: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedIsSoftwareGl !== null) return cachedIsSoftwareGl;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      cachedIsSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedIsSoftwareGl;
  } catch {
    cachedIsSoftwareGl = true;
    return true;
  }
}

export function ShaderBackdrop({ variant, className = '' }: ShaderBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));

    const rect = container.getBoundingClientRect();
    const initW = Math.max(1, Math.floor(rect.width || window.innerWidth));
    const initH = Math.max(1, Math.floor(rect.height || 640));
    renderer.setSize(initW, initH);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(initW, initH) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uVariant: { value: variant === 'hero' ? 0.0 : variant === 'subpage' ? 1.0 : 2.0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let isVisible = true;
    let isTabVisible = typeof document === 'undefined' ? true : !document.hidden;
    let disposed = false;
    let frameId = 0;
    const startTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible || !isTabVisible) return;
      targetMouseX = e.clientX / Math.max(1, window.innerWidth);
      targetMouseY = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };

    const onResize = () => {
      if (!container || disposed) return;
      const r = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(r.width));
      const h = Math.max(1, Math.floor(r.height));
      if (w === uniforms.uResolution.value.x && h === uniforms.uResolution.value.y) return;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    if (!prefersReducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Initial crisp paint
    renderer.render(scene, camera);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 120);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 120);
        }
      };
      frameId = window.setTimeout(poll, 8);
    };

    const tick = () => {
      if (disposed) return;
      if (isVisible && isTabVisible && !prefersReducedMotion) {
        const elapsed = (performance.now() - startTime) * 0.001;
        uniforms.uTime.value = elapsed;
        uniforms.uMouse.value.x += (targetMouseX - uniforms.uMouse.value.x) * 0.05;
        uniforms.uMouse.value.y += (targetMouseY - uniforms.uMouse.value.y) * 0.05;
        renderer.render(scene, camera);
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!prefersReducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      resizeObserver?.disconnect();
      if (!prefersReducedMotion) {
        window.removeEventListener('pointermove', onPointerMove);
      }
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      data-testid={`shader-backdrop-${variant}`}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        maskImage:
          variant === 'hero'
            ? 'linear-gradient(rgb(0, 0, 0) 0%, rgba(0, 0, 0, 0) 100%)'
            : undefined,
        WebkitMaskImage:
          variant === 'hero'
            ? 'linear-gradient(rgb(0, 0, 0) 0%, rgba(0, 0, 0, 0) 100%)'
            : undefined,
        background:
          variant === 'hero'
            ? 'radial-gradient(ellipse 68% 68% at 14% 12%, #e02401 0%, #6e0803 44%, #070709 78%), linear-gradient(125deg, #070709 62%, #8b0d06 82%, #070709 100%)'
            : variant === 'subpage'
              ? 'linear-gradient(128deg, #ff4b0f 0%, #9b1106 24%, #08080b 52%, #050507 100%)'
              : 'linear-gradient(112deg, #5c0402 0%, #050507 28%, #050507 38%, #d61206 58%, #9b0b04 82%, #070709 100%)',
      }}
    />
  );
}
