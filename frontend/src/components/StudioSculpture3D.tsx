import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from './ShaderBackdrop';

interface StudioSculpture3DProps {
  accentHex?: string;
  label: string;
}

const _tmpVec = new THREE.Vector3();

function createBrushedBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 112 + Math.floor(Math.sin(y * 0.45) * 14 + (y % 5) * 3);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Interactive Three.js PBR 3D Studio Monolith showcasing Atlas's architectural craft:
 * Composite 9-part procedural THREE.Group (beveled extruded emblem frame, titanium plinth,
 * vermilion accent rings, precision struts, core prism, orbital halo) with RoomEnvironment
 * reflections, warm/cool lighting rig, horizon fog, and software-WebGL pacing.
 */
export function StudioSculpture3D({ accentHex = '#FF3D00', label }: StudioSculpture3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [explode, setExplode] = useState(0);
  const [preset, setPreset] = useState<'studio' | 'top' | 'detail'>('studio');
  const [dockOpen, setDockOpen] = useState(true);

  const explodeRef = useRef(0);
  const presetRef = useRef<'studio' | 'top' | 'detail'>('studio');

  useEffect(() => {
    explodeRef.current = explode;
  }, [explode]);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width || 600));
    const height = Math.max(1, Math.floor(rect.height || 320));

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x0b0b0f;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.065);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 2.1, 6.2);

    // Warm key directional light + cool sky/ground HemisphereLight fill
    const hemiLight = new THREE.HemisphereLight(0xa7c4ff, 0x1a1514, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.4);
    keyLight.position.set(4.5, 6.5, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(accentHex), 1.6);
    rimLight.position.set(-4.5, 2.8, -3.5);
    scene.add(rimLight);

    // Shared procedural textures & materials with >= 0.25 roughness delta across parts
    const brushedBump = createBrushedBumpTexture();
    const shadowTex = createContactShadowTexture();

    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x16161b,
      metalness: 0.88,
      roughness: 0.22,
      bumpMap: brushedBump,
      bumpScale: 0.015,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    });

    const matteSlateMat = new THREE.MeshStandardMaterial({
      color: 0x24242b,
      metalness: 0.18,
      roughness: 0.78,
    });

    const accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentHex),
      emissive: new THREE.Color(accentHex),
      emissiveIntensity: 0.28,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 0.85,
    });

    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: 0xc8cbd2,
      metalness: 0.94,
      roughness: 0.26,
      bumpMap: brushedBump,
      bumpScale: 0.01,
    });

    // Ground studio floor + soft radial contact shadow
    const floorGeo = new THREE.CircleGeometry(14, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d11,
      roughness: 0.88,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    const contactGeo = new THREE.PlaneGeometry(3.8, 3.8);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    });
    const contactShadow = new THREE.Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.02;
    scene.add(contactShadow);

    // Composite 9-part Procedural Atlas Emblem Monolith (pivoted bottom-center at y = 0)
    const sculpture = new THREE.Group();
    sculpture.position.set(0, 0, 0);
    scene.add(sculpture);

    // 1. Stepped architectural plinth base (LatheGeometry)
    const plinthPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.18, 0),
      new THREE.Vector2(1.14, 0.14),
      new THREE.Vector2(0.95, 0.18),
      new THREE.Vector2(0.92, 0.32),
      new THREE.Vector2(0, 0.32),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPoints, 48);
    const plinth = new THREE.Mesh(plinthGeo, matteSlateMat);
    plinth.castShadow = !isSoftwareGl;
    plinth.receiveShadow = !isSoftwareGl;
    sculpture.add(plinth);

    // 2. Accent base collar ring
    const collarGeo = new THREE.TorusGeometry(0.96, 0.028, 16, 48);
    const collar = new THREE.Mesh(collarGeo, accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.24;
    sculpture.add(collar);

    // 3. Beveled ExtrudeGeometry Atlas outer square ring
    const outerShape = new THREE.Shape();
    outerShape.moveTo(-0.88, -0.88);
    outerShape.lineTo(0.88, -0.88);
    outerShape.lineTo(0.88, 0.88);
    outerShape.lineTo(-0.88, 0.88);
    outerShape.closePath();

    const innerHole = new THREE.Path();
    innerHole.moveTo(-0.56, -0.56);
    innerHole.lineTo(0.56, -0.56);
    innerHole.lineTo(0.56, 0.56);
    innerHole.lineTo(-0.56, 0.56);
    innerHole.closePath();
    outerShape.holes.push(innerHole);

    const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    frameGeo.center();
    const emblemFrame = new THREE.Mesh(frameGeo, obsidianMat);
    emblemFrame.position.y = 1.62;
    emblemFrame.castShadow = !isSoftwareGl;
    sculpture.add(emblemFrame);

    // 4-7. Four diagonal Atlas corner prongs (beveled struts)
    const prongGeo = new THREE.BoxGeometry(0.14, 0.52, 0.14);
    const prongs: THREE.Mesh[] = [];
    const corners: [number, number, number][] = [
      [-0.86, 2.48, Math.PI / 4],
      [0.86, 2.48, -Math.PI / 4],
      [-0.86, 0.76, -Math.PI / 4],
      [0.86, 0.76, Math.PI / 4],
    ];
    corners.forEach(([cx, cy, rotZ]) => {
      const prong = new THREE.Mesh(prongGeo, brushedSteelMat);
      prong.position.set(cx, cy, 0);
      prong.rotation.z = rotZ;
      prong.castShadow = !isSoftwareGl;
      sculpture.add(prong);
      prongs.push(prong);
    });

    // 8. Suspended faceted core monolith inside the emblem
    const coreGeo = new THREE.OctahedronGeometry(0.42, 0);
    const coreMesh = new THREE.Mesh(coreGeo, accentMat);
    coreMesh.position.y = 1.62;
    coreMesh.castShadow = !isSoftwareGl;
    sculpture.add(coreMesh);

    // 9. Orbital precision ring around the core
    const orbitGeo = new THREE.TorusGeometry(1.18, 0.018, 14, 64);
    const orbitRing = new THREE.Mesh(orbitGeo, brushedSteelMat);
    orbitRing.position.y = 1.62;
    orbitRing.rotation.x = Math.PI / 2.6;
    sculpture.add(orbitRing);

    // Pointer drag yaw/pitch with exponential damping
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetYaw = 0.4;
    let currentYaw = 0.4;
    let targetPitch = 0.12;
    let currentPitch = 0.12;
    let currentExplode = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetYaw += (e.clientX - prevX) * 0.008;
      targetPitch = THREE.MathUtils.clamp(targetPitch + (e.clientY - prevY) * 0.005, -0.35, 0.55);
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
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
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 90);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      if (!dragging) {
        targetYaw += dt * 0.35;
      }

      const damp = 1 - Math.exp(-6.5 * dt);
      currentYaw += (targetYaw - currentYaw) * damp;
      currentPitch += (targetPitch - currentPitch) * damp;
      currentExplode += (explodeRef.current - currentExplode) * damp;

      sculpture.rotation.y = currentYaw;
      sculpture.rotation.x = currentPitch * 0.35;

      // Exploded inspection kinematics
      emblemFrame.position.z = currentExplode * 0.45;
      coreMesh.position.z = -currentExplode * 0.35;
      coreMesh.rotation.y += dt * 0.85;
      coreMesh.rotation.x = Math.sin(now * 0.0012) * 0.25;
      orbitRing.rotation.z -= dt * 0.4;
      orbitRing.scale.setScalar(1 + currentExplode * 0.18);

      corners.forEach(([cx, cy], idx) => {
        const p = prongs[idx];
        const factor = 1 + currentExplode * 0.32;
        p.position.x = cx * factor;
        p.position.y = 1.62 + (cy - 1.62) * factor;
      });

      // Camera preset damping
      if (presetRef.current === 'top') {
        _tmpVec.set(0, 5.2, 3.2);
      } else if (presetRef.current === 'detail') {
        _tmpVec.set(1.6, 1.9, 3.8);
      } else {
        _tmpVec.set(0, 2.05, 5.8);
      }
      camera.position.lerp(_tmpVec, damp);
      camera.lookAt(0, 1.45, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const onResize = () => {
      if (!container || disposed) return;
      const r = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(r.width));
      const h = Math.max(1, Math.floor(r.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);

      [floorGeo, contactGeo, plinthGeo, collarGeo, frameGeo, prongGeo, coreGeo, orbitGeo].forEach((g) =>
        g.dispose()
      );
      [obsidianMat, matteSlateMat, accentMat, brushedSteelMat, floorMat, contactMat].forEach((m) =>
        m.dispose()
      );
      brushedBump.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [accentHex]);

  return (
    <div className="relative w-full h-[320px] rounded-xl overflow-hidden border border-white/10 bg-[#0B0B0F]">
      <div
        ref={mountRef}
        data-testid="studio-sculpture-3d"
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D architectural emblem for ${label}`}
      />

      {/* Minimal top-left static spec label */}
      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded bg-[#0A0A0D]/85 border border-white/10 text-[11px] text-white/75">
        Drag to inspect · 3D Studio Emblem
      </div>

      {/* Compact collapsible bottom control dock (solid rgba surface, no backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center max-w-[94%]">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="px-3 py-1 rounded-t-md bg-[#141418]/95 border border-b-0 border-white/10 text-[11px] text-white/70 hover:text-white transition-colors cursor-pointer"
        >
          {dockOpen ? 'Hide Controls' : 'Show Controls'}
        </button>

        {dockOpen && (
          <div className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-lg bg-[#141418]/95 border border-white/10 text-xs">
            <label className="flex items-center gap-2 text-white/75 whitespace-nowrap">
              <span>Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-20 accent-[#FF3D00] cursor-pointer"
              />
            </label>
            <div className="h-3.5 w-px bg-white/15" />
            <div className="flex items-center gap-1">
              {(['studio', 'detail', 'top'] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setPreset(view)}
                  className={`px-2.5 py-1 rounded text-[11px] capitalize transition-colors cursor-pointer ${
                    preset === view
                      ? 'bg-[#FF3D00] text-white font-medium'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
