import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const PALETTES = [
  {
    id: 'roseGold',
    name: 'Royal Blue & Pearl',
    description: 'Hyper-distinct cobalt spheres floating in soft white-slate gradients.',
    primaryColor: '#2F69FF',
    ballColor: '#2F69FF',
  },
  {
    id: 'pinkBlush',
    name: 'Rose Blush & Crème',
    description: 'Sweet candy pinks and juicy strawberry accents in a pearl studio.',
    primaryColor: '#FFA6B3',
    ballColor: '#FFC5C2',
  },
  {
    id: 'voltLime',
    name: 'Volt Lime & Slate',
    description: 'Electric neon volt-lime against a clean white-slate horizon.',
    primaryColor: '#E1FC03',
    ballColor: '#E1FC03',
  },
  {
    id: 'arcticBlue',
    name: 'Arctic Sky & Crystal',
    description: 'Cool arctic crystal blues with a translucent glass sheen.',
    primaryColor: '#96E5FF',
    ballColor: '#96E5FF',
  },
];

const BG_GRADIENTS = [
  'radial-gradient(circle at center, #ffffff 0%, #ecefff 35%, #c2d1ff 100%)',
  'radial-gradient(circle at center, #ffffff 0%, #fbffe5 38%, #e8ff9c 100%)',
  'radial-gradient(circle at center, #ffffff 0%, #fff0f1 38%, #ffd1d5 100%)',
];

export const ComingSoonPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controlRef = useRef({ progress: 0, started: false });
  const mousePosRef = useRef({ x: 99, y: 99, isDown: false });

  const [selectedPaletteId, setSelectedPaletteId] = useState('roseGold');
  const [ballColor, setBallColor] = useState('#2F69FF');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bgStage, setBgStage] = useState(0);

  const [sceneReady, setSceneReady] = useState(false);
  const [loaderPct, setLoaderPct] = useState(0);
  const [loaderLeaving, setLoaderLeaving] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // Pointer tracking
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mousePosRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mousePosRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onDown = () => {
      mousePosRef.current.isDown = true;
    };
    const onUp = () => {
      mousePosRef.current.isDown = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  // Scroll progress & background stage
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const vh = window.innerHeight || 1;
        const progress = window.scrollY / vh;
        controlRef.current.progress = progress;
        const stage = progress > 1.55 ? 2 : progress > 0.7 ? 1 : 0;
        setBgStage((prev) => (prev !== stage ? stage : prev));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Reveal observer
  useEffect(() => {
    const els = document.querySelectorAll('.cs-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const delay = parseFloat(el.dataset.delay || '0');
            el.style.transitionDelay = `${delay}s`;
            el.classList.add('opacity-100', 'translate-y-0', 'blur-0');
            el.classList.remove('opacity-0', 'translate-y-[42px]', 'blur-[8px]');
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.45 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Pre-roll loader
  useEffect(() => {
    if (revealed) return;
    let value = 0;
    let done = false;
    let lastTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      if (done) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!sceneReady) {
        value += (92 - value) * 1.7 * dt;
      } else {
        value += (100 - value) * 6 * dt;
        if (value >= 99.4) value = 100;
      }

      setLoaderPct(Math.min(100, Math.round(value)));

      if (value >= 99.9 && sceneReady) {
        done = true;
        setTimeout(() => {
          setLoaderLeaving(true);
          setTimeout(() => {
            controlRef.current.started = true;
            setRevealed(true);
          }, 520);
        }, 140);
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sceneReady, revealed]);

  // Three.js WebGL Gravity Field
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 11);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // 2D Canvas physics fallback when WebGL is disabled or unavailable
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setSceneReady(true);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = container.clientWidth;
      let h = container.clientHeight;
      const resize2D = () => {
        w = container.clientWidth || window.innerWidth;
        h = container.clientHeight || window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize2D();

      const heroPalette =
        ballColor.toLowerCase() === '#e1fc03'
          ? ['#FBFFE2', '#EFFE69', '#E1FC03', '#B1E200']
          : ballColor.toLowerCase() === '#ffc5c2'
            ? ['#FFF5F4', '#FFECEB', '#FFA6B3', '#FF4D6D']
            : ballColor.toLowerCase() === '#96e5ff'
              ? ['#F0F9FF', '#C9F1FF', '#96E5FF', '#2BA5FF']
              : ['#ECEFFF', '#A8C1FF', '#2F69FF', '#0A33BF'];
      const limePalette = ['#FBFFE2', '#EFFE69', '#E1FC03', '#B1E200'];
      const pinkPalette = ['#FFF5F4', '#FFECEB', '#FFA6B3', '#FF4D6D'];

      const hexToRgb = (hex: string) => {
        const clean = hex.replace('#', '');
        const num = parseInt(clean, 16);
        return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
      };
      const lerpRgb = (a: number[], b: number[], t: number) => [
        Math.round(a[0] + (b[0] - a[0]) * t),
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t),
      ];

      const count2D = window.innerWidth < 768 ? 48 : 80;
      const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
      const smoothstep = (a: number, b: number, x: number) => {
        const t = clamp01((x - a) / (b - a));
        return t * t * (3 - 2 * t);
      };
      const inHeart2D = (x: number, y: number) => {
        const a = x * x + y * y - 1;
        return a * a * a - x * x * y * y * y <= 0;
      };

      const balls2D = Array.from({ length: count2D }, (_, i) => {
        const baseR = (Math.random() < 0.3 ? 18 + Math.random() * 10 : Math.random() < 0.8 ? 28 + Math.random() * 14 : 44 + Math.random() * 16);
        let hx = 0;
        let hy = 0;
        let tries = 0;
        do {
          hx = (Math.random() * 2 - 1) * 1.25;
          hy = Math.random() * 2.55 - 1.4;
          tries++;
        } while (!inHeart2D(hx, hy) && tries < 60);
        const angle = Math.random() * Math.PI * 2;
        return {
          id: i,
          r: baseR,
          roleIdx: i % 4,
          isGlass: Math.random() < 0.22,
          x: w / 2 + Math.cos(angle) * Math.max(w, h) * 0.9,
          y: h / 2 + Math.sin(angle) * Math.max(w, h) * 0.7,
          vx: 0,
          vy: 0,
          hx,
          hy,
        };
      });

      let raf2D = 0;
      let started2D = false;
      const startTime = performance.now();
      setSceneReady(true);

      const render2D = (now: number) => {
        raf2D = requestAnimationFrame(render2D);
        const t = (now - startTime) / 1000;
        if (controlRef.current.started && !started2D) {
          started2D = true;
        }
        if (!started2D) return;

        const progress = controlRef.current.progress;
        const heroF = 1 - smoothstep(0.3, 0.8, progress);
        const dropRaw = smoothstep(0.4, 0.95, progress);
        const flyF = smoothstep(2.7, 3.45, progress);
        const shapeF = smoothstep(1.4, 2.05, progress) * (1 - smoothstep(2.55, 3.0, progress));
        const dropF = dropRaw * (1 - smoothstep(1.25, 1.75, progress));
        const bLime = smoothstep(0.55, 1.05, progress);
        const bPink = smoothstep(1.4, 1.95, progress);

        const mp = mousePosRef.current;
        const mx = ((mp.x + 1) / 2) * w;
        const my = ((1 - mp.y) / 2) * h;
        const mouseActive = Math.abs(mp.x) < 0.99 || Math.abs(mp.y) < 0.99;

        const S = Math.min(w * 0.26, h * 0.25);
        ctx.clearRect(0, 0, w, h);

        for (const b of balls2D) {
          if (heroF > 0.01) {
            b.vx += Math.sin(t * 0.6 + b.id * 1.5) * 0.14 * heroF;
            b.vy += Math.cos(t * 0.7 + b.id * 1.2) * 0.14 * heroF;
            b.vx += (w / 2 - b.x) * 0.008 * heroF;
            b.vy += (h * 0.48 - b.y) * 0.015 * heroF;
          }
          if (dropF > 0.01) {
            b.vy += 0.55 * dropF;
          }
          if (shapeF > 0.01) {
            const tx = w / 2 + b.hx * S;
            const ty = h * 0.5 - (b.hy + 0.12) * S;
            b.vx += (tx - b.x) * 0.08 * shapeF;
            b.vy += (ty - b.y) * 0.08 * shapeF;
          }
          if (flyF > 0.01) {
            b.vx += (b.x - w / 2) * 0.04 * flyF;
            b.vy += (b.y - h / 2) * 0.04 * flyF;
          }
          if (mouseActive) {
            const dx = b.x - mx;
            const dy = b.y - my;
            const dist = Math.hypot(dx, dy);
            const repelR = mp.isDown ? 220 : 160;
            if (dist < repelR && dist > 0.5) {
              const push = (1 - dist / repelR) * (mp.isDown ? 4.5 : 2.6);
              b.vx += (dx / dist) * push;
              b.vy += (dy / dist) * push;
            }
          }

          b.vx *= 0.92;
          b.vy *= 0.92;
          b.x += b.vx;
          b.y += b.vy;

          if (flyF < 0.5) {
            if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.4; }
            if (b.x + b.r > w) { b.x = w - b.r; b.vx *= -0.4; }
            if (b.y - b.r < 0) { b.y = b.r; b.vy *= -0.4; }
            if (b.y + b.r > h) { b.y = h - b.r; b.vy *= -(0.35 + 0.35 * dropF); }
          }

          const c0 = hexToRgb(heroPalette[b.roleIdx]);
          const c1 = hexToRgb(limePalette[b.roleIdx]);
          const c2 = hexToRgb(pinkPalette[b.roleIdx]);
          const rgb = lerpRgb(lerpRgb(c0, c1, bLime), c2, bPink);
          const alpha = clamp01((1 - flyF * 0.95) * (b.isGlass ? 0.65 : 0.95));
          const rDraw = b.r * (1 + flyF * 0.7) * (1 - 0.35 * shapeF);

          const grad = ctx.createRadialGradient(
            b.x - rDraw * 0.32,
            b.y - rDraw * 0.32,
            rDraw * 0.08,
            b.x,
            b.y,
            rDraw
          );
          grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          grad.addColorStop(0.45, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`);
          grad.addColorStop(1, `rgba(${Math.max(0, rgb[0] - 45)}, ${Math.max(0, rgb[1] - 45)}, ${Math.max(0, rgb[2] - 45)}, ${alpha})`);

          ctx.beginPath();
          ctx.arc(b.x, b.y, rDraw, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      };

      const ro2D = new ResizeObserver(resize2D);
      ro2D.observe(container);
      raf2D = requestAnimationFrame(render2D);
      return () => {
        cancelAnimationFrame(raf2D);
        ro2D.disconnect();
      };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const hemiLight = new THREE.HemisphereLight(0xffffff, new THREE.Color(ballColor), 1.6);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(-6, 10, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.radius = 12.0;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.25);
    rimLight.position.set(8, 7, -8);
    scene.add(rimLight);

    const frontLight = new THREE.DirectionalLight(0xffffff, 0.4);
    frontLight.position.set(0, 0, 11);
    scene.add(frontLight);

    const sideBounceLight = new THREE.DirectionalLight(0xffffff, 0.3);
    sideBounceLight.position.set(-9, -2, 4);
    scene.add(sideBounceLight);

    let viewportWidth = 10;
    let viewportHeight = 6;
    const updateFrustumBounds = () => {
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      viewportHeight = 2 * Math.tan(fovRad / 2) * camera.position.z;
      viewportWidth = viewportHeight * (container.clientWidth / container.clientHeight);
    };
    updateFrustumBounds();

    const isMobile = window.innerWidth < 768;
    const ballCount = isMobile ? 54 : 96;

    const getDynamicColors = (baseColor: string) => {
      const hex = baseColor.toLowerCase();
      if (hex === '#e1fc03') {
        return {
          pastel: new THREE.Color('#FBFFE2'),
          light: new THREE.Color('#EFFE69'),
          medium: new THREE.Color('#E1FC03'),
          deep: new THREE.Color('#B1E200'),
          glass: new THREE.Color('#DCFF32'),
        };
      } else if (hex === '#ffc5c2' || hex === '#ffa19e') {
        return {
          pastel: new THREE.Color('#FFF5F4'),
          light: new THREE.Color('#FFECEB'),
          medium: new THREE.Color('#FFA6B3'),
          deep: new THREE.Color('#FF4D6D'),
          glass: new THREE.Color('#FFA6B3'),
        };
      } else if (hex === '#96e5ff') {
        return {
          pastel: new THREE.Color('#F0F9FF'),
          light: new THREE.Color('#C9F1FF'),
          medium: new THREE.Color('#96E5FF'),
          deep: new THREE.Color('#2BA5FF'),
          glass: new THREE.Color('#98E4FF'),
        };
      } else if (hex === '#2f69ff') {
        return {
          pastel: new THREE.Color('#ECEFFF'),
          light: new THREE.Color('#A8C1FF'),
          medium: new THREE.Color('#2F69FF'),
          deep: new THREE.Color('#0A33BF'),
          glass: new THREE.Color('#4D80FF'),
        };
      }
      const c = new THREE.Color(baseColor);
      return {
        pastel: c.clone().offsetHSL(0, -0.15, 0.25),
        light: c.clone().offsetHSL(0, -0.05, 0.12),
        medium: c.clone(),
        deep: c.clone().offsetHSL(0.01, 0.1, -0.12),
        glass: c.clone(),
      };
    };

    const palette = getDynamicColors(ballColor);
    const palHero = palette;
    const palLime = getDynamicColors('#E1FC03');
    const palPink = getDynamicColors('#FFC5C2');
    const ROLES = ['pastel', 'light', 'medium', 'deep', 'glass'] as const;
    const curPal = {
      pastel: new THREE.Color(),
      light: new THREE.Color(),
      medium: new THREE.Color(),
      deep: new THREE.Color(),
      glass: new THREE.Color(),
    };

    const sphereGeometry = new THREE.SphereGeometry(1, 48, 48);
    type Ball = {
      id: number;
      radius: number;
      mass: number;
      position: THREE.Vector3;
      velocity: THREE.Vector3;
      meshGroup: THREE.Group;
      sphere: THREE.Mesh;
      material: THREE.MeshPhysicalMaterial;
      role: (typeof ROLES)[number];
      isGlass: boolean;
      visualScale: number;
      shapeTarget: THREE.Vector3;
    };
    const balls: Ball[] = [];

    for (let i = 0; i < ballCount; i++) {
      let radius = 0.33;
      const rand = Math.random();
      if (rand < 0.3) radius = 0.27 + Math.random() * 0.12;
      else if (rand < 0.8) radius = 0.42 + Math.random() * 0.18;
      else radius = 0.66 + Math.random() * 0.21;

      const mass = Math.pow(radius, 3);
      let chosenColor = palette.medium;
      let sphereMat: THREE.MeshPhysicalMaterial;
      let role: (typeof ROLES)[number] = 'medium';
      const isGlass = Math.random() < 0.22;

      if (isGlass) {
        sphereMat = new THREE.MeshPhysicalMaterial({
          color: palette.glass,
          roughness: 0.08,
          metalness: 0.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          transmission: 0.95,
          ior: 1.485,
          thickness: 2.2,
          specularColor: new THREE.Color('#ffffff'),
          specularIntensity: 1.0,
          attenuationColor: palette.pastel,
          attenuationDistance: 1.0,
          emissive: palette.glass,
          emissiveIntensity: 0.12,
          transparent: true,
        });
        role = 'glass';
      } else {
        const colorRand = Math.random();
        if (colorRand < 0.25) {
          chosenColor = palette.pastel;
          role = 'pastel';
        } else if (colorRand < 0.55) {
          chosenColor = palette.light;
          role = 'light';
        } else if (colorRand < 0.85) {
          chosenColor = palette.medium;
          role = 'medium';
        } else {
          chosenColor = palette.deep;
          role = 'deep';
        }

        sphereMat = new THREE.MeshPhysicalMaterial({
          color: chosenColor,
          roughness: 0.44,
          metalness: 0.0,
          clearcoat: 0.24,
          clearcoatRoughness: 0.35,
          emissive: chosenColor,
          emissiveIntensity: 0.08,
          transparent: true,
        });
      }

      const group = new THREE.Group();
      const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMat);
      sphereMesh.scale.setScalar(radius);
      sphereMesh.castShadow = true;
      sphereMesh.receiveShadow = true;
      group.add(sphereMesh);
      scene.add(group);

      balls.push({
        id: i,
        radius,
        mass,
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        meshGroup: group,
        sphere: sphereMesh,
        material: sphereMat,
        role,
        isGlass,
        visualScale: radius,
        shapeTarget: new THREE.Vector3(),
      });
    }

    const meanRadius = balls.reduce((sum, b) => sum + b.radius, 0) / balls.length;
    let shapeScale = 1;

    const inHeart = (x: number, y: number) => {
      const a = x * x + y * y - 1;
      return a * a * a - x * x * y * y * y <= 0;
    };
    const assignHeartTargets = () => {
      const S = Math.min(viewportWidth * 0.3, viewportHeight * 0.27);
      const baseCY = -viewportHeight * 0.03;
      shapeScale = Math.max(0.3, Math.min(1, ((S * 0.45) / 2.3) / meanRadius));
      for (let i = 0; i < balls.length; i++) {
        let x = 0,
          y = 0,
          tries = 0;
        do {
          x = (Math.random() * 2 - 1) * 1.25;
          y = Math.random() * 2.55 - 1.4;
          tries++;
        } while (!inHeart(x, y) && tries < 60);
        balls[i].shapeTarget.set(
          x * S,
          (y + 0.12) * S + baseCY,
          (Math.random() - 0.5) * 0.35
        );
      }
    };
    assignHeartTargets();

    const scatterFar = (withInwardVelocity: boolean) => {
      const R = Math.max(viewportWidth, viewportHeight) * 1.5;
      for (const b of balls) {
        const a = Math.random() * Math.PI * 2;
        const px = Math.cos(a) * R * 1.25;
        const py = Math.sin(a) * R * 0.85;
        const pz = (Math.random() - 0.5) * 4;
        b.position.set(px, py, pz);
        b.meshGroup.position.copy(b.position);
        if (withInwardVelocity) {
          b.velocity.set(-px, -py, -pz).normalize().multiplyScalar(0.08 + Math.random() * 0.05);
        } else {
          b.velocity.set(0, 0, 0);
        }
      }
    };
    scatterFar(false);

    const params = {
      rebound: -0.3,
      mouseRepelForce: 0.05,
      mouseRepelRadius: 4.4,
      centerAttractForce: 0.0035,
      bounciness: 0.02,
    };

    const mouseProjVec = new THREE.Vector3();
    const mouseWorld3D = new THREE.Vector3();
    const updateMouse3D = () => {
      const mp = mousePosRef.current;
      mouseProjVec.set(mp.x, mp.y, 0.5);
      mouseProjVec.unproject(camera);
      const dir = mouseProjVec.sub(camera.position).normalize();
      const distance = -camera.position.z / dir.z;
      mouseWorld3D.copy(camera.position).add(dir.multiplyScalar(distance));
    };

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smoothstep = (a: number, b: number, x: number) => {
      const t = clamp01((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    let animationFrameId = 0;
    const clock = new THREE.Clock();
    let localStarted = false;
    let entranceStart = 0;
    let reportedReady = false;

    const diffVec = new THREE.Vector3();
    const collideDiff = new THREE.Vector3();
    const relVel = new THREE.Vector3();
    const deltaPos = new THREE.Vector3();
    const rotAxis = new THREE.Vector3();
    const prevMouseWorld = new THREE.Vector3();
    let mouseSpeed = 0;

    const simulateAndRender = () => {
      animationFrameId = requestAnimationFrame(simulateAndRender);
      const time = clock.getElapsedTime();
      clock.getDelta();
      updateMouse3D();

      const ctrl = controlRef.current;
      if (ctrl.started && !localStarted) {
        localStarted = true;
        entranceStart = time;
        scatterFar(true);
      }

      if (!localStarted) {
        renderer.render(scene, camera);
        if (!reportedReady) {
          reportedReady = true;
          setSceneReady(true);
        }
        return;
      }

      const progress = ctrl.progress;
      const heroF = 1 - smoothstep(0.3, 0.8, progress);
      const dropRaw = smoothstep(0.4, 0.95, progress);
      const flyF = smoothstep(2.7, 3.45, progress);
      const shapeF = smoothstep(1.4, 2.05, progress) * (1 - smoothstep(2.55, 3.0, progress));
      const dropF = dropRaw * (1 - smoothstep(1.25, 1.75, progress));

      const bLime = smoothstep(0.55, 1.05, progress);
      const bPink = smoothstep(1.4, 1.95, progress);
      for (const role of ROLES) {
        curPal[role].copy(palHero[role]).lerp(palLime[role], bLime).lerp(palPink[role], bPink);
      }
      hemiLight.groundColor.copy(curPal.medium);

      const entranceT = easeOutCubic(clamp01((time - entranceStart) / 2.2));
      const attractionBoost = lerp(7.5, 1, entranceT);

      const mp = mousePosRef.current;
      const isMouseInteracting = Math.abs(mp.x) < 0.99 || Math.abs(mp.y) < 0.99;
      mouseSpeed = isMouseInteracting ? mouseWorld3D.distanceTo(prevMouseWorld) : 0;
      if (mouseSpeed > 3) mouseSpeed = 3;
      prevMouseWorld.copy(mouseWorld3D);

      let damping = 0.91;
      damping = lerp(damping, 0.992, dropF);
      damping = lerp(damping, 0.9, shapeF);
      damping = lerp(damping, 0.985, flyF);

      const camZ = camera.position.z;
      const clusterActive = Math.max(heroF, entranceT < 1 ? 1 : 0);

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (heroF > 0.01) {
          b.velocity.x += Math.sin(time * 0.4 + b.id * 1.5) * 0.0004 * b.radius * heroF;
          b.velocity.y += Math.cos(time * 0.5 + b.id * 1.2) * 0.0004 * b.radius * heroF;
          b.velocity.z += Math.sin(time * 0.35 + b.id) * 0.0001 * heroF;
        }

        const clusterStrength = params.centerAttractForce * attractionBoost * clusterActive;
        if (clusterStrength > 0.00001) {
          b.velocity.x += (0 - b.position.x) * clusterStrength * 0.38;
          b.velocity.y += (0 - b.position.y) * clusterStrength * 1.85;
          b.velocity.z += (0 - b.position.z) * clusterStrength * 1.8;
        }

        if (dropF > 0.001) b.velocity.y -= 0.011 * dropF;

        if (shapeF > 0.001) {
          const k = 0.06 * shapeF;
          b.velocity.x += (b.shapeTarget.x - b.position.x) * k;
          b.velocity.y += (b.shapeTarget.y - b.position.y) * k;
          b.velocity.z += (b.shapeTarget.z - b.position.z) * k;
        }

        if (flyF > 0.001) {
          const stagger = (b.id * 0.6180339887) % 1;
          const local = smoothstep(stagger * 0.55, stagger * 0.55 + 0.45, flyF);
          b.velocity.z += 0.05 * local;
          b.velocity.x += b.position.x * 0.006 * local;
          b.velocity.y += b.position.y * 0.006 * local;
        }

        if (isMouseInteracting) {
          diffVec.subVectors(b.position, mouseWorld3D);
          const rawDist = diffVec.length();
          const down = mp.isDown;
          const activeRepelRadius = down ? params.mouseRepelRadius * 1.4 : params.mouseRepelRadius;
          const activeRepelForce = down ? params.mouseRepelForce * 1.7 : params.mouseRepelForce;
          if (rawDist < activeRepelRadius && rawDist > 0.0001) {
            const ratio = rawDist / activeRepelRadius;
            const smoothFactor = 1.0 - ratio * ratio * (3.0 - 2.0 * ratio);
            const speedBoost = 1 + mouseSpeed * 3.2;
            const push = smoothFactor * activeRepelForce * speedBoost;
            diffVec.normalize();
            diffVec.z *= 0.12;
            diffVec.normalize();
            b.velocity.addScaledVector(diffVec, push);
          }
        }

        b.velocity.multiplyScalar(damping);
        b.position.addScaledVector(b.velocity, 1);

        const c = b.isGlass ? curPal.glass : curPal[b.role];
        b.material.color.copy(c);
        b.material.emissive.copy(c);
        b.material.opacity =
          flyF > 0.001 ? 1 - smoothstep(camZ - 2.6, camZ - 0.3, b.position.z) : 1;

        const targetVis = b.radius * (1 - (1 - shapeScale) * shapeF);
        b.visualScale += (targetVis - b.visualScale) * 0.12;
        b.sphere.scale.setScalar(b.visualScale);
      }

      const collideScale = 0.28 * (1 - 0.93 * shapeF) * (1 - flyF);
      for (let step = 0; step < 4; step++) {
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const b1 = balls[i];
            const b2 = balls[j];
            collideDiff.subVectors(b2.position, b1.position);
            const dist = collideDiff.length();
            const minDist = b1.visualScale + b2.visualScale;
            if (dist < minDist && dist > 0.001) {
              const overlap = minDist - dist;
              collideDiff.multiplyScalar(1 / dist);
              const totalMass = b1.mass + b2.mass;
              b1.position.addScaledVector(collideDiff, -overlap * (b2.mass / totalMass) * collideScale);
              b2.position.addScaledVector(collideDiff, overlap * (b1.mass / totalMass) * collideScale);
              relVel.subVectors(b2.velocity, b1.velocity);
              const velAlongNormal = relVel.dot(collideDiff);
              if (velAlongNormal < -0.0001) {
                const impulse =
                  (-(1 + params.bounciness) * velAlongNormal) / (1 / b1.mass + 1 / b2.mass);
                b1.velocity.addScaledVector(collideDiff, -impulse / b1.mass);
                b2.velocity.addScaledVector(collideDiff, impulse / b2.mass);
              }
            }
          }
        }
      }

      const xBound = viewportWidth / 2 - 0.2;
      const topY = viewportHeight / 2 - 0.05;
      const floorY = -viewportHeight / 2 + 0.05;
      const zBound = 2.0;
      const restitution = 0.3 + 0.35 * dropF;
      const contain = flyF < 0.5;
      const zContain = flyF < 0.02;

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        const r = b.visualScale;
        if (contain) {
          if (b.position.x < -xBound - r) {
            b.position.x = -xBound - r;
            b.velocity.x *= params.rebound;
          } else if (b.position.x > xBound + r) {
            b.position.x = xBound + r;
            b.velocity.x *= params.rebound;
          }
          if (b.position.y - r < floorY) {
            b.position.y = floorY + r;
            if (b.velocity.y < 0) b.velocity.y = -b.velocity.y * restitution;
            if (dropF > 0.3) {
              b.velocity.x *= 0.86;
              b.velocity.z *= 0.86;
            }
          }
          if (b.position.y + r > topY) {
            b.position.y = topY - r;
            if (b.velocity.y > 0) b.velocity.y *= params.rebound;
          }
        }
        if (zContain) {
          if (b.position.z < -zBound) {
            b.position.z = -zBound;
            b.velocity.z *= params.rebound;
          } else if (b.position.z > zBound) {
            b.position.z = zBound;
            b.velocity.z *= params.rebound;
          }
        }

        deltaPos.copy(b.position).sub(b.meshGroup.position);
        if (deltaPos.lengthSq() > 0.000001) {
          rotAxis.set(deltaPos.y, -deltaPos.x, 0).normalize();
          b.meshGroup.rotateOnWorldAxis(rotAxis, (deltaPos.length() / b.radius) * 0.95);
        }
        b.meshGroup.position.copy(b.position);
      }

      renderer.render(scene, camera);
      if (!reportedReady) {
        reportedReady = true;
        setSceneReady(true);
      }
    };

    simulateAndRender();

    const handleResize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      updateFrustumBounds();
      assignHeartTargets();
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      ro.disconnect();
      sphereGeometry.dispose();
      for (const b of balls) {
        b.material.dispose();
        scene.remove(b.meshGroup);
      }
      renderer.dispose();
    };
  }, [ballColor]);

  return (
    <div className="relative min-h-screen w-full bg-[#f7fafc] text-[#1a1a1a] selection:bg-[#0E2AC5] selection:text-white">
      {/* Fixed Gradient Layer */}
      <div
        className="fixed inset-0 z-0 transition-[background] duration-[1200ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
        style={{ background: BG_GRADIENTS[bgStage] }}
      />

      {/* WebGL Canvas */}
      <div ref={containerRef} className="fixed inset-0 z-[1] pointer-events-none">
        <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
      </div>

      {/* Pre-roll Loader */}
      <div
        className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-[26px] transition-opacity duration-[550ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${
          loaderLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{
          background: 'radial-gradient(circle at 50% 42%, #ffffff 0%, #eef2ff 45%, #dbe4ff 100%)',
        }}
      >
        <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#6b7bb5]">
          {loaderPct < 100 ? 'Calibrating gravity field' : 'Entering orbit'}
        </div>
        <div className="w-[clamp(180px,32vw,280px)] h-[2px] bg-[#0e2ac5]/15 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              width: `${loaderPct}%`,
              background: 'linear-gradient(90deg, #5175ff 0%, #0e2ac5 100%)',
              boxShadow: '0 0 14px rgba(47,105,255,0.55)',
            }}
          />
        </div>
        <div className="font-mono text-[11px] tracking-[0.1em] text-[#0e2ac5] font-bold tabular-nums">
          {String(loaderPct).padStart(3, '0')}%
        </div>
      </div>

      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-30 h-20 md:h-24 px-6 md:px-12 flex items-center justify-between pointer-events-none transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          revealed ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
        }`}
      >
        <a
          href="#sec-hero"
          className="pointer-events-auto font-black text-lg md:text-xl tracking-[0.25em] text-neutral-950"
        >
          COMING SOON
        </a>
        <div className="pointer-events-auto flex items-center gap-2.5 md:gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Studio Controls"
            className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-white/40 bg-white/20 backdrop-blur-xl flex items-center justify-center text-neutral-950 hover:bg-white/30 transition cursor-pointer"
            style={{
              boxShadow: 'inset 0 1.5px 2px rgba(255,255,255,0.7), 0 8px 30px rgba(0,0,0,0.04)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="21" x2="14" y1="4" y2="4" /><line x1="10" x2="3" y1="4" y2="4" />
              <line x1="21" x2="12" y1="12" y2="12" /><line x1="8" x2="3" y1="12" y2="12" />
              <line x1="21" x2="16" y1="20" y2="20" /><line x1="12" x2="3" y1="20" y2="20" />
            </svg>
          </button>
          <a
            href="#site-footer"
            className="group inline-flex items-center gap-3 pl-5 md:pl-6 pr-1.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xl border-t border-b border-white/85 text-neutral-950 text-[13px] md:text-[14px] font-medium"
            style={{
              boxShadow: 'inset 0 1.5px 2px rgba(255,255,255,0.7), 0 8px 30px rgba(0,0,0,0.04)',
            }}
          >
            <span>Stay updated</span>
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-105"
              style={{
                background: 'radial-gradient(circle at 50% 30%, #5175ff 0%, #0e2ac5 55%, #020b40 100%)',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </span>
          </a>
        </div>
      </header>

      {/* Main Scrolling Sections */}
      <main className="relative z-10 pointer-events-none">
        {/* Section 01: Hero */}
        <section
          id="sec-hero"
          className={`min-h-[100svh] flex items-end px-6 md:px-12 pb-12 md:pb-14 transition-opacity duration-[600ms] ${
            revealed ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="w-full flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="pointer-auto flex flex-col items-start gap-3.5">
              <div className="text-xs md:text-[14px] font-medium tracking-[0.05em] uppercase text-[#0E2AC5] mb-4 md:mb-6">
                [ Rebranding in progress ]
              </div>
              <h1 className="text-[2.6rem] leading-[0.95] sm:text-6xl md:text-[84px] md:leading-none font-medium tracking-tighter text-neutral-950">
                Something new is coming.
              </h1>
            </div>
            <div className="pointer-auto md:w-[270px]">
              <p className="text-[15px] font-medium leading-[1.35] text-neutral-900">
                We are evolving into a new name and digital identity. Same craft, sharper focus — launching soon.
              </p>
              <div className="mt-5 font-mono text-[10px] tracking-[0.18em] uppercase text-neutral-500">
                © 2026 — New identity arriving soon
              </div>
              <div className="hidden md:inline-flex items-center gap-2 mt-4 text-neutral-500 animate-pulse">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14" /><path d="m19 12-7 7-7-7" />
                </svg>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase">Scroll</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02: Physics */}
        <section id="sec-physics" className="min-h-[100svh] flex items-center pt-32 md:pt-40 pb-40 px-6 md:px-12">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-7 pointer-auto">
              <div className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] font-mono text-[11px] tracking-[0.25em] uppercase text-[#0E2AC5]/80">
                [ 02 — Transition ]
              </div>
              <h2
                data-delay="0.1"
                className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] mt-6 text-[2.6rem] leading-[1.0] sm:text-6xl md:text-[80px] md:leading-[0.92] font-medium tracking-tight text-neutral-950"
              >
                When structure<br />lets go.
              </h2>
              <p
                data-delay="0.2"
                className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] mt-8 max-w-lg text-[16px] md:text-[19px] leading-[1.55] text-neutral-700"
              >
                We are tearing down the old shell to rebuild something stronger. Every detail is
                being reimagined — cleaner engineering, sharper strategy, and a brand-new name.
              </p>
            </div>
            <div className="lg:col-span-5 lg:pt-3 pointer-auto">
              <div
                data-delay="0.25"
                className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col gap-3.5"
              >
                {[
                  { idx: '01', key: 'Status', val: 'Rebranding · In Progress', desc: 'New name & identity unveiling soon' },
                  { idx: '02', key: 'Engine', val: 'Full-Stack & Growth', desc: 'Web engineering, SEO & digital scale' },
                  { idx: '03', key: 'Launch', val: 'Arriving Shortly', desc: 'Stay tuned for the big reveal' },
                ].map((c) => (
                  <div
                    key={c.idx}
                    className="rounded-[1.4rem] p-[1px] bg-gradient-to-b from-white/80 via-white/30 to-white/10 shadow-[0_14px_40px_-12px_rgba(14,42,197,0.18)] hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="relative rounded-[1.35rem] bg-white/25 backdrop-blur-xl px-6 py-5 overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/90 to-transparent" />
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-neutral-400">
                          {c.idx} · {c.key}
                        </div>
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            background: 'radial-gradient(circle at 35% 30%, #5175ff, #0e2ac5)',
                            boxShadow: '0 0 8px rgba(47,105,255,0.6)',
                          }}
                        />
                      </div>
                      <div className="text-[18px] font-semibold text-neutral-950">{c.val}</div>
                      <div className="mt-1 text-[13px] text-neutral-500">{c.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: Form */}
        <section id="sec-form" className="min-h-[100svh] flex flex-col justify-between py-36 md:py-44 px-6 md:px-12">
          <div className="pointer-auto">
            <div className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] font-mono text-[11px] tracking-[0.25em] uppercase text-[#0E2AC5]/80">
              [ 03 — Form ]
            </div>
            <h2
              data-delay="0.1"
              className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] mt-6 max-w-2xl text-[2.6rem] leading-[1.0] sm:text-6xl md:text-[80px] md:leading-[0.92] font-medium tracking-tight text-neutral-950"
            >
              Chaos, then form.
            </h2>
          </div>
          <div className="self-end max-w-sm text-left md:text-right pointer-auto">
            <p
              data-delay="0.15"
              className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] text-[16px] md:text-[19px] leading-[1.55] text-neutral-700"
            >
              Out of the transition, a new identity takes shape. Move your cursor through the field
              and watch it ripple, scatter, and recover.
            </p>
            <div
              data-delay="0.28"
              className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] mt-7 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/55 bg-white/35 backdrop-blur-md text-neutral-700 font-mono text-[10px] uppercase tracking-[0.2em]"
            >
              <span>Swipe through it</span>
            </div>
          </div>
        </section>

        {/* Section 04: Release */}
        <section id="sec-release" className="min-h-[100svh] flex flex-col items-center justify-center text-center py-36 md:py-44 px-6 md:px-12">
          <div className="max-w-3xl pointer-auto">
            <div className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] font-mono text-[11px] tracking-[0.25em] uppercase text-[#0E2AC5]/80">
              [ 04 — Release ]
            </div>
            <h2
              data-delay="0.12"
              className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] mt-7 text-[2.8rem] leading-[1.0] sm:text-7xl md:text-[88px] md:leading-[0.92] font-medium tracking-tight text-neutral-950"
            >
              New name.<br />Same gravity.
            </h2>
            <p
              data-delay="0.24"
              className="cs-reveal opacity-0 translate-y-[42px] blur-[8px] transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)] mt-8 mx-auto max-w-md text-[16px] md:text-[19px] leading-[1.55] text-neutral-700"
            >
              Something new is coming. Until the reveal, we are still open for select client
              projects and collaborations.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="site-footer"
        className="relative z-10 bg-neutral-950 text-white rounded-t-[2.5rem] md:rounded-t-[4rem] overflow-hidden"
      >
        <div
          className="absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full blur-2xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #2f69ff66 0%, transparent 65%)' }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-[32rem] h-[32rem] rounded-full blur-2xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #5175ff44 0%, transparent 65%)' }}
        />

        <div className="border-b border-white/10 py-5 overflow-hidden">
          <div className="inline-flex items-center whitespace-nowrap text-[clamp(28px,6vw,64px)] font-medium text-white/90 animate-[marquee_26s_linear_infinite]">
            {['Something new is coming', 'Rebranding soon', 'Less noise', 'More gravity', 'Something new is coming', 'Rebranding soon', 'Less noise', 'More gravity'].map((w, i) => (
              <React.Fragment key={i}>
                <span className="px-8">{w}</span>
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#2f69ff]" />
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="relative px-6 md:px-12 pt-16 md:pt-24 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
            <div className="lg:col-span-7">
              <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-white/40">
                [ Let's collaborate ]
              </div>
              <h2 className="mt-5 text-4xl md:text-6xl font-medium leading-[0.95]">
                Have an idea<br />while we rebrand?
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right" />
          </div>

          <div className="mt-20 pt-7 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-black text-base tracking-[0.22em]">COMING SOON</span>
              <span className="w-2 h-2 rounded-full bg-[#2f69ff]" />
              <span className="font-mono text-[11px] text-white/40">
                © 2026 — New brand launching soon.
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Studio Controls Drawer */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-40 bg-neutral-950/20 backdrop-blur-sm transition-opacity duration-300 ${
          drawerOpen ? 'opacity-40 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        className={`fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[420px] bg-white/95 backdrop-blur-xl border-l border-neutral-100 p-8 flex flex-col justify-between transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between">
            <div className="font-black text-sm tracking-[0.2em] uppercase text-neutral-950">
              Studio Controls
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-950 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <p className="mt-5 font-mono text-xs italic text-neutral-400 leading-relaxed">
            Set the hero sphere palette. As you scroll, the scene morphs to volt-lime, then rose-pink as the heart assembles.
          </p>
          <div className="mt-7 mb-3 font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-600">
            Hero Palette Shaders
          </div>
          <div className="flex flex-col gap-2.5">
            {PALETTES.map((p) => {
              const selected = p.id === selectedPaletteId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPaletteId(p.id);
                    setBallColor(p.ballColor);
                  }}
                  className={`w-full text-left rounded-xl border p-4 transition cursor-pointer ${
                    selected
                      ? 'bg-neutral-950 text-white border-neutral-950 scale-[1.02]'
                      : 'bg-white text-neutral-950 border-neutral-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{p.name}</span>
                    <span
                      className="w-3 h-3 rounded-full border border-black/10"
                      style={{ background: p.primaryColor }}
                    />
                  </div>
                  <div className="mt-1.5 text-[10px] opacity-70">{p.description}</div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="pt-5 border-t border-neutral-100">
          <div className="flex justify-between font-mono text-[9px] text-neutral-400 mb-1.5">
            <span>RENDER ENGINE</span>
            <span>THREE.JS WEBGL</span>
          </div>
          <div className="flex justify-between font-mono text-[9px] text-neutral-400">
            <span>DYNAMICS SOLVER</span>
            <span>3D COLLISION VERLET</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedPaletteId('roseGold');
              setBallColor('#2F69FF');
            }}
            className="mt-3 w-full py-2.5 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 font-mono text-[10px] tracking-[0.15em] uppercase text-neutral-600 cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>
      </aside>
    </div>
  );
};
