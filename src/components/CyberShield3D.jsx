import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ShieldHalf, Cpu, Radar, Lock } from "lucide-react";

function createSoftGlowTexture(innerColor, outerColor) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, outerColor);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createCyberCircuitTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#060d1f";
  ctx.fillRect(0, 0, size, size);

  // Fine cyber hex/grid lines
  ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
  ctx.lineWidth = 1.2;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Concentric radar arcs
  ctx.strokeStyle = "rgba(96, 165, 250, 0.35)";
  ctx.lineWidth = 1.6;
  for (let r = 64; r <= 224; r += 54) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glowing node intersections
  for (let x = step * 2; x < size; x += step * 3) {
    for (let y = step * 2; y < size; y += step * 3) {
      ctx.fillStyle = "rgba(34, 211, 238, 0.55)";
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createStudioEnvTexture(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040711);

  const panelGeo = new THREE.PlaneGeometry(8, 8);
  const cyanPanel = new THREE.Mesh(
    panelGeo,
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
  );
  cyanPanel.position.set(5, 4, 4);
  cyanPanel.lookAt(0, 0, 0);
  envScene.add(cyanPanel);

  const violetPanel = new THREE.Mesh(
    panelGeo,
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, side: THREE.DoubleSide })
  );
  violetPanel.position.set(-5, -3, 3);
  violetPanel.lookAt(0, 0, 0);
  envScene.add(violetPanel);

  const bluePanel = new THREE.Mesh(
    panelGeo,
    new THREE.MeshBasicMaterial({ color: 0x3d7fff, side: THREE.DoubleSide })
  );
  bluePanel.position.set(0, 6, -4);
  bluePanel.lookAt(0, 0, 0);
  envScene.add(bluePanel);

  const renderTarget = pmrem.fromScene(envScene, 0.04);
  panelGeo.dispose();
  cyanPanel.material.dispose();
  violetPanel.material.dispose();
  bluePanel.material.dispose();
  pmrem.dispose();

  return renderTarget;
}

function buildShieldShape(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, 1.52 * scale);
  s.bezierCurveTo(0.58 * scale, 1.44 * scale, 1.02 * scale, 1.24 * scale, 1.24 * scale, 1.04 * scale);
  s.bezierCurveTo(1.28 * scale, 0.22 * scale, 1.06 * scale, -0.64 * scale, 0, -1.52 * scale);
  s.bezierCurveTo(-1.06 * scale, -0.64 * scale, -1.28 * scale, 0.22 * scale, -1.24 * scale, 1.04 * scale);
  s.bezierCurveTo(-1.02 * scale, 1.24 * scale, -0.58 * scale, 1.44 * scale, 0, 1.52 * scale);
  return s;
}

/**
 * Full-stage interactive Three.js 3D Cybersecurity Shield with reflections,
 * inner holographic circuit plate, neural defense core, orbital rings,
 * dynamic data node filaments, and pointer + scroll responsiveness.
 */
export default function CyberShield3D({ scrollProgress = 0 }) {
  const stageRef = useRef(null);
  const canvasHostRef = useRef(null);
  const scrollRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const stage = stageRef.current;
    const host = canvasHostRef.current;
    if (!stage || !host) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const width = host.clientWidth || 520;
    const height = host.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.85));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.setClearColor(0x000000, 0);
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTarget = createStudioEnvTexture(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.1);

    // Volumetric rim & core lights
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0x22d3ee, 7.5, 18);
    keyLight.position.set(2.8, 2.6, 3.8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x8b5cf6, 7.0, 18);
    rimLight.position.set(-3.1, -2.0, 2.6);
    scene.add(rimLight);

    const topSpot = new THREE.DirectionalLight(0x60a5fa, 2.2);
    topSpot.position.set(0, 4, 3);
    scene.add(topSpot);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Primary sculpted metallic shield chassis
    const outerShape = buildShieldShape(1.0);
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.07,
      bevelThickness: 0.07,
    });
    outerGeo.center();

    const outerMat = new THREE.MeshPhysicalMaterial({
      color: 0x091328,
      metalness: 0.86,
      roughness: 0.17,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.94,
    });
    const outerShield = new THREE.Mesh(outerGeo, outerMat);
    root.add(outerShield);

    const edgeGeo = new THREE.EdgesGeometry(outerGeo, 16);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.8,
    });
    const outerEdges = new THREE.LineSegments(edgeGeo, edgeMat);
    root.add(outerEdges);

    // 2. Inner holographic circuit shield layer
    const circuitTex = createCyberCircuitTexture();
    const innerShape = buildShieldShape(0.76);
    const innerGeo = new THREE.ShapeGeometry(innerShape, 24);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e2448,
      map: circuitTex,
      emissive: 0x1e40af,
      emissiveMap: circuitTex,
      emissiveIntensity: 0.9,
      metalness: 0.2,
      roughness: 0.2,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    });
    const innerPlate = new THREE.Mesh(innerGeo, innerMat);
    innerPlate.position.set(0, 0.03, 0.22);
    root.add(innerPlate);

    const innerRimGeo = new THREE.EdgesGeometry(innerGeo);
    const innerRimMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.85,
    });
    const innerRim = new THREE.LineSegments(innerRimGeo, innerRimMat);
    innerRim.position.copy(innerPlate.position);
    root.add(innerRim);

    // 3. Suspended 3D Neural Defense Core
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.08, 0.54);
    root.add(coreGroup);

    const icoGeo = new THREE.IcosahedronGeometry(0.42, 1);
    const icoMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.05,
      wireframe: true,
      transparent: true,
      opacity: 0.9,
    });
    const coreWire = new THREE.Mesh(icoGeo, icoMat);
    coreGroup.add(coreWire);

    const octGeo = new THREE.OctahedronGeometry(0.24, 0);
    const octMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      emissive: 0x6366f1,
      emissiveIntensity: 0.9,
      metalness: 0.35,
      roughness: 0.12,
      transparent: true,
      opacity: 0.9,
    });
    const coreGem = new THREE.Mesh(octGeo, octMat);
    coreGroup.add(coreGem);

    // 4. Orbital holographic rings
    const rings = [];
    const ringSpecs = [
      { radius: 1.92, tube: 0.014, color: 0x22d3ee, opacity: 0.62, rot: [Math.PI / 2.6, 0.28, 0], speed: 0.32 },
      { radius: 2.24, tube: 0.012, color: 0x8b5cf6, opacity: 0.5, rot: [-Math.PI / 3.1, 0.62, 0.15], speed: -0.24 },
      { radius: 2.52, tube: 0.009, color: 0x3d7fff, opacity: 0.36, rot: [0.35, -0.48, 0.1], speed: 0.18 },
    ];
    for (const spec of ringSpecs) {
      const rGeo = new THREE.TorusGeometry(spec.radius, spec.tube, 14, 108);
      const rMat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.rotation.set(...spec.rot);
      root.add(ring);
      rings.push({ mesh: ring, geo: rGeo, mat: rMat, speed: spec.speed });
    }

    // 5. Glowing orbiting data nodes + live filament lines to core
    const glowTex = createSoftGlowTexture("rgba(255,255,255,1)", "rgba(34,211,238,0.45)");
    const nodeCount = isMobile ? 5 : 7;
    const nodeGeo = new THREE.SphereGeometry(0.055, 14, 14);
    const dataNodes = [];

    const linePositions = new Float32Array(nodeCount * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
    });
    const filamentLines = new THREE.LineSegments(lineGeo, lineMat);
    root.add(filamentLines);

    for (let i = 0; i < nodeCount; i += 1) {
      const nMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x67e8f9 : 0xa78bfa,
      });
      const mesh = new THREE.Mesh(nodeGeo, nMat);
      const spriteMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: i % 2 === 0 ? 0x22d3ee : 0x8b5cf6,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Sprite(spriteMat);
      halo.scale.set(0.32, 0.32, 0.32);
      mesh.add(halo);
      root.add(mesh);

      dataNodes.push({
        mesh,
        mat: nMat,
        spriteMat,
        orbitRadius: 1.75 + (i % 3) * 0.32,
        speed: (0.42 + i * 0.08) * (i % 2 === 0 ? 1 : -1),
        phase: (i / nodeCount) * Math.PI * 2,
        tiltY: (i - nodeCount / 2) * 0.32,
      });
    }

    // 6. Soft bokeh ambient particles
    const particleCount = isMobile ? 48 : 95;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const a = (i / particleCount) * Math.PI * 2;
      const r = 1.65 + Math.random() * 1.85;
      pPositions[i * 3] = Math.cos(a) * r + (Math.random() - 0.5) * 0.9;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
      pPositions[i * 3 + 2] = Math.sin(a) * r * 0.75 - 0.4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      map: glowTex,
      color: 0x7dd3fc,
      size: 0.13,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particleCloud = new THREE.Points(pGeo, pMat);
    root.add(particleCloud);

    // Interactive pointer parallax
    const pointerTarget = { x: 0, y: 0 };
    function onPointerMove(e) {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTarget.y = nx * 0.38;
      pointerTarget.x = -ny * 0.25;
    }
    function onPointerLeave() {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    }
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);

    // Pause rendering when scrolled out of viewport
    let isVisible = true;
    const visObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visObserver.observe(stage);

    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const w = host.clientWidth || 520;
      const h = host.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(host);

    let animId = null;
    const clock = new THREE.Clock();

    function renderFrame() {
      const t = clock.getElapsedTime();
      const sp = scrollRef.current || 0;

      if (!prefersReduced && isVisible) {
        // Smooth mouse + idle + scroll motion
        const desiredY = pointerTarget.y + Math.sin(t * 0.55) * 0.2 + sp * 0.45;
        const desiredX = pointerTarget.x + Math.cos(t * 0.42) * 0.08 + sp * 0.18;
        root.rotation.y += (desiredY - root.rotation.y) * 0.06;
        root.rotation.x += (desiredX - root.rotation.x) * 0.06;
        root.position.y = Math.sin(t * 1.05) * 0.08 - sp * 0.25;

        coreWire.rotation.y = t * 0.72;
        coreWire.rotation.x = t * 0.42;
        coreGem.rotation.y = -t * 1.1;
        coreGem.rotation.z = t * 0.65;

        for (const r of rings) {
          r.mesh.rotation.z += r.speed * 0.012;
        }

        // Update orbiting data nodes & filament connections
        const posAttr = lineGeo.getAttribute("position");
        for (let i = 0; i < dataNodes.length; i += 1) {
          const n = dataNodes[i];
          const angle = n.phase + t * n.speed;
          const x = Math.cos(angle) * n.orbitRadius;
          const z = Math.sin(angle) * n.orbitRadius * 0.58;
          const y = Math.sin(angle * 1.4 + n.phase) * 0.72 + n.tiltY;
          n.mesh.position.set(x, y, z);

          posAttr.setXYZ(i * 2, coreGroup.position.x, coreGroup.position.y, coreGroup.position.z);
          posAttr.setXYZ(i * 2 + 1, x, y, z);
        }
        posAttr.needsUpdate = true;

        particleCloud.rotation.y = t * 0.07;
        circuitTex.offset.y = (t * 0.03) % 1;
      }

      if (isVisible || prefersReduced) {
        renderer.render(scene, camera);
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(renderFrame);
      }
    }

    renderFrame();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      visObserver.disconnect();
      resizeObserver.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);

      outerGeo.dispose();
      outerMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      innerRimGeo.dispose();
      innerRimMat.dispose();
      icoGeo.dispose();
      icoMat.dispose();
      octGeo.dispose();
      octMat.dispose();
      nodeGeo.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      circuitTex.dispose();
      glowTex.dispose();
      envTarget.dispose();
      for (const r of rings) {
        r.geo.dispose();
        r.mat.dispose();
      }
      for (const n of dataNodes) {
        n.mat.dispose();
        n.spriteMat.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={stageRef} className="relative flex w-full items-center justify-center">
      {/* Soft volumetric lighting behind the open 3D shield */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-cyanx/25 via-signal/20 to-cyber/30 blur-[90px] sm:h-[420px] sm:w-[420px]"
        aria-hidden="true"
      />

      {/* Open, borderless 3D stage */}
      <div className="relative h-[370px] w-full sm:h-[440px] lg:h-[520px]">
        {webglFailed ? (
          <div className="flex h-full flex-col items-center justify-center">
            <div className="flex h-36 w-36 items-center justify-center rounded-3xl border border-cyanx/35 bg-gradient-to-br from-cyanx/20 via-signal/15 to-cyber/20 shadow-glow">
              <ShieldHalf size={64} className="text-cyanx" />
            </div>
            <p className="mt-4 font-mono text-xs text-ink-dim">CyberMind 3D Defense Core</p>
          </div>
        ) : (
          <div
            ref={canvasHostRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            role="img"
            aria-label="Interactive 3D CyberMind AI holographic cybersecurity shield"
          />
        )}

        {/* Minimal floating holographic telemetry callouts in 3D space */}
        <div className="pointer-events-none absolute left-0 top-6 hidden rounded-xl border border-cyanx/25 bg-[#070D1D]/75 px-3 py-2 backdrop-blur-md shadow-glow-sm sm:block">
          <p className="flex items-center gap-1.5 font-mono text-[11px] text-cyanx">
            <Cpu size={12} aria-hidden="true" />
            ML Classifier Active
          </p>
          <p className="mt-0.5 text-[10px] text-ink-faint">TF-IDF + Logistic Regression</p>
        </div>

        <div className="pointer-events-none absolute bottom-10 right-0 hidden rounded-xl border border-cyber/30 bg-[#070D1D]/75 px-3 py-2 backdrop-blur-md sm:block">
          <p className="flex items-center gap-1.5 font-mono text-[11px] text-cyber">
            <Radar size={12} aria-hidden="true" />
            Heuristic Guard
          </p>
          <p className="mt-0.5 text-[10px] text-ink-faint">Social-Engineering Indicators</p>
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4 hidden items-center gap-1.5 rounded-full border border-line/80 bg-[#070D1D]/70 px-3 py-1 font-mono text-[10px] text-ink-dim backdrop-blur-md lg:inline-flex">
          <Lock size={11} className="text-signal-bright" aria-hidden="true" />
          Move cursor to inspect 3D shield
        </div>
      </div>
    </div>
  );
}
