import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type LightingPreset = 'studio' | 'piter' | 'emerald';

interface EmeraldRing3DProps {
  lightingPreset: LightingPreset;
  zoomTarget: 'full' | 'emerald';
  celebrating?: boolean;
}

/**
 * Generates a high-contrast equirectangular studio HDRI texture (DataTexture)
 * with razor-sharp softbox strips and dark velvet contrast for realistic gold & diamond reflections.
 */
function createStudioEquirectTexture(): THREE.DataTexture {
  const width = 512;
  const height = 256;
  const data = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    const v = y / height; // 0 = bottom, 1 = top
    const phi = v * Math.PI;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const theta = u * Math.PI * 2;

      // Base dark velvet studio
      let r = 8;
      let g = 8;
      let b = 12;

      // Overhead crisp white softbox arc
      if (v > 0.68 && v < 0.86 && Math.sin(theta * 2) > -0.3) {
        const edge = Math.sin(((v - 0.68) / 0.18) * Math.PI);
        r += 245 * edge;
        g += 238 * edge;
        b += 230 * edge;
      }

      // Warm rose-champagne side light (left)
      if (u > 0.12 && u < 0.28 && v > 0.32 && v < 0.72) {
        const falloff = Math.sin(((u - 0.12) / 0.16) * Math.PI) * Math.sin(((v - 0.32) / 0.4) * Math.PI);
        r += 255 * falloff;
        g += 198 * falloff;
        b += 165 * falloff;
      }

      // Crisp cool-blue/white diamond-fire strip (right)
      if (u > 0.64 && u < 0.78 && v > 0.35 && v < 0.78) {
        const falloff = Math.sin(((u - 0.64) / 0.14) * Math.PI) * Math.sin(((v - 0.35) / 0.43) * Math.PI);
        r += 225 * falloff;
        g += 242 * falloff;
        b += 255 * falloff;
      }

      // Subtle emerald bounce from lower hemisphere
      if (v < 0.28) {
        const bounce = Math.sin((phi / (0.28 * Math.PI)) * Math.PI) * 0.25;
        r += 10 * bounce;
        g += 75 * bounce;
        b += 52 * bounce;
      }

      // Sharp pinpoint specular stars for diamond scintillation
      const starNoise = Math.sin(x * 1.7 + y * 2.3) * Math.cos(x * 0.9 - y * 1.9);
      if (starNoise > 0.985 && v > 0.3) {
        r = 255;
        g = 255;
        b = 255;
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.min(255, Math.round(r));
      data[idx + 1] = Math.min(255, Math.round(g));
      data[idx + 2] = Math.min(255, Math.round(b));
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a crisp 4-point starburst glint sprite texture for realistic diamond & emerald sparkle.
 */
function createStarburstTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft core glow
  const rad = ctx.createRadialGradient(c, c, 0, c, c, c * 0.45);
  rad.addColorStop(0, 'rgba(255,255,255,1)');
  rad.addColorStop(0.22, 'rgba(255,255,255,0.65)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // 4-point sharp flare
  const drawRay = (angle: number, len: number, width: number) => {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, width, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawRay(0, c * 0.92, 1.8);
  drawRay(Math.PI / 2, c * 0.92, 1.8);
  drawRay(Math.PI / 4, c * 0.45, 1.0);
  drawRay(-Math.PI / 4, c * 0.45, 1.0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sweeps a sleek comfort-fit jewelry cross-section along a 3D curve.
 */
function createSweptJewelryBand(
  curve: THREE.Curve<THREE.Vector3>,
  segments: number,
  radialSegments: number,
  widthFn: (t: number) => number,
  thicknessFn: (t: number) => number
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const radial = new THREE.Vector3(p.x, p.y, 0);
    const dirRadial = radial.lengthSq() > 0.01 ? radial.normalize() : frames.normals[i];
    const tangent = curve.getTangentAt(t);
    const crossSide = new THREE.Vector3().crossVectors(tangent, dirRadial);
    const dirSide = crossSide.lengthSq() > 0.001 ? crossSide.normalize() : frames.binormals[i];

    const halfW = widthFn(t) * 0.5;
    const halfT = thicknessFn(t) * 0.5;

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cosV = Math.cos(v);
      const sinV = Math.sin(v);
      const rx = Math.sign(cosV) * Math.pow(Math.abs(cosV), 0.76) * halfT;
      const rz = Math.sign(sinV) * Math.pow(Math.abs(sinV), 0.76) * halfW;

      const vertex = new THREE.Vector3()
        .copy(p)
        .addScaledVector(dirRadial, rx)
        .addScaledVector(dirSide, rz);

      positions.push(vertex.x, vertex.y, vertex.z);

      const n = new THREE.Vector3()
        .addScaledVector(dirRadial, cosV)
        .addScaledVector(dirSide, sinV)
        .normalize();
      normals.push(n.x, n.y, n.z);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createBrilliantGemGeometry(radius: number, height: number): THREE.BufferGeometry {
  const segments = 16;
  const tableRadius = radius * 0.56;
  const crownHeight = height * 0.32;
  const girdleHalf = height * 0.045;
  const pavilionDepth = height * 0.635;

  const positions: number[] = [];
  const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };

  const tableCenter = new THREE.Vector3(0, crownHeight + girdleHalf, 0);
  const culet = new THREE.Vector3(0, -(pavilionDepth + girdleHalf), 0);

  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;

    const t0 = new THREE.Vector3(Math.cos(a0) * tableRadius, crownHeight + girdleHalf, Math.sin(a0) * tableRadius);
    const t1 = new THREE.Vector3(Math.cos(a1) * tableRadius, crownHeight + girdleHalf, Math.sin(a1) * tableRadius);
    const gTop0 = new THREE.Vector3(Math.cos(a0) * radius, girdleHalf, Math.sin(a0) * radius);
    const gTop1 = new THREE.Vector3(Math.cos(a1) * radius, girdleHalf, Math.sin(a1) * radius);
    const gBot0 = new THREE.Vector3(Math.cos(a0) * radius, -girdleHalf, Math.sin(a0) * radius);
    const gBot1 = new THREE.Vector3(Math.cos(a1) * radius, -girdleHalf, Math.sin(a1) * radius);

    pushTri(tableCenter, t1, t0);
    pushTri(t0, t1, gTop1);
    pushTri(t0, gTop1, gTop0);
    pushTri(gTop0, gTop1, gBot1);
    pushTri(gTop0, gBot1, gBot0);
    pushTri(gBot0, gBot1, culet);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}

export const EmeraldRing3D: React.FC<EmeraldRing3DProps> = ({
  lightingPreset,
  zoomTarget,
  celebrating = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lightsRef = useRef<{
    key: THREE.SpotLight;
    fill: THREE.PointLight;
    rim: THREE.PointLight;
  } | null>(null);
  const cameraTargetRef = useRef<{
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(0.32, 1.55, 3.65),
    lookAt: new THREE.Vector3(0, 0.14, 0),
    active: false,
  });
  const aspectRef = useRef(1);
  const celebratingRef = useRef(celebrating);
  celebratingRef.current = celebrating;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;
    aspectRef.current = width / height;

    const scene = new THREE.Scene();

    const baseZ = aspectRef.current < 0.9 ? 4.4 : 3.65;
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0.32, 1.55, baseZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.1,
      0.25,
      0.96
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Equirectangular HDRI studio reflections
    const envTexture = createStudioEquirectTexture();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromEquirectangular(envTexture);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.target.set(0, 0.14, 0);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.85;

    const onControlStart = () => {
      cameraTargetRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    const keyLight = new THREE.SpotLight(0xfff4e6, 48, 20, Math.PI / 5, 0.55, 1.2);
    keyLight.position.set(3.2, 4.8, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0xf6cfba, 15, 15);
    fillLight.position.set(-3.5, 2.0, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x10b981, 16, 15);
    rimLight.position.set(0.4, -2.2, -3.2);
    scene.add(rimLight);

    lightsRef.current = { key: keyLight, fill: fillLight, rim: rimLight };

    // === RING GROUP (Exact anatomy from reference photo) ===
    const ringGroup = new THREE.Group();
    ringGroup.rotation.x = 0.14;
    ringGroup.rotation.z = -0.05;
    scene.add(ringGroup);

    // 585 Red/Rose Gold (warm copper-gold tone from photo)
    const roseGoldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e2926f'),
      metalness: 1.0,
      roughness: 0.085,
      clearcoat: 0.5,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.7,
    });

    // Rhodium-plated white gold pavé channels
    const whiteGoldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f7f8fc'),
      metalness: 1.0,
      roughness: 0.06,
      clearcoat: 0.55,
      envMapIntensity: 1.9,
    });

    // Natural Colombian-tone Emeralds (zero emissive glow — pure mineral refraction & crisp facets)
    const emeraldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#046b42'),
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
      metalness: 0.14,
      roughness: 0.012,
      transmission: 0.52,
      ior: 1.58,
      thickness: 0.85,
      attenuationColor: new THREE.Color('#01331e'),
      attenuationDistance: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      flatShading: true,
      envMapIntensity: 2.9,
    });

    // Brilliant white diamonds (zero hazy glow — pure crisp facet flashes)
    const diamondMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
      metalness: 0.12,
      roughness: 0.008,
      transmission: 0.9,
      ior: 2.417,
      thickness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      flatShading: true,
      envMapIntensity: 3.6,
    });

    const R = 1.0;

    // 1. Lower continuous shank (from -142 deg to +142 deg around bottom)
    const shankPts: THREE.Vector3[] = [];
    const shankSteps = 64;
    for (let i = 0; i <= shankSteps; i++) {
      const angle = THREE.MathUtils.degToRad(40 + (i / shankSteps) * 280);
      const x = Math.sin(angle) * R;
      const y = Math.cos(angle) * R;
      shankPts.push(new THREE.Vector3(x, y, 0));
    }
    const shankCurve = new THREE.CatmullRomCurve3(shankPts);
    const shankGeom = createSweptJewelryBand(
      shankCurve,
      96,
      18,
      (t) => 0.108 - Math.sin(t * Math.PI) * 0.016,
      (t) => 0.066 - Math.sin(t * Math.PI) * 0.008
    );
    ringGroup.add(new THREE.Mesh(shankGeom, roseGoldMat));

    // Sparkle glint sprites list for dynamic view-dependent twinkling
    const starburstTex = createStarburstTexture();
    const glints: { sprite: THREE.Sprite; basePos: THREE.Vector3; phase: number; baseScale: number }[] = [];

    const addGlint = (pos: THREE.Vector3, scale: number, phase: number) => {
      const mat = new THREE.SpriteMaterial({
        map: starburstTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(pos);
      sprite.scale.set(scale, scale, 1);
      ringGroup.add(sprite);
      glints.push({ sprite, basePos: pos.clone(), phase, baseScale: scale });
    };

    // 2. Open-loop split shoulders + S-curve white-gold diamond pavé rails (matching the photo!)
    // Photo shows: on each side, the rose gold splits into an open teardrop loop at the shoulder,
    // while the white-gold diamond pavé sweeps in an S-curve framing the 3 diagonal emeralds.
    const buildSplitWave = (sign: 1 | -1) => {
      // Smooth outer rose-gold shoulder arm curving around to embrace the side emerald
      const goldPts: THREE.Vector3[] = [];
      const pavePts: THREE.Vector3[] = [];
      const steps = 44;

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = THREE.MathUtils.lerp(
          THREE.MathUtils.degToRad(40 * sign),
          THREE.MathUtils.degToRad(-28 * sign),
          t
        );
        const arch = Math.sin(t * Math.PI) * 0.055;
        const rLocal = R + 0.01 + arch;
        const x = Math.sin(angle) * rLocal;
        const y = Math.cos(angle) * rLocal;

        // Open teardrop loop split at the shoulder (t ~ 0..0.35), then sweeping in S-curve
        const zPave = sign * (0.22 * Math.sin(t * Math.PI * 0.92) + 0.06 * Math.cos(t * Math.PI * 1.4));
        const zGold = sign * (-0.08 * Math.sin(t * Math.PI * 1.1));

        pavePts.push(new THREE.Vector3(x, y + 0.015, zPave));
        goldPts.push(new THREE.Vector3(x, y - 0.008, zGold));
      }

      const goldCurve = new THREE.CatmullRomCurve3(goldPts);
      const goldGeom = createSweptJewelryBand(
        goldCurve,
        64,
        14,
        (t) => 0.064 * (1 - 0.25 * t),
        (t) => 0.052 * (1 - 0.2 * t)
      );
      ringGroup.add(new THREE.Mesh(goldGeom, roseGoldMat));

      const paveCurve = new THREE.CatmullRomCurve3(pavePts);
      const paveGeom = createSweptJewelryBand(
        paveCurve,
        72,
        14,
        (t) => 0.056 * (0.85 + 0.25 * Math.sin(t * Math.PI)),
        () => 0.042
      );
      ringGroup.add(new THREE.Mesh(paveGeom, whiteGoldMat));

      const diamondGeom = createBrilliantGemGeometry(0.022, 0.02);
      const beadGeom = new THREE.SphereGeometry(0.009, 8, 8);
      const diamondCount = 15;

      for (let d = 1; d < diamondCount; d++) {
        const u = d / diamondCount;
        const pos = paveCurve.getPointAt(u);
        const normal = new THREE.Vector3(pos.x, pos.y, pos.z * 0.35).normalize();

        const diamond = new THREE.Mesh(diamondGeom, diamondMat);
        diamond.position.copy(pos).addScaledVector(normal, 0.024);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
        diamond.quaternion.copy(q);
        diamond.rotateY(d * 0.6);
        ringGroup.add(diamond);

        // Add subtle glint to every 3rd diamond
        if (d % 3 === 1) {
          addGlint(diamond.position.clone().addScaledVector(normal, 0.02), 0.16, d * 1.3 + sign);
        }

        if (d < diamondCount - 1) {
          const midPos = paveCurve.getPointAt((d + 0.5) / diamondCount);
          const midNorm = new THREE.Vector3(midPos.x, midPos.y, midPos.z * 0.35).normalize();
          const bead = new THREE.Mesh(beadGeom, whiteGoldMat);
          bead.position.copy(midPos).addScaledVector(midNorm, 0.025);
          ringGroup.add(bead);
        }
      }
    };

    buildSplitWave(1);
    buildSplitWave(-1);

    // 3. Three Emeralds on the exact diagonal line from the photo + 4 rose-gold prongs each
    const addEmeraldWithProngs = (
      position: THREE.Vector3,
      radius: number,
      height: number,
      tiltZ: number,
      tiltX: number
    ) => {
      const stoneGroup = new THREE.Group();
      stoneGroup.position.copy(position);
      stoneGroup.rotation.set(tiltX, 0, tiltZ);

      const gemGeom = createBrilliantGemGeometry(radius, height);
      const gemMesh = new THREE.Mesh(gemGeom, emeraldMat);
      stoneGroup.add(gemMesh);

      const colletGeom = new THREE.TorusGeometry(radius * 0.74, 0.013, 12, 28);
      const colletMesh = new THREE.Mesh(colletGeom, roseGoldMat);
      colletMesh.rotation.x = Math.PI / 2;
      colletMesh.position.y = -height * 0.24;
      stoneGroup.add(colletMesh);

      const prongBaseGeom = new THREE.CylinderGeometry(0.01, 0.016, height * 0.58, 10);
      const prongTipGeom = new THREE.SphereGeometry(0.011, 10, 10);

      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const prong = new THREE.Group();
        const shaft = new THREE.Mesh(prongBaseGeom, roseGoldMat);
        const tip = new THREE.Mesh(prongTipGeom, roseGoldMat);
        tip.position.y = height * 0.29;
        prong.add(shaft, tip);

        prong.position.set(
          Math.cos(a) * (radius * 0.94),
          height * 0.02,
          Math.sin(a) * (radius * 0.94)
        );
        prong.rotation.z = -Math.cos(a) * 0.24;
        prong.rotation.x = Math.sin(a) * 0.24;
        stoneGroup.add(prong);
      }

      ringGroup.add(stoneGroup);
    };

    // Center Emerald
    addEmeraldWithProngs(new THREE.Vector3(0, R + 0.055, 0), 0.195, 0.19, 0, 0);
    addGlint(new THREE.Vector3(0.04, R + 0.16, 0.04), 0.26, 0.5);

    // Side Emeralds (diagonal tucked into the S-waves)
    addEmeraldWithProngs(new THREE.Vector3(-0.265, R + 0.012, 0.095), 0.112, 0.125, 0.24, 0.09);
    addEmeraldWithProngs(new THREE.Vector3(0.265, R + 0.012, -0.095), 0.112, 0.125, -0.24, -0.09);

    // 4. Floating luxury particles
    const particleCount = 85;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color('#f2b89b'),
      new THREE.Color('#10b981'),
      new THREE.Color('#ffffff'),
    ];

    for (let i = 0; i < particleCount; i++) {
      const r = 1.65 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.cos(phi) + 0.2;
      pPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeom.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.022,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      ringGroup.position.y = Math.sin(elapsed * 1.1) * 0.025;
      particles.rotation.y = elapsed * 0.035;

      // Subtle glint only at sharpest light angle (no hazy sprites)
      for (const g of glints) {
        const pulse = Math.pow(Math.max(0, Math.sin(elapsed * 2.1 + g.phase + camera.position.x * 1.5)), 12);
        (g.sprite.material as THREE.SpriteMaterial).opacity = pulse * 0.38;
        const s = g.baseScale * (0.5 + pulse * 0.45);
        g.sprite.scale.set(s, s, 1);
      }

      controls.autoRotateSpeed = celebratingRef.current ? 2.2 : 0.82;

      if (cameraTargetRef.current.active) {
        camera.position.lerp(cameraTargetRef.current.pos, 0.06);
        controls.target.lerp(cameraTargetRef.current.lookAt, 0.06);
        if (camera.position.distanceTo(cameraTargetRef.current.pos) < 0.02) {
          cameraTargetRef.current.active = false;
        }
      }

      controls.update();
      composer.render();
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      aspectRef.current = w / h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      composer.dispose();
      envTexture.dispose();
      envRT.dispose();
      starburstTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const lights = lightsRef.current;
    if (!lights) return;

    if (lightingPreset === 'studio') {
      lights.key.color.set('#fff4e6');
      lights.key.intensity = 48;
      lights.fill.color.set('#f6cfba');
      lights.fill.intensity = 15;
      lights.rim.color.set('#10b981');
      lights.rim.intensity = 16;
    } else if (lightingPreset === 'piter') {
      lights.key.color.set('#dbeafe');
      lights.key.intensity = 42;
      lights.fill.color.set('#f59e0b');
      lights.fill.intensity = 16;
      lights.rim.color.set('#a78bfa');
      lights.rim.intensity = 20;
    } else if (lightingPreset === 'emerald') {
      lights.key.color.set('#d1fae5');
      lights.key.intensity = 46;
      lights.fill.color.set('#10b981');
      lights.fill.intensity = 24;
      lights.rim.color.set('#e2926f');
      lights.rim.intensity = 20;
    }
  }, [lightingPreset]);

  useEffect(() => {
    const isNarrow = aspectRef.current < 0.9;
    if (zoomTarget === 'emerald') {
      cameraTargetRef.current = {
        pos: new THREE.Vector3(0.2, 1.56, isNarrow ? 2.15 : 1.72),
        lookAt: new THREE.Vector3(0, 1.0, 0),
        active: true,
      };
    } else {
      cameraTargetRef.current = {
        pos: new THREE.Vector3(0.32, 1.55, isNarrow ? 4.4 : 3.65),
        lookAt: new THREE.Vector3(0, 0.14, 0),
        active: true,
      };
    }
  }, [zoomTarget]);

  return <div ref={containerRef} className="ring-canvas-host" />;
};
