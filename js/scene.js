import * as THREE from 'three';
import gsap from 'gsap';
import { DISCIPLINES, ABOUT_PORTAL_CARD } from './data.js?v=3.3';
import {
  hologramVertexShader,
  hologramFragmentShader,
  hologramParticlesVertexShader,
  hologramParticlesFragmentShader,
  frameArtVertexShader,
  frameArtFragmentShader,
  lightBeamVertexShader,
  lightBeamFragmentShader,
  ambientDustVertexShader,
  ambientDustFragmentShader,
  swipeParticlesVertexShader,
  swipeParticlesFragmentShader,
  uplinkParticlesVertexShader,
  uplinkParticlesFragmentShader,
  uplinkCoreVertexShader,
  uplinkCoreFragmentShader,
  flagHoloVertexShader,
  flagHoloFragmentShader
} from './shaders.js?v=3.1';

/**
 * Draws crisp high-DPI canvas textures for the 3 freestanding 3D Hologram Flags:
 * Germany (DE), United Kingdom (EN), and Portugal (PT with Armillary Sphere & Shield).
 */
function createFlagCanvas(lang) {
  const w = 512;
  const h = 340;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });

  if (lang === 'de') {
    ctx.fillStyle = '#111622';
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = '#d91f26';
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = '#f5b700';
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
  } else if (lang === 'en') {
    // Union Jack
    ctx.fillStyle = '#0c2d6e';
    ctx.fillRect(0, 0, w, h);

    // White diagonal saltire
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 64;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, h);
    ctx.moveTo(w, 0);
    ctx.lineTo(0, h);
    ctx.stroke();

    // Red diagonal saltire
    ctx.strokeStyle = '#cf142b';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, h);
    ctx.moveTo(w, 0);
    ctx.lineTo(0, h);
    ctx.stroke();

    // White St. George cross border
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(w / 2 - 48, 0, 96, h);
    ctx.fillRect(0, h / 2 - 48, w, 96);

    // Red St. George cross
    ctx.fillStyle = '#cf142b';
    ctx.fillRect(w / 2 - 28, 0, 56, h);
    ctx.fillRect(0, h / 2 - 28, w, 56);
  } else {
    // Portugal Flag (40% Green / 60% Red + Golden Armillary Sphere & Shield)
    const splitX = Math.round(w * 0.4);
    ctx.fillStyle = '#046a38';
    ctx.fillRect(0, 0, splitX, h);
    ctx.fillStyle = '#da291c';
    ctx.fillRect(splitX, 0, w - splitX, h);

    // Golden Armillary Sphere centered at (splitX, h / 2)
    const cx = splitX;
    const cy = h / 2;
    const r = 68;
    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Inner latitude/longitude & diagonal ecliptic rings of the Armillary Sphere
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.56, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.88, cy - r * 0.45);
    ctx.lineTo(cx + r * 0.88, cy + r * 0.45);
    ctx.stroke();

    // Outer Red Portuguese Shield (rounded bottom)
    ctx.fillStyle = '#da291c';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 36);
    ctx.lineTo(cx + 32, cy - 36);
    ctx.lineTo(cx + 32, cy + 8);
    ctx.quadraticCurveTo(cx + 32, cy + 40, cx, cy + 46);
    ctx.quadraticCurveTo(cx - 32, cy + 40, cx - 32, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 7 Golden Castles around red shield border
    ctx.fillStyle = '#facc15';
    [
      [-23, -27], [0, -27], [23, -27],
      [-23, -3], [23, -3],
      [-17, 22], [17, 22]
    ].forEach(([dx, dy]) => {
      ctx.fillRect(cx + dx - 3.5, cy + dy - 4, 7, 8);
    });

    // Inner White Shield
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cx - 17, cy - 19);
    ctx.lineTo(cx + 17, cy - 19);
    ctx.lineTo(cx + 17, cy + 6);
    ctx.quadraticCurveTo(cx + 17, cy + 25, cx, cy + 29);
    ctx.quadraticCurveTo(cx - 17, cy + 25, cx - 17, cy + 6);
    ctx.closePath();
    ctx.fill();

    // 5 Blue Quinas in cross formation
    ctx.fillStyle = '#0f3d91';
    [
      [0, -10], [-9, 2], [0, 2], [9, 2], [0, 15]
    ].forEach(([dx, dy]) => {
      ctx.fillRect(cx + dx - 3.2, cy + dy - 4.2, 6.4, 8.4);
    });
    ctx.restore();
  }

  return c;
}

/**
 * Builds a compact, freestanding, gently waving 3D Hologram Flag (DE / EN / PT)
 * with glowing orbital ring & interactive cursor force-field particles (ZERO box!).
 */
function build3DHologramFlag(lang, index) {
  const accentMap = {
    de: '#fbbf24',
    en: '#38bdf8',
    pt: '#34d399'
  };
  const secondaryMap = {
    de: '#38bdf8',
    en: '#f59e0b',
    pt: '#fbbf24'
  };

  const accentHex = accentMap[lang] || '#38bdf8';
  const secondaryHex = secondaryMap[lang] || '#f59e0b';

  const flagW = 1.54;
  const flagH = 1.02;

  const canvas = createFlagCanvas(lang);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const root = new THREE.Group();
  const sculptureGroup = new THREE.Group();

  const flagMat = new THREE.ShaderMaterial({
    vertexShader: flagHoloVertexShader,
    fragmentShader: flagHoloFragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTexture: { value: tex },
      uTime: { value: 0 },
      uPhase: { value: index * 1.9 },
      uOpacity: { value: 0.0 },
      uHover: { value: 0.0 },
      uAccent: { value: new THREE.Color(accentHex) }
    }
  });

  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(flagW, flagH, 24, 16), flagMat);
  flagMesh.renderOrder = 22;
  sculptureGroup.add(flagMesh);

  // Sample ~3,100 fine organic sand grains from the flag colors for cursor force-field!
  const sampleW = 68;
  const sampleH = 46;
  const sCvs = document.createElement('canvas');
  sCvs.width = sampleW;
  sCvs.height = sampleH;
  const sCtx = sCvs.getContext('2d', { willReadFrequently: true });
  sCtx.drawImage(canvas, 0, 0, sampleW, sampleH);
  const data = sCtx.getImageData(0, 0, sampleW, sampleH).data;

  const positions = [];
  const colors = [];
  const sizes = [];
  const randoms = [];

  for (let y = 0; y < sampleH; y++) {
    for (let x = 0; x < sampleW; x++) {
      const idx = (y * sampleW + x) * 4;
      const r = Math.min(1, data[idx] / 255 * 1.15 + 0.08);
      const g = Math.min(1, data[idx + 1] / 255 * 1.15 + 0.08);
      const b = Math.min(1, data[idx + 2] / 255 * 1.15 + 0.08);
      // Organic sub-pixel jitter breaks rigid grid -> genuine sand-grain feel!
      const px = ((x / (sampleW - 1)) - 0.5) * flagW + (Math.random() - 0.5) * 0.022;
      const py = (0.5 - (y / (sampleH - 1))) * flagH + (Math.random() - 0.5) * 0.022;
      const pz = (Math.random() - 0.5) * 0.16;
      positions.push(px, py, pz);
      colors.push(r, g, b);
      sizes.push(0.85 + Math.pow(Math.random(), 1.7) * 1.75);
      randoms.push(Math.random());
    }
  }

  const pCount = positions.length / 3;
  const homePos = new Float32Array(positions);
  const offsets = new Float32Array(pCount * 3);
  const velocities = new Float32Array(pCount * 3);
  const excites = new Float32Array(pCount);
  const swirlSigns = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) swirlSigns[i] = randoms[i] > 0.5 ? 1 : -1;

  const offsetAttr = new THREE.BufferAttribute(offsets, 3);
  offsetAttr.setUsage(THREE.DynamicDrawUsage);
  const exciteAttr = new THREE.BufferAttribute(excites, 1);
  exciteAttr.setUsage(THREE.DynamicDrawUsage);

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(homePos, 3));
  pGeo.setAttribute('aOffset', offsetAttr);
  pGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
  pGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  pGeo.setAttribute('aRandom', new THREE.Float32BufferAttribute(randoms, 1));
  pGeo.setAttribute('aExcite', exciteAttr);

  const pMat = new THREE.ShaderMaterial({
    vertexShader: uplinkParticlesVertexShader,
    fragmentShader: uplinkParticlesFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uDisperse: { value: 1.0 },
      uOpacity: { value: 0.0 },
      uHoverBoost: { value: 0.0 }
    }
  });

  const particlePoints = new THREE.Points(pGeo, pMat);
  particlePoints.frustumCulled = false;
  particlePoints.renderOrder = 24;
  sculptureGroup.add(particlePoints);

  root.add(sculptureGroup);

  // Subtle tilted orbital Stark calibration ring around each floating flag
  const makeRing = (radius, colorHex, opacity, dashed) => {
    const segs = 72;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = dashed
      ? new THREE.LineDashedMaterial({
          color: colorHex,
          dashSize: 0.11,
          gapSize: 0.08,
          transparent: true,
          opacity: 0
        })
      : new THREE.LineBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0
        });
    const line = new THREE.Line(geo, mat);
    if (dashed) line.computeLineDistances();
    line.userData.targetOpacity = opacity;
    return line;
  };

  const ringA = makeRing(1.06, accentHex, 0.42, false);
  ringA.rotation.set(0.45, 0.28, 0);
  const ringB = makeRing(1.22, secondaryHex, 0.28, true);
  ringB.rotation.set(-0.42, -0.25, 0.4);
  root.add(ringA, ringB);

  // Generous invisible click/hover hit target (paired with projected native touch button!)
  const hitMesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.32, 24),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.userData.bootLang = lang;
  root.add(hitMesh);

  return {
    lang,
    root,
    sculptureGroup,
    flagMat,
    ringA,
    ringB,
    hitMesh,
    particleMat: pMat,
    phase: index * 1.85,
    physics: {
      count: pCount,
      homePos,
      offsets,
      velocities,
      excites,
      randoms: new Float32Array(randoms),
      swirlSigns,
      offsetAttr,
      exciteAttr,
      needsZeroPass: false
    }
  };
}

/**
 * Reusable 3D swipe-throw particle cloud that erupts from an outgoing
 * hologram frame and whips sideways onto the virtual workshop back wall.
 */
function buildSwipeParticleBurst(count = 2400) {
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const rx = (Math.random() - 0.5) * 2.6;
    const ry = (Math.random() - 0.5) * 2.0;
    positions[i3] = rx;
    positions[i3 + 1] = ry;
    positions[i3 + 2] = (Math.random() - 0.5) * 0.14;

    // Outward radial + slight upward scatter velocity
    velocities[i3] = rx * 0.9 + (Math.random() - 0.5) * 0.8;
    velocities[i3 + 1] = ry * 0.85 + (Math.random() - 0.4) * 0.9;
    velocities[i3 + 2] = 0.4 + Math.random() * 1.1;

    seeds[i] = Math.random();
    sizes[i] = 1.1 + Math.random() * 2.1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aVelocity', new THREE.BufferAttribute(velocities, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: swipeParticlesVertexShader,
    fragmentShader: swipeParticlesFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uProgress: { value: 0 },
      uDirection: { value: -1 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
    }
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.visible = false;
  points.renderOrder = 24;
  return { points, material: mat };
}

/**
 * Builds true 3D extruded holographic sculptures for MOD-04 // ABOUT ME:
 * LinkedIn ("in") & XING (asymmetric twin chevrons) — completely freestanding
 * with ZERO box behind them, glowing 3D bevels, CAD wireframe edges, orbital
 * rings, and interactive cursor force-field particle clouds!
 */
function buildUplink3DHologram(type) {
  const isLinkedIn = type === 'linkedin';
  const primaryHex = isLinkedIn ? '#38bdf8' : '#f59e0b';
  const edgeHex = isLinkedIn ? '#7dd3fc' : '#fde68a';
  const ringSecondaryHex = isLinkedIn ? '#f59e0b' : '#38bdf8';

  const extrudeSettings = {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.026,
    bevelSegments: 3,
    curveSegments: 24
  };

  const shapes = [];

  if (isLinkedIn) {
    // 1. Dot of "i"
    const dot = new THREE.Shape();
    dot.absarc(-0.62, 0.66, 0.185, 0, Math.PI * 2, false);
    shapes.push(dot);

    // 2. Vertical stem of "i"
    const stem = new THREE.Shape();
    stem.moveTo(-0.79, -0.78);
    stem.lineTo(-0.45, -0.78);
    stem.lineTo(-0.45, 0.28);
    stem.lineTo(-0.79, 0.28);
    stem.closePath();
    shapes.push(stem);

    // 3. Sculpted "n" with smooth LinkedIn shoulder curve
    const letterN = new THREE.Shape();
    letterN.moveTo(-0.20, -0.78);
    letterN.lineTo(-0.20, 0.28);
    letterN.lineTo(0.12, 0.28);
    letterN.lineTo(0.12, 0.11);
    letterN.quadraticCurveTo(0.24, 0.32, 0.50, 0.32);
    letterN.quadraticCurveTo(0.86, 0.32, 0.86, -0.15);
    letterN.lineTo(0.86, -0.78);
    letterN.lineTo(0.52, -0.78);
    letterN.lineTo(0.52, -0.17);
    letterN.quadraticCurveTo(0.52, 0.03, 0.34, 0.03);
    letterN.quadraticCurveTo(0.14, 0.03, 0.14, -0.19);
    letterN.lineTo(0.14, -0.78);
    letterN.closePath();
    shapes.push(letterN);
  } else {
    // Exact iconic XING asymmetric twin-chevron geometry (mapped from 0..24 SVG)
    const pt = (vx, vy) => [(vx - 12.0) / 10.8, (11.8 - vy) / 10.8];

    const leftChev = new THREE.Shape();
    const lPts = [
      pt(3.5, 4.9),
      pt(7.2, 4.9),
      pt(9.6, 9.0),
      pt(5.85, 15.8),
      pt(2.05, 15.8),
      pt(5.8, 9.0)
    ];
    leftChev.moveTo(lPts[0][0], lPts[0][1]);
    for (let i = 1; i < lPts.length; i++) leftChev.lineTo(lPts[i][0], lPts[i][1]);
    leftChev.closePath();
    shapes.push(leftChev);

    const rightChev = new THREE.Shape();
    const rPts = [
      pt(17.9, 0.5),
      pt(21.9, 0.5),
      pt(14.3, 13.9),
      pt(19.2, 22.9),
      pt(15.2, 22.9),
      pt(10.3, 13.9)
    ];
    rightChev.moveTo(rPts[0][0], rPts[0][1]);
    for (let i = 1; i < rPts.length; i++) rightChev.lineTo(rPts[i][0], rPts[i][1]);
    rightChev.closePath();
    shapes.push(rightChev);
  }

  const root = new THREE.Group();
  const sculptureGroup = new THREE.Group();

  // 1. High-resolution 1024x1024 luminous holographic logo texture (GUARANTEED crisp & bright!)
  const texSize = 1024;
  const hiCanvas = document.createElement('canvas');
  hiCanvas.width = texSize;
  hiCanvas.height = texSize;
  const hiCtx = hiCanvas.getContext('2d');
  hiCtx.fillStyle = '#000000';
  hiCtx.fillRect(0, 0, texSize, texSize);

  const drawLogoShapes = (c, size) => {
    c.save();
    c.translate(size / 2, size / 2);
    c.scale(size / 2.55, -size / 2.55);
    shapes.forEach((s) => {
      const pts = s.getPoints(36);
      c.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y)));
      c.closePath();
      c.fill();
      c.stroke();
    });
    c.restore();
  };

  // Outer volumetric hologram bloom glow
  const logoGrad = hiCtx.createLinearGradient(0, 120, texSize, texSize - 120);
  if (isLinkedIn) {
    logoGrad.addColorStop(0.0, '#e0f2fe');
    logoGrad.addColorStop(0.45, '#38bdf8');
    logoGrad.addColorStop(1.0, '#0284c7');
  } else {
    logoGrad.addColorStop(0.0, '#fef3c7');
    logoGrad.addColorStop(0.45, '#fbbf24');
    logoGrad.addColorStop(1.0, '#d97706');
  }
  hiCtx.fillStyle = logoGrad;
  hiCtx.strokeStyle = edgeHex;
  hiCtx.lineWidth = 0.045;
  hiCtx.shadowColor = primaryHex;
  hiCtx.shadowBlur = 42;
  drawLogoShapes(hiCtx, texSize);

  // Crisp bright inner core pass
  hiCtx.shadowBlur = 16;
  hiCtx.shadowColor = edgeHex;
  drawLogoShapes(hiCtx, texSize);

  // Subtle CAD hologram wireframe grid clipped inside the letters
  hiCtx.save();
  hiCtx.globalCompositeOperation = 'source-atop';
  hiCtx.strokeStyle = isLinkedIn ? 'rgba(224, 242, 254, 0.32)' : 'rgba(254, 243, 199, 0.32)';
  hiCtx.lineWidth = 2;
  for (let g = 0; g < texSize; g += 24) {
    hiCtx.beginPath();
    hiCtx.moveTo(g, 0);
    hiCtx.lineTo(g, texSize);
    hiCtx.moveTo(0, g);
    hiCtx.lineTo(texSize, g);
    hiCtx.stroke();
  }
  hiCtx.restore();

  const logoTex = new THREE.CanvasTexture(hiCanvas);
  logoTex.colorSpace = THREE.SRGBColorSpace;
  logoTex.anisotropy = 8;

  const corePlaneMat = new THREE.ShaderMaterial({
    vertexShader: uplinkCoreVertexShader,
    fragmentShader: uplinkCoreFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTexture: { value: logoTex },
      uTime: { value: 0 },
      uOpacity: { value: 0.0 },
      uHover: { value: 0.0 },
      uTint: { value: new THREE.Color(edgeHex) }
    }
  });
  const corePlane = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 2.55), corePlaneMat);
  corePlane.position.z = 0.02;
  corePlane.renderOrder = 22;
  sculptureGroup.add(corePlane);

  // 2. True 3D extruded bevel geometry + glowing wireframe cage for real 3D rotation depth
  const coreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(primaryHex),
    emissive: new THREE.Color(primaryHex),
    emissiveIntensity: 0.85,
    metalness: 0.35,
    roughness: 0.2,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const edgeMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(edgeHex),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending
  });

  shapes.forEach((shape) => {
    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.translate(0, 0, -extrudeSettings.depth * 0.5);

    const mesh = new THREE.Mesh(geo, coreMat);
    mesh.renderOrder = 21;
    sculptureGroup.add(mesh);

    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 16), edgeMat);
    edges.renderOrder = 23;
    sculptureGroup.add(edges);
  });

  root.add(sculptureGroup);

  // 3. Dense fine sandy 3D holographic particle cloud (~6,400+ grains) with cursor force-field!
  const offW = 176;
  const offH = 176;
  const cvs = document.createElement('canvas');
  cvs.width = offW;
  cvs.height = offH;
  const ctx = cvs.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, offW, offH);
  ctx.fillStyle = '#fff';
  ctx.save();
  ctx.translate(offW / 2, offH / 2);
  ctx.scale(offW / 2.55, -offH / 2.55);
  shapes.forEach((s) => {
    const pts = s.getPoints(32);
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, offW, offH).data;
  const positions = [];
  const colors = [];
  const sizes = [];
  const randoms = [];
  const primaryCol = new THREE.Color(primaryHex);
  const edgeCol = new THREE.Color(edgeHex);
  const sandGoldCol = new THREE.Color('#fde68a');

  for (let y = 0; y < offH; y += 2) {
    for (let x = 0; x < offW; x += 2) {
      const a = imgData[(y * offW + x) * 4];
      if (a < 100) continue;
      // Organic sub-pixel jitter breaks rigid grid into true luminous sand
      const px = ((x / (offW - 1)) - 0.5) * 2.55 + (Math.random() - 0.5) * 0.032;
      const py = (0.5 - (y / (offH - 1))) * 2.55 + (Math.random() - 0.5) * 0.032;
      const pz = (Math.random() - 0.5) * 0.42;
      positions.push(px, py, pz);
      const rnd = Math.random();
      const c = rnd > 0.86 ? sandGoldCol : rnd > 0.42 ? edgeCol : primaryCol;
      colors.push(c.r, c.g, c.b);
      sizes.push(0.95 + Math.pow(Math.random(), 1.65) * 2.1);
      randoms.push(Math.random());
    }
  }

  const pCount = positions.length / 3;
  const homePos = new Float32Array(positions);
  const offsets = new Float32Array(pCount * 3);
  const velocities = new Float32Array(pCount * 3);
  const excites = new Float32Array(pCount);
  const swirlSigns = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) swirlSigns[i] = randoms[i] > 0.5 ? 1 : -1;

  const offsetAttr = new THREE.BufferAttribute(offsets, 3);
  offsetAttr.setUsage(THREE.DynamicDrawUsage);
  const exciteAttr = new THREE.BufferAttribute(excites, 1);
  exciteAttr.setUsage(THREE.DynamicDrawUsage);

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(homePos, 3));
  pGeo.setAttribute('aOffset', offsetAttr);
  pGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
  pGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  pGeo.setAttribute('aRandom', new THREE.Float32BufferAttribute(randoms, 1));
  pGeo.setAttribute('aExcite', exciteAttr);

  const pMat = new THREE.ShaderMaterial({
    vertexShader: uplinkParticlesVertexShader,
    fragmentShader: uplinkParticlesFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uDisperse: { value: 1.0 },
      uOpacity: { value: 0.0 },
      uHoverBoost: { value: 0.0 }
    }
  });

  const particlePoints = new THREE.Points(pGeo, pMat);
  particlePoints.frustumCulled = false;
  particlePoints.renderOrder = 24;
  sculptureGroup.add(particlePoints);

  // Two thin counter-rotating tilted orbital Stark CAD rings around the floating logo (ZERO box!)
  const makeOrbitalRing = (radius, colorHex, opacity, dashed) => {
    const segs = 84;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(ang) * radius, Math.sin(ang) * radius, 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = dashed
      ? new THREE.LineDashedMaterial({
          color: colorHex,
          dashSize: 0.14,
          gapSize: 0.09,
          transparent: true,
          opacity: 0
        })
      : new THREE.LineBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0
        });
    const line = new THREE.Line(geo, mat);
    if (dashed) line.computeLineDistances();
    line.userData.targetOpacity = opacity;
    return line;
  };

  const ringA = makeOrbitalRing(1.5, primaryHex, 0.48, false);
  ringA.rotation.set(0.35, 0.25, 0);
  const ringB = makeOrbitalRing(1.76, ringSecondaryHex, 0.36, true);
  ringB.rotation.set(-0.42, -0.3, 0.5);
  root.add(ringA, ringB);

  // Invisible generous raycast target disc (paired with projected native <a> link for iOS Safari!)
  const hitMesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.88, 24),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.userData.uplinkId = type;
  root.add(hitMesh);

  return {
    id: type,
    root,
    sculptureGroup,
    corePlaneMat,
    coreMat,
    edgeMat,
    ringA,
    ringB,
    hitMesh,
    particleMat: pMat,
    physics: {
      count: pCount,
      homePos,
      offsets,
      velocities,
      excites,
      randoms: new Float32Array(randoms),
      swirlSigns,
      offsetAttr,
      exciteAttr,
      needsZeroPass: false
    }
  };
}

/**
 * Builds Twin Futuristic Sliding Titanium-Glass Lab Portal Doors seated behind
 * the 3 floating 3D Flags. Clicking a flag unlocks the vertical cyan laser seam,
 * parts both doors smoothly apart, and walks the 3D camera right through the
 * open doorway into the sunlit Loft Engineering Lab!
 */
function buildLabPortalDoors() {
  const group = new THREE.Group();
  group.position.set(0, 0, 0.22);
  // Completely hidden during language flag selection so ZERO seam/bar cuts behind the flags!
  group.visible = false;

  const doorW = 9.2;
  const doorH = 11.2;

  const makeDoorPanel = (side) => {
    const panel = new THREE.Group();
    const xBase = side < 0 ? -doorW / 2 : doorW / 2;
    panel.position.set(xBase, 0, 0);

    // Brushed dark titanium blast-glass door leaf (starts transparent, fades in ONLY after flags dissolve!)
    const leafMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0a1321'),
      metalness: 0.84,
      roughness: 0.34,
      emissive: new THREE.Color('#040a14'),
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.0
    });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.16), leafMat);
    panel.add(leaf);

    // Clean architectural futuristic door frame lines etched into each door wing
    const linePts = [];
    const innerEdgeX = side < 0 ? doorW / 2 - 0.18 : -doorW / 2 + 0.18;
    const outerEdgeX = side < 0 ? -doorW / 2 + 1.2 : doorW / 2 - 1.2;
    linePts.push(
      new THREE.Vector3(innerEdgeX, -doorH * 0.44, 0.095),
      new THREE.Vector3(innerEdgeX, doorH * 0.44, 0.095),
      new THREE.Vector3(outerEdgeX, 2.0, 0.095),
      new THREE.Vector3(innerEdgeX, 2.0, 0.095),
      new THREE.Vector3(outerEdgeX, -2.0, 0.095),
      new THREE.Vector3(innerEdgeX, -2.0, 0.095)
    );
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0
    });
    const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), lineMat);
    panel.add(lines);

    // Subtle luminous cyan inner bevel strip along each sliding door edge
    const edgeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const edgeStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.028, doorH * 0.9), edgeMat);
    edgeStrip.position.set(side < 0 ? doorW / 2 - 0.015 : -doorW / 2 + 0.015, 0, 0.095);
    panel.add(edgeStrip);

    return { panel, xBase, leafMat, lineMat, edgeMat };
  };

  const left = makeDoorPanel(-1);
  const right = makeDoorPanel(1);
  group.add(left.panel, right.panel);

  // Cyan Laser Lock Seam — ONLY appears after the flags dissolve, unlocks, then doors slide apart!
  const seamMat = new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const seamBar = new THREE.Mesh(new THREE.PlaneGeometry(0.022, doorH * 0.86), seamMat);
  seamBar.position.set(0, 0, 0.11);
  group.add(seamBar);

  return {
    group,
    left: left.panel,
    right: right.panel,
    leafMats: [left.leafMat, right.leafMat],
    lineMats: [left.lineMat, right.lineMat],
    edgeMats: [left.edgeMat, right.edgeMat],
    seamBar,
    seamMat
  };
}

/**
 * Draws an aspect-matched 4:3 card artwork for the 4th Console Lamp
 * ("MOD-04 // PROFILE — About Me"), reusing Mario's sharp portrait without stretching.
 */
function createAboutPortalArtCanvas(portraitImg) {
  const w = 1024;
  const h = 768;
  const cvs = document.createElement('canvas');
  cvs.width = w;
  cvs.height = h;
  const ctx = cvs.getContext('2d');

  // Deep obsidian-cyan vault radial gradient background
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 60, w * 0.5, h * 0.5, w * 0.62);
  bg.addColorStop(0.0, '#10263b');
  bg.addColorStop(0.58, '#071220');
  bg.addColorStop(1.0, '#040911');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle concentric gold/cyan calibration arcs behind portrait
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 250, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 292, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Fit portrait cleanly top-aligned preserving exact native aspect ratio
  if (portraitImg && portraitImg.width && portraitImg.height) {
    const imgAspect = portraitImg.width / portraitImg.height;
    const drawH = h * 0.88;
    const drawW = drawH * imgAspect;
    const dx = (w - drawW) * 0.5;
    const dy = h * 0.08;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(portraitImg, dx, dy, drawW, drawH);
    ctx.restore();
  }

  return cvs;
}

/**
 * Draws the sleek translucent Glass-HUD header & status badge overlay for each
 * Loft Lab floating hologram panel (matching the uploaded Loft Lab concept!).
 */
function createLoftGlassHudCanvas(disc, localized = null) {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const code = (localized && localized.code) || disc.code;
  const title = ((localized && localized.title) || disc.title).toUpperCase();
  const subtitle = ((localized && localized.subtitle) || disc.subtitle).toUpperCase();
  const status = disc.statusLabel || 'ONLINE';
  const statusColor = disc.statusColor || '#10b981';

  // Top translucent dark glass header band for crisp typography over sunlit loft windows
  const topGrad = ctx.createLinearGradient(0, 0, 0, 155);
  topGrad.addColorStop(0, 'rgba(5, 13, 24, 0.84)');
  topGrad.addColorStop(0.75, 'rgba(6, 16, 28, 0.56)');
  topGrad.addColorStop(1, 'rgba(6, 16, 28, 0.0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, 155);

  // Subtle bottom dark glass footer band for status badge contrast
  const botGrad = ctx.createLinearGradient(0, h - 115, 0, h);
  botGrad.addColorStop(0, 'rgba(5, 13, 24, 0.0)');
  botGrad.addColorStop(1, 'rgba(5, 13, 24, 0.82)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h - 115, w, 115);

  // Glowing thin glass border hairline
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Module title line ("MOD-01 // MASCHINENBAU...") — auto-scaled so it never clips!
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
  ctx.shadowBlur = 12;
  const headline = `${code.split('//')[0].trim()} // ${title}`;
  const maxTextW = w - 68;
  let titleSize = 40;
  ctx.font = `700 ${titleSize}px "Rajdhani", sans-serif`;
  while (titleSize > 26 && ctx.measureText(headline).width > maxTextW) {
    titleSize -= 2;
    ctx.font = `700 ${titleSize}px "Rajdhani", sans-serif`;
  }
  ctx.fillText(headline, 34, 24, maxTextW);

  // Subtitle micro-line — cleanly auto-fitted within panel bounds
  ctx.shadowBlur = 0;
  let subSize = 21;
  ctx.font = `500 ${subSize}px "JetBrains Mono", monospace`;
  while (subSize > 15 && ctx.measureText(subtitle).width > maxTextW) {
    subSize -= 1;
    ctx.font = `500 ${subSize}px "JetBrains Mono", monospace`;
  }
  ctx.fillStyle = 'rgba(186, 230, 253, 0.86)';
  ctx.fillText(subtitle, 36, 28 + titleSize + 10, maxTextW);

  // Bottom-left micro label
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(148, 210, 245, 0.72)';
  ctx.fillText(code, 34, h - 54);

  // Bottom-right glowing Status Pill (OPERATIONAL / CALIBRATED / ONLINE / TRACKING)
  ctx.font = '600 24px "JetBrains Mono", monospace';
  const badgeW = ctx.measureText(status).width + 44;
  const badgeH = 44;
  const bx = w - badgeW - 30;
  const by = h - badgeH - 26;

  ctx.fillStyle = 'rgba(6, 15, 25, 0.82)';
  ctx.fillRect(bx, by, badgeW, badgeH);
  ctx.strokeStyle = statusColor;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(bx, by, badgeW, badgeH);

  ctx.fillStyle = statusColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(status, bx + badgeW / 2, by + badgeH / 2 + 1);

  return canvas;
}

/**
 * Builds a sleek upward holographic Cyan projection light cone rising from
 * the curved command console emitter pad into each floating glass panel.
 */
function buildConsoleBeamCone(width, accentHex) {
  const h = 0.96;
  const geo = new THREE.PlaneGeometry(width * 0.96, h);
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0.0, 'rgba(125, 211, 252, 0.68)');
  g.addColorStop(0.28, 'rgba(56, 189, 248, 0.28)');
  g.addColorStop(0.72, 'rgba(56, 189, 248, 0.08)');
  g.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = g;
  // Narrow bright focal base right on the circular console emitter lamp, flaring up to panel width
  ctx.beginPath();
  ctx.moveTo(110, 256);
  ctx.lineTo(146, 256);
  ctx.lineTo(256, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(cvs);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 12;
  return { mesh, mat };
}

/**
 * Glowing horizontal-tilted Golden-Cyan Equatorial Orbital Halo encircling
 * the active centerpiece module in Carousel Inspection Mode (matching Image 2!).
 */
function buildActiveCarouselHalo(width) {
  const group = new THREE.Group();
  const rx = width * 0.68;
  const rz = width * 0.42;
  const makeEllipse = (scale, colorHex, opacity, dashed = false) => {
    const segs = 96;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rx * scale, 0, Math.sin(a) * rz * scale));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = dashed
      ? new THREE.LineDashedMaterial({
          color: colorHex,
          dashSize: 0.14,
          gapSize: 0.09,
          transparent: true,
          opacity: 0
        })
      : new THREE.LineBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0
        });
    const line = new THREE.Line(geo, mat);
    if (dashed) line.computeLineDistances();
    line.userData.targetOpacity = opacity;
    return line;
  };

  const goldRing = makeEllipse(1.0, 0xfbbf24, 0.72, false);
  const cyanRing = makeEllipse(1.08, 0x38bdf8, 0.48, true);
  group.add(goldRing, cyanRing);
  group.rotation.set(0.24, 0, -0.06);
  group.position.set(0, -0.18, 0.14);
  return { group, goldRing, cyanRing };
}

/**
 * Physical glowing horizontal Cyan Laser Scan Bar attached to each 3D frame.
 * Sweeps bottom-to-top synchronized with the CAD wireframe -> texture scan!
 */
function buildLaserScanBar(width) {
  const group = new THREE.Group();

  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const coreBar = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.16, 0.032), coreMat);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const haloBar = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.34, 0.17), haloMat);
  haloBar.position.z = -0.005;

  group.add(haloBar, coreBar);
  group.position.z = 0.09;
  group.visible = false;
  return { group, coreMat, haloMat };
}

/**
 * Creates a sleek Stark-Tech beveled 3D metallic frame with luminous
 * holographic hairline borders and corner precision HUD brackets.
 */
function buildTechFrameBezel(width, height, options = {}) {
  const {
    border = 0.11,
    depth = 0.09,
    accentHex = '#38bdf8',
    secondaryHex = '#f59e0b',
    isCentral = false
  } = options;

  const group = new THREE.Group();
  const accentColor = new THREE.Color(accentHex);
  const secondaryColor = new THREE.Color(secondaryHex);

  // Anodized dark brushed titanium frame material
  const frameMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141c26'),
    metalness: 0.86,
    roughness: 0.32,
    emissive: new THREE.Color('#09111c'),
    emissiveIntensity: 0.35
  });

  // Outer 4 rails forming a true recessed 3D chassis
  const topGeo = new THREE.BoxGeometry(width + border * 2, border, depth);
  const sideGeo = new THREE.BoxGeometry(border, height, depth);

  const topBar = new THREE.Mesh(topGeo, frameMat);
  topBar.position.set(0, height / 2 + border / 2, 0);

  const bottomBar = new THREE.Mesh(topGeo, frameMat);
  bottomBar.position.set(0, -height / 2 - border / 2, 0);

  const leftBar = new THREE.Mesh(sideGeo, frameMat);
  leftBar.position.set(-width / 2 - border / 2, 0, 0);

  const rightBar = new THREE.Mesh(sideGeo, frameMat);
  rightBar.position.set(width / 2 + border / 2, 0, 0);

  // Subtle dark backing plate so frames feel solid from angled camera positions
  const backGeo = new THREE.PlaneGeometry(width + border * 1.9, height + border * 1.9);
  const backMat = new THREE.MeshBasicMaterial({ color: 0x05080d });
  const backPlate = new THREE.Mesh(backGeo, backMat);
  backPlate.position.z = -depth * 0.48;

  group.add(topBar, bottomBar, leftBar, rightBar, backPlate);

  // Inner luminous holographic hairline outline
  const innerOutlinePoints = [
    new THREE.Vector3(-width / 2 - 0.015, -height / 2 - 0.015, depth * 0.52),
    new THREE.Vector3(width / 2 + 0.015, -height / 2 - 0.015, depth * 0.52),
    new THREE.Vector3(width / 2 + 0.015, height / 2 + 0.015, depth * 0.52),
    new THREE.Vector3(-width / 2 - 0.015, height / 2 + 0.015, depth * 0.52),
    new THREE.Vector3(-width / 2 - 0.015, -height / 2 - 0.015, depth * 0.52)
  ];
  const innerLineGeo = new THREE.BufferGeometry().setFromPoints(innerOutlinePoints);
  const innerLineMat = new THREE.LineBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: isCentral ? 0.42 : 0.52
  });
  const innerLine = new THREE.Line(innerLineGeo, innerLineMat);
  group.add(innerLine);

  // Outer precision corner L-brackets (warm amber gold accent like Stark HUD)
  const bracketLen = isCentral ? 0.42 : 0.24;
  const ox = width / 2 + border + 0.035;
  const oy = height / 2 + border + 0.035;
  const oz = depth * 0.56;

  const corners = [
    // top-left
    [
      new THREE.Vector3(-ox, oy - bracketLen, oz),
      new THREE.Vector3(-ox, oy, oz),
      new THREE.Vector3(-ox + bracketLen, oy, oz)
    ],
    // top-right
    [
      new THREE.Vector3(ox - bracketLen, oy, oz),
      new THREE.Vector3(ox, oy, oz),
      new THREE.Vector3(ox, oy - bracketLen, oz)
    ],
    // bottom-right
    [
      new THREE.Vector3(ox, -oy + bracketLen, oz),
      new THREE.Vector3(ox, -oy, oz),
      new THREE.Vector3(ox - bracketLen, -oy, oz)
    ],
    // bottom-left
    [
      new THREE.Vector3(-ox + bracketLen, -oy, oz),
      new THREE.Vector3(-ox, -oy, oz),
      new THREE.Vector3(-ox, -oy + bracketLen, oz)
    ]
  ];

  const bracketMat = new THREE.LineBasicMaterial({
    color: secondaryColor,
    transparent: true,
    opacity: isCentral ? 0.55 : 0.72
  });

  corners.forEach((pts) => {
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    group.add(new THREE.Line(geo, bracketMat));
  });

  // Thin Stark-HUD corner crosshairs ("+" Fadenkreuze) just outside each corner
  const chOffset = isCentral ? 0.14 : 0.095;
  const chLen = isCentral ? 0.09 : 0.062;
  const chGap = isCentral ? 0.022 : 0.016;
  const chMat = new THREE.LineBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: isCentral ? 0.5 : 0.62
  });
  const chSegs = [];
  const cornerCenters = [
    [-ox - chOffset, oy + chOffset],
    [ox + chOffset, oy + chOffset],
    [ox + chOffset, -oy - chOffset],
    [-ox - chOffset, -oy - chOffset]
  ];
  cornerCenters.forEach(([cx, cy]) => {
    chSegs.push(
      new THREE.Vector3(cx - chLen, cy, oz),
      new THREE.Vector3(cx - chGap, cy, oz),
      new THREE.Vector3(cx + chGap, cy, oz),
      new THREE.Vector3(cx + chLen, cy, oz),
      new THREE.Vector3(cx, cy - chLen, oz),
      new THREE.Vector3(cx, cy - chGap, oz),
      new THREE.Vector3(cx, cy + chGap, oz),
      new THREE.Vector3(cx, cy + chLen, oz)
    );
  });
  group.add(
    new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(chSegs), chMat)
  );

  // Fine calibration ruler ticks along top & bottom bezel edges
  const tickCount = isCentral ? 11 : 7;
  const tickSegs = [];
  const tickSpan = width * 0.42;
  const tickMat = new THREE.LineBasicMaterial({
    color: secondaryColor,
    transparent: true,
    opacity: isCentral ? 0.28 : 0.34
  });
  for (let i = 0; i < tickCount; i++) {
    const u = i / (tickCount - 1) - 0.5;
    const tx = u * tickSpan * 2;
    const len = i === Math.floor(tickCount / 2) ? 0.075 : 0.04;
    tickSegs.push(
      new THREE.Vector3(tx, oy + 0.025, oz),
      new THREE.Vector3(tx, oy + 0.025 + len, oz),
      new THREE.Vector3(tx, -oy - 0.025, oz),
      new THREE.Vector3(tx, -oy - 0.025 - len, oz)
    );
  }
  group.add(
    new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tickSegs), tickMat)
  );

  // Subtle floating 3D CAD dimensioning arc rings around the hologram frame
  const dimRingGroup = new THREE.Group();
  const baseRadius = Math.hypot(width, height) * (isCentral ? 0.545 : 0.565);

  const makeArc = (radius, startDeg, endDeg, colorHex, opacity, dashed = false) => {
    const steps = 40;
    const pts = [];
    const s = THREE.MathUtils.degToRad(startDeg);
    const e = THREE.MathUtils.degToRad(endDeg);
    for (let i = 0; i <= steps; i++) {
      const a = s + ((e - s) * i) / steps;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = dashed
      ? new THREE.LineDashedMaterial({
          color: colorHex,
          dashSize: isCentral ? 0.14 : 0.07,
          gapSize: isCentral ? 0.1 : 0.055,
          transparent: true,
          opacity
        })
      : new THREE.LineBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity
        });
    const line = new THREE.Line(geo, mat);
    if (dashed) line.computeLineDistances();
    return line;
  };

  // Opposing slim cyan & warm-gold dimensioning arcs
  const outerRing = new THREE.Group();
  outerRing.add(
    makeArc(baseRadius, -28, 32, accentHex, isCentral ? 0.24 : 0.34, false),
    makeArc(baseRadius, 152, 212, accentHex, isCentral ? 0.24 : 0.34, false)
  );
  // Radial CAD degree ticks on the outer arc
  const degTicks = [];
  [-24, -12, 0, 12, 24, 156, 168, 180, 192, 204].forEach((deg) => {
    const a = THREE.MathUtils.degToRad(deg);
    const r0 = baseRadius;
    const r1 = baseRadius + (deg % 180 === 0 ? 0.1 : 0.055);
    degTicks.push(
      new THREE.Vector3(Math.cos(a) * r0, Math.sin(a) * r0, 0),
      new THREE.Vector3(Math.cos(a) * r1, Math.sin(a) * r1, 0)
    );
  });
  outerRing.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(degTicks),
      new THREE.LineBasicMaterial({
        color: secondaryColor,
        transparent: true,
        opacity: isCentral ? 0.28 : 0.36
      })
    )
  );
  outerRing.position.z = -depth * 0.35;

  const innerArcRing = new THREE.Group();
  innerArcRing.add(
    makeArc(baseRadius * 0.94, 58, 122, secondaryHex, isCentral ? 0.2 : 0.28, true),
    makeArc(baseRadius * 0.94, 238, 302, secondaryHex, isCentral ? 0.2 : 0.28, true)
  );
  innerArcRing.position.z = depth * 0.32;

  dimRingGroup.add(outerRing, innerArcRing);
  group.add(dimRingGroup);

  // Extra subtle outer technical boundary hairline for the big central portal frame
  if (isCentral) {
    const outerOx = ox + 0.09;
    const outerOy = oy + 0.09;
    const subtlePts = [
      new THREE.Vector3(-outerOx, -outerOy, oz - 0.02),
      new THREE.Vector3(outerOx, -outerOy, oz - 0.02),
      new THREE.Vector3(outerOx, outerOy, oz - 0.02),
      new THREE.Vector3(-outerOx, outerOy, oz - 0.02),
      new THREE.Vector3(-outerOx, -outerOy, oz - 0.02)
    ];
    const outerLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(subtlePts),
      new THREE.LineBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.18
      })
    );
    group.add(outerLine);
  }

  return { group, innerLineMat, bracketMat, outerRing, innerArcRing };
}

/**
 * Draws the crisp high-DPI central hero typography onto a transparent canvas
 * so it lives in TRUE 3D space BEHIND Mário's foreground hologram and IN FRONT
 * of the central workshop core.
 */
function createHeroTypographyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1152;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top micro-telemetry coordinates bar (Paderborn — Digital Lab)
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(103, 232, 249, 0.72)';
  ctx.fillText('SYS.CORE // 51.7189° N, 8.7575° E // DIGITAL LAB', canvas.width / 2, 116);

  // Delicate HUD dimensioning hairline under coordinates
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.30)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(620, 148);
  ctx.lineTo(1428, 148);
  ctx.moveTo(620, 141);
  ctx.lineTo(620, 155);
  ctx.moveTo(1428, 141);
  ctx.lineTo(1428, 155);
  ctx.stroke();

  // Sharp, high-tech engineering claim ("Engineering Beyond Limits.")
  ctx.font = '600 44px "Rajdhani", sans-serif';
  ctx.fillStyle = 'rgba(252, 211, 77, 0.92)';
  ctx.shadowColor = 'rgba(245, 158, 11, 0.28)';
  ctx.shadowBlur = 16;

  const drawTracked = (text, y, letterSpacing) => {
    const chars = text.split('');
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total =
      widths.reduce((a, b) => a + b, 0) + letterSpacing * (chars.length - 1);
    let x = canvas.width / 2 - total / 2;
    chars.forEach((c, idx) => {
      ctx.fillText(c, x + widths[idx] / 2, y);
      x += widths[idx] + letterSpacing;
    });
  };

  drawTracked('ENGINEERING BEYOND LIMITS.', 212, 10);

  // Subtle horizontal blueprint accent hairlines flanking claim
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(390, 212);
  ctx.lineTo(548, 212);
  ctx.moveTo(1500, 212);
  ctx.lineTo(1658, 212);
  ctx.stroke();

  // Balanced 2-line display typography in crisp geometric Rajdhani Bold:
  // Line 1: "MÁRIO" (monumental, sits cleanly above Mário's head)
  // Line 2: "CARNEIRO E SILVA" (wide, balanced, clearly readable across the frame)
  const titleGrad = ctx.createLinearGradient(0, 275, 0, 645);
  titleGrad.addColorStop(0.0, 'rgba(255, 252, 246, 0.98)');
  titleGrad.addColorStop(0.55, 'rgba(234, 244, 253, 0.94)');
  titleGrad.addColorStop(1.0, 'rgba(196, 222, 242, 0.86)');

  ctx.fillStyle = titleGrad;
  ctx.shadowColor = 'rgba(14, 165, 233, 0.28)';
  ctx.shadowBlur = 28;

  ctx.font = '700 228px "Rajdhani", sans-serif';
  drawTracked('MÁRIO', 382, 26);

  ctx.font = '700 122px "Rajdhani", sans-serif';
  drawTracked('CARNEIRO E SILVA', 556, 14);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Samples Mario's holographic portrait into a dense GPU particle cloud with
 * real per-particle spring-damper physics. At rest all offsets & excite values
 * are 0 (completely invisible so the underlying portrait stays 100% razor-sharp);
 * hovering activates an outward holographic force field with fluid return.
 */
function buildHologramParticleCloud(image, planeWidth, planeHeight) {
  const sampleW = 210;
  const sampleH = 270;

  const offscreen = document.createElement('canvas');
  offscreen.width = sampleW;
  offscreen.height = sampleH;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, sampleW, sampleH);
  const pixels = ctx.getImageData(0, 0, sampleW, sampleH).data;

  const positions = [];
  const colors = [];
  const sizes = [];
  const randoms = [];

  for (let y = 0; y < sampleH; y++) {
    for (let x = 0; x < sampleW; x++) {
      const idx = (y * sampleW + x) * 4;
      const r = pixels[idx] / 255;
      const g = pixels[idx + 1] / 255;
      const b = pixels[idx + 2] / 255;
      const lum = r * 0.299 + g * 0.587 + b * 0.114;

      if (lum < 0.045) continue;

      const u = x / (sampleW - 1);
      const v = 1.0 - y / (sampleH - 1);
      if (v < 0.035) continue;

      // Subtle sub-pixel jitter dissolves grid artifacts into realistic granular sand!
      const px = (u - 0.5) * planeWidth + (Math.random() - 0.5) * 0.022;
      const py = (v - 0.5) * planeHeight + (Math.random() - 0.5) * 0.022;
      const pz = 0.02 + lum * 0.04 + (Math.random() - 0.5) * 0.025;

      positions.push(px, py, pz);
      colors.push(
        Math.min(1.0, r * 1.15 + 0.05),
        Math.min(1.0, g * 1.15 + 0.06),
        Math.min(1.0, b * 1.18 + 0.08)
      );
      // Granular sand distribution: many fine grains + scattered bright motes
      sizes.push(0.72 + Math.pow(Math.random(), 1.75) * 2.15 + lum * 0.4);
      randoms.push(Math.random());
    }
  }

  const count = positions.length / 3;
  const homePos = new Float32Array(positions);
  const offsets = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const excites = new Float32Array(count);
  const swirlSigns = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    swirlSigns[i] = randoms[i] > 0.5 ? 1.0 : -1.0;
  }

  const offsetAttr = new THREE.BufferAttribute(offsets, 3);
  offsetAttr.setUsage(THREE.DynamicDrawUsage);

  const exciteAttr = new THREE.BufferAttribute(excites, 1);
  exciteAttr.setUsage(THREE.DynamicDrawUsage);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(homePos, 3));
  geometry.setAttribute('aOffset', offsetAttr);
  geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('aRandom', new THREE.Float32BufferAttribute(randoms, 1));
  geometry.setAttribute('aExcite', exciteAttr);

  const material = new THREE.ShaderMaterial({
    vertexShader: hologramParticlesVertexShader,
    fragmentShader: hologramParticlesFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uDisperse: { value: 1.0 },
      uOpacity: { value: 0.96 }
    }
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    material,
    physics: {
      count,
      homePos,
      offsets,
      velocities,
      excites,
      randoms: new Float32Array(randoms),
      swirlSigns,
      offsetAttr,
      exciteAttr,
      needsZeroPass: false
    }
  };
}

/**
 * Ambient floating workshop dust motes (warm gold) & tech arc sparks (cyan).
 */
function buildAmbientDust(count = 420) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  const kinds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = -2.2 + Math.random() * 4.6;
    scales[i] = 0.6 + Math.random() * 1.9;
    phases[i] = Math.random();
    kinds[i] = Math.random() > 0.45 ? 1.0 : 0.0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: ambientDustVertexShader,
    fragmentShader: ambientDustFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uCursorWorld: { value: new THREE.Vector3(99, 99, 0) }
    }
  });

  return { mesh: new THREE.Points(geo, mat), material: mat };
}

/**
 * Procedural rotating holographic orbital calibration rings floating delicately
 * behind Mario's hologram base for authentic Stark workshop depth.
 */
function buildHologramBaseRings() {
  const group = new THREE.Group();

  const makeRing = (radius, opacity, colorHex, dashed = false) => {
    const segments = 96;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = dashed
      ? new THREE.LineDashedMaterial({
          color: colorHex,
          dashSize: 0.12,
          gapSize: 0.08,
          transparent: true,
          opacity
        })
      : new THREE.LineBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity
        });
    const line = new THREE.Line(geo, mat);
    if (dashed) line.computeLineDistances();
    return line;
  };

  const ring1 = makeRing(1.55, 0.32, 0x38bdf8, false);
  const ring2 = makeRing(1.92, 0.24, 0xf59e0b, true);
  const ring3 = makeRing(1.15, 0.22, 0x67e8f9, true);

  group.add(ring1, ring2, ring3);
  group.position.set(0, -2.55, 0.72);
  group.rotation.x = 0.22;

  return { group, ring1, ring2, ring3 };
}

/**
 * Main WorkshopScene Controller
 */
export class WorkshopScene {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.clock = new THREE.Clock();

    // Pointer & physics state
    this.pointerNDC = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);
    this.pointerActive = false;
    this.prevCursorWorld = new THREE.Vector3(0, 0, 0.85);
    this.cursorWorld = new THREE.Vector3(99, 99, 0.85);
    this.cursorSpeed = 0;
    this.localCursorTemp = new THREE.Vector3();
    this._hitPointTemp = new THREE.Vector3();
    this._projA = new THREE.Vector3();
    this._projB = new THREE.Vector3();
    this._projC = new THREE.Vector3();
    this._clickNDC = new THREE.Vector2();
    this.isPaused = false;
    this._rafId = 0;

    // 8-slot cursor wake trail for synchronized portrait dissolution
    this.wakePositions = Array.from({ length: 8 }, () => new THREE.Vector2(-10, -10));
    this.wakeStrengths = new Float32Array(8);
    this.wakeIndex = 0;
    this.lastWakeTime = 0;

    this.raycaster = new THREE.Raycaster();
    this.cursorPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.85);

    // Camera default state
    this.baseCameraPos = new THREE.Vector3(0, 0.05, 7.6);
    this.cameraTarget = new THREE.Vector3(0, 0, 0);
    this.activeDisciplineId = null;
    this.activeWbId = null;
    this.hoveredFrame = null;
    this.isWorkshopEntered = false;

    this.frames = [];
    this.frameHitMeshes = [];
    this.wbMeshes = {};
    this.aboutPortalFrame = null;

    this._initRendererAndCamera();
    this._initLighting();
  }

  _initRendererAndCamera() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#05080d');
    this.scene.fog = new THREE.FogExp2('#05080d', 0.032);

    this.camera = new THREE.PerspectiveCamera(42, this.width / this.height, 0.1, 60);
    this.camera.position.copy(this.baseCameraPos);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
  }

  _initLighting() {
    const ambient = new THREE.AmbientLight(0x88b4d8, 0.75);
    this.scene.add(ambient);

    // Warm golden-amber Stark sunbeam key light from upper-right
    const keyLight = new THREE.DirectionalLight(0xffcf87, 2.2);
    keyLight.position.set(6, 5.5, 4.5);
    this.scene.add(keyLight);

    // Cool cyan workshop bounce light from lower-left
    const rimLight = new THREE.PointLight(0x38bdf8, 3.2, 18);
    rimLight.position.set(-5.5, -1.5, 4.0);
    this.scene.add(rimLight);

    // Subtle central hologram projector glow
    const holoGlow = new THREE.PointLight(0x22d3ee, 1.8, 8);
    holoGlow.position.set(0, -1.8, 2.2);
    this.scene.add(holoGlow);
  }

  async init(onProgress = () => {}) {
    // Wait for display & editorial Google Fonts before drawing 3D typography canvas
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const loader = new THREE.TextureLoader();
    const assetUrls = [
      './public/assets/bg-dark-console-lab.jpg',
      './public/assets/mario-hologram.jpg',
      ...DISCIPLINES.map((d) => d.image),
      ...DISCIPLINES.map((d) => d.workbenchBg)
    ];

    let loadedCount = 0;
    const loadTex = (url) =>
      new Promise((resolve, reject) => {
        loader.load(
          url,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
            loadedCount += 1;
            onProgress(loadedCount / assetUrls.length);
            resolve(tex);
          },
          undefined,
          reject
        );
      });

    const loadedTextures = await Promise.all(assetUrls.map(loadTex));
    const bgTex = loadedTextures[0];
    const holoTex = loadedTextures[1];
    const discCount = DISCIPLINES.length;
    const frameTextures = loadedTextures.slice(2, 2 + discCount);
    const wbTextures = loadedTextures.slice(2 + discCount);

    // Master parallax stage container
    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    // ----------------------------------------------------------------------
    // LAYER 0: Deep Dark Console Lab Backdrop (softened translucency so holograms pop!)
    // ----------------------------------------------------------------------
    const bgGeo = new THREE.PlaneGeometry(18.5, 10.4);
    const bgMat = new THREE.MeshBasicMaterial({
      map: bgTex,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    });
    this.bgMesh = new THREE.Mesh(bgGeo, bgMat);
    this.bgMesh.position.set(0, 0, -3.2);
    this.stageGroup.add(this.bgMesh);

    // ----------------------------------------------------------------------
    // LAYER 0B: Dedicated Decoupled Workbench Room Backdrops (slide in sideways!)
    // ----------------------------------------------------------------------
    DISCIPLINES.forEach((disc, i) => {
      const wbMat = new THREE.MeshBasicMaterial({
        map: wbTextures[i],
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      });
      const wbMesh = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 10.4), wbMat);
      wbMesh.position.set(0, 0, -2.6);
      wbMesh.visible = false;
      wbMesh.renderOrder = 2;
      this.stageGroup.add(wbMesh);
      this.wbMeshes[disc.id] = wbMesh;
    });

    // V1 hidden centerGroup / typoMesh / baseRings omitted in V2 (saves 581 KB payload + ~18 MB VRAM!)
    this.centerGroup = null;
    this.centerBezel = null;
    this.coreMat = null;
    this.typoMesh = null;
    this.baseRings = null;

    // ----------------------------------------------------------------------
    // LAYER 3: 4 Independent Orbiting 3D Holographic Discipline Frames
    // ----------------------------------------------------------------------
    DISCIPLINES.forEach((disc, i) => {
      const group = new THREE.Group();
      group.position.set(disc.position.x, disc.position.y, disc.position.z);
      group.rotation.set(disc.rotation.x, disc.rotation.y, disc.rotation.z);

      const artGeo = new THREE.PlaneGeometry(disc.size.w, disc.size.h);
      const artMat = new THREE.ShaderMaterial({
        vertexShader: frameArtVertexShader,
        fragmentShader: frameArtFragmentShader,
        transparent: true,
        uniforms: {
          uTexture: { value: frameTextures[i] },
          uTime: { value: 0 },
          uHover: { value: 0 },
          uSelected: { value: 0 },
          uAccent: { value: new THREE.Color(disc.accent) },
          uDim: { value: 0 },
          uScanProgress: { value: 1.38 },
          uDissolve: { value: 0 }
        }
      });

      const artMesh = new THREE.Mesh(artGeo, artMat);
      artMesh.userData.disciplineId = disc.id;
      group.add(artMesh);

      const bezel = buildTechFrameBezel(disc.size.w, disc.size.h, {
        border: 0.045,
        depth: 0.045,
        accentHex: disc.accent,
        secondaryHex: disc.accentSecondary
      });
      group.add(bezel.group);

      // Sleek Loft Lab Translucent Glass HUD Header & Status Badge overlay
      const hudCvs = createLoftGlassHudCanvas(disc);
      const hudTex = new THREE.CanvasTexture(hudCvs);
      hudTex.colorSpace = THREE.SRGBColorSpace;
      hudTex.anisotropy = 8;
      const hudOverlayMat = new THREE.MeshBasicMaterial({
        map: hudTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.96
      });
      const hudOverlayMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(disc.size.w, disc.size.h),
        hudOverlayMat
      );
      hudOverlayMesh.position.z = 0.032;
      hudOverlayMesh.renderOrder = 15;
      group.add(hudOverlayMesh);

      // Upward Cyan Projection Beam Cone shooting cleanly out of the exact console emitter lamp
      const beamCone = buildConsoleBeamCone(disc.size.w, disc.accent);
      beamCone.mesh.position.set(0, -disc.size.h * 0.5 - 0.46, -0.02);
      group.add(beamCone.mesh);

      // Glowing Equatorial Golden-Cyan Orbital Halo (visible when active in Center Stage!)
      const activeHalo = buildActiveCarouselHalo(disc.size.w);
      group.add(activeHalo.group);

      const laserBar = buildLaserScanBar(disc.size.w);
      group.add(laserBar.group);

      // Start slightly pulled back for cinematic entrance
      group.scale.setScalar(0.86);

      this.stageGroup.add(group);
      this.frameHitMeshes.push(artMesh);

      this.frames.push({
        id: disc.id,
        data: disc,
        group,
        artMesh,
        artMat,
        bezel,
        hudOverlayMat,
        beamCone,
        activeHalo,
        laserBar,
        basePos: new THREE.Vector3(disc.position.x, disc.position.y, disc.position.z),
        baseRot: new THREE.Euler(disc.rotation.x, disc.rotation.y, disc.rotation.z),
        carouselPos: new THREE.Vector3(disc.position.x, disc.position.y, disc.position.z),
        carouselRot: new THREE.Euler(disc.rotation.x, disc.rotation.y, disc.rotation.z),
        floatPhase: i * 1.55 + 0.4,
        isThrowing: false
      });
    });

    // Dedicated 4th Emitter Portal on Lamp 4 ("MOD-04 // ABOUT ME" — balances all 5 lamps!)
    {
      const ap = ABOUT_PORTAL_CARD;
      const apGroup = new THREE.Group();
      apGroup.position.set(ap.position.x, ap.position.y, ap.position.z);
      apGroup.rotation.set(ap.rotation.x, ap.rotation.y, ap.rotation.z);

      const apArtCvs = createAboutPortalArtCanvas(holoTex.image);
      const apArtTex = new THREE.CanvasTexture(apArtCvs);
      apArtTex.colorSpace = THREE.SRGBColorSpace;
      apArtTex.anisotropy = 8;

      const apArtMat = new THREE.ShaderMaterial({
        vertexShader: frameArtVertexShader,
        fragmentShader: frameArtFragmentShader,
        transparent: true,
        uniforms: {
          uTexture: { value: apArtTex },
          uTime: { value: 0 },
          uHover: { value: 0 },
          uSelected: { value: 0 },
          uAccent: { value: new THREE.Color(ap.accent) },
          uDim: { value: 0 },
          uScanProgress: { value: 1.38 },
          uDissolve: { value: 0 }
        }
      });

      const apArtMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(ap.size.w, ap.size.h),
        apArtMat
      );
      apArtMesh.userData.disciplineId = ap.id;
      apArtMesh.userData.isAboutPortal = true;
      apGroup.add(apArtMesh);

      const apBezel = buildTechFrameBezel(ap.size.w, ap.size.h, {
        border: 0.045,
        depth: 0.045,
        accentHex: ap.accent,
        secondaryHex: ap.accentSecondary
      });
      apGroup.add(apBezel.group);

      const apHudCvs = createLoftGlassHudCanvas(ap);
      const apHudTex = new THREE.CanvasTexture(apHudCvs);
      apHudTex.colorSpace = THREE.SRGBColorSpace;
      apHudTex.anisotropy = 8;
      const apHudMat = new THREE.MeshBasicMaterial({
        map: apHudTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.96
      });
      const apHudMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(ap.size.w, ap.size.h),
        apHudMat
      );
      apHudMesh.position.z = 0.032;
      apHudMesh.renderOrder = 15;
      apGroup.add(apHudMesh);

      const apBeam = buildConsoleBeamCone(ap.size.w, ap.accent);
      apBeam.mesh.position.set(0, -ap.size.h * 0.5 - 0.46, -0.02);
      apGroup.add(apBeam.mesh);

      apGroup.scale.setScalar(0.86);
      this.stageGroup.add(apGroup);
      this.frameHitMeshes.push(apArtMesh);

      this.aboutPortalFrame = {
        id: ap.id,
        data: ap,
        group: apGroup,
        artMesh: apArtMesh,
        artMat: apArtMat,
        bezel: apBezel,
        hudOverlayMat: apHudMat,
        beamCone: apBeam,
        basePos: new THREE.Vector3(ap.position.x, ap.position.y, ap.position.z),
        baseRot: new THREE.Euler(ap.rotation.x, ap.rotation.y, ap.rotation.z),
        responsiveScale: 1.0,
        floatPhase: 5.05
      };
    }

    // Swipe-throw dissolve sand particle system shared across section transitions
    this.swipeBurst = buildSwipeParticleBurst(4200);
    this.stageGroup.add(this.swipeBurst.points);
    this.transitionTl = null;
    this.isCameraTransitioning = false;

    // ----------------------------------------------------------------------
    // MOD-05 // UPLINK: Freestanding 3D Extruded LinkedIn & XING Holograms
    // ----------------------------------------------------------------------
    this.isUplinkActive = false;
    this.hoveredUplink = null;
    this.uplinkGroup = new THREE.Group();
    this.uplinkGroup.position.set(0, 0.34, 0.95);
    this.uplinkGroup.visible = false;

    const linkedInHolo = buildUplink3DHologram('linkedin');
    linkedInHolo.root.position.set(-1.78, 0.0, 0);
    linkedInHolo.baseX = -1.78;
    linkedInHolo.phase = 0;

    const xingHolo = buildUplink3DHologram('xing');
    xingHolo.root.position.set(1.78, 0.0, 0);
    xingHolo.baseX = 1.78;
    xingHolo.phase = Math.PI;

    this.uplinkGroup.add(linkedInHolo.root, xingHolo.root);
    this.stageGroup.add(this.uplinkGroup);
    this.uplinkHolograms = [linkedInHolo, xingHolo];
    this.uplinkHitMeshes = [linkedInHolo.hitMesh, xingHolo.hitMesh];

    // ----------------------------------------------------------------------
    // BOOT LANGUAGE SELECTOR: 3 Freestanding Smaller 3D Hologram Flags (DE / EN / PT)
    // ----------------------------------------------------------------------
    this.isBootFlagsActive = true;
    this.hoveredBootLang = null;
    this.bootFlagsGroup = new THREE.Group();
    this.bootFlagsGroup.position.set(0, 0.14, 0.95);

    const flagDE = build3DHologramFlag('de', 0);
    const flagEN = build3DHologramFlag('en', 1);
    const flagPT = build3DHologramFlag('pt', 2);

    flagDE.root.position.set(-2.05, 0, 0);
    flagEN.root.position.set(0.0, 0, 0);
    flagPT.root.position.set(2.05, 0, 0);

    this.bootFlagsGroup.add(flagDE.root, flagEN.root, flagPT.root);
    this.stageGroup.add(this.bootFlagsGroup);
    this.bootFlags = [flagDE, flagEN, flagPT];
    this.bootFlagHitMeshes = [flagDE.hitMesh, flagEN.hitMesh, flagPT.hitMesh];

    // Twin Futuristic Sliding Lab Portal Doors seated right behind the 3 Boot Flags
    this.labDoors = buildLabPortalDoors();
    this.stageGroup.add(this.labDoors.group);

    // ----------------------------------------------------------------------
    // LAYER 4: Foreground Mario Hologram (Rising cleanly from Center Console Lamp!)
    //          Transitions smoothly into Background-Left Hologram on Inspection!
    // ----------------------------------------------------------------------
    this.hologramGroup = new THREE.Group();
    this.hologramGroup.position.set(0.0, 0.12, 0.65);

    // Ensure maximum native texture sharpness for Mario's portrait
    holoTex.minFilter = THREE.LinearMipmapLinearFilter;
    holoTex.magFilter = THREE.LinearFilter;
    holoTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();

    const holoW = 2.75;
    const holoH = 3.55;
    this.holoW = holoW;
    this.holoH = holoH;

    const holoGeo = new THREE.PlaneGeometry(holoW, holoH, 1, 1);
    this.hologramMat = new THREE.ShaderMaterial({
      vertexShader: hologramVertexShader,
      fragmentShader: hologramFragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTexture: { value: holoTex },
        uTime: { value: 0 },
        uReveal: { value: 0.0 },
        uOpacity: { value: 1.0 },
        uAspect: { value: holoW / holoH },
        uBgHolo: { value: 0.0 },
        uWakePos: { value: this.wakePositions },
        uWakeStrength: { value: this.wakeStrengths }
      }
    });
    this.hologramMesh = new THREE.Mesh(holoGeo, this.hologramMat);
    this.hologramMesh.renderOrder = 18;
    this.hologramGroup.add(this.hologramMesh);

    // Sample spring-physics particle cloud directly from Mario's hologram image
    const { points, material: particleMat, physics } = buildHologramParticleCloud(
      holoTex.image,
      holoW,
      holoH
    );
    points.position.z = 0.03;
    points.renderOrder = 20;
    this.hologramParticles = points;
    this.hologramParticleMat = particleMat;
    this.particlePhysics = physics;
    this.hologramGroup.add(points);

    this.stageGroup.add(this.hologramGroup);

    // ----------------------------------------------------------------------
    // LAYER 5: Volumetric Golden Sunbeam (Top-Right) & Ambient Workshop Sparks
    // ----------------------------------------------------------------------
    const beamGeo = new THREE.PlaneGeometry(17.5, 10.5);
    this.beamMat = new THREE.ShaderMaterial({
      vertexShader: lightBeamVertexShader,
      fragmentShader: lightBeamFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.0 }
      }
    });
    const beamMesh = new THREE.Mesh(beamGeo, this.beamMat);
    beamMesh.position.set(0.3, 0.2, 1.9);
    beamMesh.renderOrder = 25;
    this.stageGroup.add(beamMesh);

    this.ambientDust = buildAmbientDust(640);
    this.ambientDust.mesh.renderOrder = 26;
    this.stageGroup.add(this.ambientDust.mesh);

    // Keep Startseite lab backdrop, hero stage & portal doors hidden while 3D Flags shine in pure dark space!
    if (this.bgMesh) this.bgMesh.visible = false;
    if (this.labDoors) this.labDoors.group.visible = false;
    if (this.centerGroup) this.centerGroup.visible = false;
    if (this.typoMesh) this.typoMesh.visible = false;
    this.hologramGroup.visible = false;
    if (this.baseRings) this.baseRings.group.visible = false;
    this.frames.forEach((f) => {
      f.group.visible = false;
    });
    if (this.aboutPortalFrame) {
      this.aboutPortalFrame.group.visible = false;
    }

    // Fit camera cleanly to current viewport aspect
    this._updateResponsiveCamera();
    this._startLoop();
  }

  /**
   * Materializes the 3 freestanding 3D Holographic Flags (DE / EN / PT) on boot
   * over a completely clean, seam-free dark stage (ZERO vertical door bar!).
   */
  showBootFlags() {
    this.isBootFlagsActive = true;
    this.bootFlagsGroup.visible = true;
    if (this.bgMesh) this.bgMesh.visible = false;
    if (this.labDoors) this.labDoors.group.visible = false;
    this._applyBootFlagsResponsiveLayout();

    const tl = gsap.timeline();
    tl.to(this.beamMat.uniforms.uIntensity, { value: 0.72, duration: 1.2 }, 0);

    this.bootFlags.forEach((f, idx) => {
      const st = 0.08 + idx * 0.1;
      f.particleMat.uniforms.uDisperse.value = 1.0;
      f.particleMat.uniforms.uOpacity.value = 0.88;
      f.flagMat.uniforms.uOpacity.value = 0.0;
      tl.to(f.particleMat.uniforms.uDisperse, { value: 0.0, duration: 0.95, ease: 'expo.out' }, st);
      tl.to(f.flagMat.uniforms.uOpacity, { value: 0.92, duration: 0.65, ease: 'power2.out' }, st + 0.14);
      tl.to(f.ringA.material, { opacity: f.ringA.userData.targetOpacity, duration: 0.6 }, st + 0.16);
      tl.to(f.ringB.material, { opacity: f.ringB.userData.targetOpacity, duration: 0.6 }, st + 0.2);
    });
  }

  /**
   * Re-draws the 3D glass panel headers in the active language (DE / EN / PT).
   */
  updatePanelLanguage(localizedMap, aboutLoc = null) {
    if (this.frames && localizedMap) {
      this.frames.forEach((f) => {
        const loc = localizedMap[f.id];
        if (!loc || !f.hudOverlayMat) return;
        const cvs = createLoftGlassHudCanvas(f.data, loc);
        const oldTex = f.hudOverlayMat.map;
        const newTex = new THREE.CanvasTexture(cvs);
        newTex.colorSpace = THREE.SRGBColorSpace;
        newTex.anisotropy = 8;
        f.hudOverlayMat.map = newTex;
        f.hudOverlayMat.needsUpdate = true;
        if (oldTex) oldTex.dispose();
      });
    }
    if (this.aboutPortalFrame && aboutLoc) {
      const cvs = createLoftGlassHudCanvas(this.aboutPortalFrame.data, aboutLoc);
      const oldTex = this.aboutPortalFrame.hudOverlayMat.map;
      const newTex = new THREE.CanvasTexture(cvs);
      newTex.colorSpace = THREE.SRGBColorSpace;
      newTex.anisotropy = 8;
      this.aboutPortalFrame.hudOverlayMat.map = newTex;
      this.aboutPortalFrame.hudOverlayMat.needsUpdate = true;
      if (oldTex) oldTex.dispose();
    }
  }

  /**
   * Cinematic 3-Beat Walk-Through-The-Door Boot Sequence:
   * 1) (0.00s -> 0.42s) The 3 freestanding 3D Flags dissolve cleanly into glowing stardust
   * 2) (0.34s -> 0.66s) ONLY AFTER the flags dissolve, the futuristic Titanium Lab Portal Door
   *    materializes cleanly into view with its cyan laser lock seam & unlocks!
   * 3) (0.68s -> 2.15s) Both door leaves slide apart while the 3D camera physically steps FORWARD
   *    through the open doorway (FOV 50 -> 42) into the Dark Console Lab as all 5 holograms rise!
   */
  playIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    this.isCameraTransitioning = true;

    // 1. Dissolve all 3 boot flags cleanly into sweeping holographic sand FIRST (door still hidden!)
    if (this.isBootFlagsActive && this.bootFlagsGroup) {
      this.isBootFlagsActive = false;
      this.hoveredBootLang = null;
      this.bootFlags.forEach((f) => {
        tl.to(f.particleMat.uniforms.uDisperse, { value: 1.75, duration: 0.52, ease: 'power2.in' }, 0);
        tl.to(f.particleMat.uniforms.uOpacity, { value: 0.0, duration: 0.46 }, 0.06);
        tl.to(f.flagMat.uniforms.uOpacity, { value: 0.0, duration: 0.28 }, 0);
        tl.to([f.ringA.material, f.ringB.material], { opacity: 0.0, duration: 0.26 }, 0);
      });
      tl.call(
        () => {
          this.bootFlagsGroup.visible = false;
        },
        null,
        0.54
      );
    }

    // 2. Materialize the closed Lab Portal Door ONLY AFTER the flags have blown away into sand!
    if (this.labDoors) {
      const doors = this.labDoors;
      tl.call(
        () => {
          doors.group.visible = true;
          doors.seamBar.scale.y = 1.0;
          doors.left.position.x = -4.6;
          doors.right.position.x = 4.6;
        },
        null,
        0.44
      );
      // Fade in the brushed titanium door leaves + etched lines + cyan unlock seam
      tl.to(doors.leafMats, { opacity: 1.0, duration: 0.26, ease: 'power2.out' }, 0.45);
      tl.to(doors.lineMats, { opacity: 0.26, duration: 0.26, ease: 'power2.out' }, 0.46);
      tl.to(doors.edgeMats, { opacity: 0.42, duration: 0.22, ease: 'power2.out' }, 0.48);
      tl.to(doors.seamMat, { opacity: 0.82, duration: 0.2, ease: 'power2.out' }, 0.48);

      // Once the closed door fully seals the screen (0.72s), unhide the Console Lab behind it!
      tl.call(
        () => {
          if (this.bgMesh) this.bgMesh.visible = true;
          this._restoreHeroStage();
          this.frames.forEach((f) => {
            const targetS = f.responsiveScale || 1;
            f.group.scale.set(targetS * 0.85, 0.05, targetS);
          });
          if (this.aboutPortalFrame) {
            const apS = this.aboutPortalFrame.responsiveScale || 1;
            this.aboutPortalFrame.group.scale.set(apS * 0.85, 0.05, apS);
          }
        },
        null,
        0.72
      );

      // Unlock laser seam (0.72s -> 0.90s) & slide both massive door leaves apart!
      tl.to(doors.seamBar.scale, { y: 0.0, duration: 0.2, ease: 'power2.in' }, 0.72);
      tl.to(doors.seamMat, { opacity: 0.0, duration: 0.2 }, 0.72);
      tl.to(doors.left.position, { x: -14.8, duration: 1.15, ease: 'power3.inOut' }, 0.82);
      tl.to(doors.right.position, { x: 14.8, duration: 1.15, ease: 'power3.inOut' }, 0.82);
      tl.to(doors.edgeMats, { opacity: 0.0, duration: 0.35 }, 1.55);
      tl.call(
        () => {
          doors.group.visible = false;
        },
        null,
        2.02
      );
    } else {
      if (this.bgMesh) this.bgMesh.visible = true;
      this._restoreHeroStage();
    }

    // 3. Physical walk-through camera dolly forward through the opening doorway + FOV 50 -> 42!
    const startZ = this.baseCameraPos.z + 3.25;
    tl.call(
      () => {
        this.camera.position.set(0, 0.22, startZ);
        this.camera.fov = 50;
        this.camera.updateProjectionMatrix();
      },
      null,
      0.72
    );

    tl.to(
      this.camera.position,
      {
        x: this.baseCameraPos.x,
        y: this.baseCameraPos.y,
        z: this.baseCameraPos.z,
        duration: 1.65,
        ease: 'power3.inOut',
        onComplete: () => {
          this.isCameraTransitioning = false;
        }
      },
      0.82
    );

    tl.to(
      this.camera,
      {
        fov: 42,
        duration: 1.65,
        ease: 'power3.inOut',
        onUpdate: () => this.camera.updateProjectionMatrix()
      },
      0.82
    );

    tl.to(
      this.cameraTarget,
      { x: 0, y: 0, z: 0, duration: 1.4, ease: 'power2.out' },
      0.82
    );

    tl.to(this.beamMat.uniforms.uIntensity, { value: 0.52, duration: 1.4 }, 0.95);

    // 4. Holographic glass panels rise smoothly out of the 4 outer console lamps!
    this.frames.forEach((f, idx) => {
      const targetS = f.responsiveScale || 1;
      tl.to(
        f.group.scale,
        { x: targetS, y: targetS, z: targetS, duration: 1.1, ease: 'expo.out' },
        1.1 + idx * 0.08
      );
    });
    if (this.aboutPortalFrame) {
      const apS = this.aboutPortalFrame.responsiveScale || 1;
      tl.to(
        this.aboutPortalFrame.group.scale,
        { x: apS, y: apS, z: apS, duration: 1.1, ease: 'expo.out' },
        1.1 + this.frames.length * 0.08
      );
    }

    // 5. Coalesce Mário's hologram right out of the center console emitter lamp!
    tl.to(
      this.hologramParticleMat.uniforms.uDisperse,
      { value: 0.0, duration: 2.0, ease: 'expo.out' },
      1.1
    );
    tl.to(
      this.hologramMat.uniforms.uReveal,
      { value: 1.25, duration: 1.55, ease: 'power2.inOut' },
      1.22
    );
  }

  /**
   * Triggers the sideways swipe-throw particle cloud from an outgoing frame
   * hurled toward the virtual workshop back wall.
   */
  _triggerSwipeBurst(fromFrame, throwDir) {
    if (!this.swipeBurst) return;
    const { points, material } = this.swipeBurst;
    gsap.killTweensOf(material.uniforms.uProgress);

    points.position.copy(fromFrame.group.position);
    points.rotation.copy(fromFrame.group.rotation);
    points.scale.set(1, 1, 1);
    points.visible = true;

    material.uniforms.uDirection.value = throwDir;
    material.uniforms.uProgress.value = 0;

    gsap.to(material.uniforms.uProgress, {
      value: 1,
      duration: 0.68,
      ease: 'power2.out',
      onComplete: () => {
        points.visible = false;
      }
    });
  }

  /**
   * Normalizes any frame that may have been mid-throw or mid-scan when a new
   * transition interrupts it.
   */
  _cleanInterruptedFrames(excludeIds = []) {
    this.frames.forEach((f) => {
      if (excludeIds.includes(f.id)) return;
      f.isThrowing = false;
      gsap.killTweensOf(f.group.position);
      gsap.killTweensOf(f.group.rotation);
      gsap.killTweensOf(f.group.scale);
      gsap.killTweensOf(f.artMat.uniforms.uDissolve);
      gsap.killTweensOf(f.artMat.uniforms.uScanProgress);
      f.group.position.copy(f.basePos);
      f.group.scale.set(1, 1, 1);
      f.artMat.uniforms.uDissolve.value = 0;
      f.artMat.uniforms.uScanProgress.value = 1.38;
      f.laserBar.group.visible = false;
      f.laserBar.coreMat.opacity = 0;
      f.laserBar.haloMat.opacity = 0;
    });
  }

  /**
   * Restores Loft Lab Central Console stage meshes and hides decoupled workbench bays.
   */
  _restoreHeroStage() {
    if (this.typoMesh) this.typoMesh.visible = false;
    if (this.centerGroup) this.centerGroup.visible = false;
    if (this.hologramGroup) this.hologramGroup.visible = true;
    if (this.baseRings) this.baseRings.group.visible = false;
    this.frames.forEach((f) => {
      f.group.visible = true;
    });
    if (this.aboutPortalFrame) {
      this.aboutPortalFrame.group.visible = true;
    }
    if (this.wbMeshes) {
      Object.values(this.wbMeshes).forEach((m) => {
        gsap.killTweensOf(m.position);
        gsap.killTweensOf(m.material);
        m.material.opacity = 0;
        m.visible = false;
      });
    }
  }

  /**
   * Hides the freestanding 3D Uplink holograms smoothly when leaving MOD-04.
   */
  _hideUplinkHolograms(tl) {
    this._restoreHeroStage();
    if (!this.isUplinkActive || !this.uplinkGroup) return;
    this.isUplinkActive = false;
    this.hoveredUplink = null;

    this.uplinkHolograms.forEach((h) => {
      tl.to(h.particleMat.uniforms.uDisperse, { value: 1.0, duration: 0.4, ease: 'power2.in' }, 0);
      tl.to(h.particleMat.uniforms.uOpacity, { value: 0.0, duration: 0.32 }, 0);
      tl.to(h.corePlaneMat.uniforms.uOpacity, { value: 0.0, duration: 0.3 }, 0);
      tl.to(h.coreMat, { opacity: 0.0, duration: 0.3 }, 0);
      tl.to(h.edgeMat, { opacity: 0.0, duration: 0.3 }, 0);
      tl.to([h.ringA.material, h.ringB.material], { opacity: 0.0, duration: 0.28 }, 0);
    });
    tl.call(
      () => {
        if (!this.isUplinkActive) this.uplinkGroup.visible = false;
      },
      null,
      0.42
    );
  }

  /**
   * DECOUPLED WORKBENCH ROOM TRAVEL:
   * Completely hides the Startseite console, Mário's hologram, and floating panels,
   * and slides smoothly through the lab to the selected category's dedicated
   * Workbench Bay backdrop where the central wall-projected monitor activates!
   */
  focusDiscipline(disciplineId, options = {}) {
    const targetMesh = this.wbMeshes[disciplineId];
    if (!targetMesh) return;

    const prevId = this.activeWbId || this.activeDisciplineId;
    const prevMesh = prevId && prevId !== disciplineId ? this.wbMeshes[prevId] : null;
    const prevFrame =
      !this.activeWbId && disciplineId
        ? this.frames.find((f) => f.id === disciplineId)
        : null;

    if (this.transitionTl) {
      this.transitionTl.kill();
    }
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.cameraTarget);
    gsap.killTweensOf(this.hologramGroup.position);
    gsap.killTweensOf(this.hologramGroup.scale);
    if (this.bgMesh) {
      gsap.killTweensOf(this.bgMesh.position);
      gsap.killTweensOf(this.bgMesh.material);
    }
    Object.values(this.wbMeshes).forEach((m) => {
      if (m !== prevMesh && m !== targetMesh) {
        gsap.killTweensOf(m.position);
        gsap.killTweensOf(m.material);
        m.material.opacity = 0;
        m.visible = false;
      }
    });
    if (this.labDoors) this.labDoors.group.visible = false;

    this.activeDisciplineId = disciplineId;
    this.activeWbId = disciplineId;
    this.hoveredFrame = null;
    this.isWorkshopEntered = true;
    this.isCameraTransitioning = true;

    let throwDir = -1;
    if (typeof options.direction === 'number' && options.direction !== 0) {
      throwDir = options.direction > 0 ? -1 : 1;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        this.isCameraTransitioning = false;
      }
    });
    this.transitionTl = tl;

    // Cleanly fade out Uplink logos if navigating directly from About Me
    if (this.isUplinkActive && this.uplinkGroup) {
      this.isUplinkActive = false;
      this.hoveredUplink = null;
      this.uplinkHolograms.forEach((h) => {
        tl.to(h.particleMat.uniforms.uOpacity, { value: 0, duration: 0.25 }, 0);
        tl.to(h.corePlaneMat.uniforms.uOpacity, { value: 0, duration: 0.25 }, 0);
        tl.to([h.coreMat, h.edgeMat, h.ringA.material, h.ringB.material], { opacity: 0, duration: 0.25 }, 0);
      });
      tl.call(
        () => {
          if (!this.isUplinkActive) this.uplinkGroup.visible = false;
        },
        null,
        0.28
      );
    }

    if (prevFrame) {
      this._triggerSwipeBurst(prevFrame, throwDir);
    }
    if (this.callbacks.onSwipeThrow) this.callbacks.onSwipeThrow(throwDir);

    // 1. Fade & hide Startseite Console Lab, Mário center hologram & all 4 floating cards
    if (this.bgMesh && this.bgMesh.visible) {
      tl.to(this.bgMesh.material, { opacity: 0, duration: 0.36, ease: 'power2.in' }, 0);
      tl.call(
        () => {
          if (this.activeWbId) this.bgMesh.visible = false;
        },
        null,
        0.38
      );
    }
    this.frames.forEach((f) => {
      f.laserBar.group.visible = false;
      f.group.visible = false;
    });
    if (this.aboutPortalFrame) {
      this.aboutPortalFrame.group.visible = false;
    }
    if (this.hologramGroup) {
      this.hologramGroup.visible = false;
    }

    // 2. Slide outgoing Workbench Bay sideways out of the frame
    const slideDist = 14.5;
    if (prevMesh) {
      gsap.killTweensOf(prevMesh.position);
      gsap.killTweensOf(prevMesh.material);
      tl.to(prevMesh.position, { x: throwDir * slideDist, duration: 0.72, ease: 'power3.inOut' }, 0);
      tl.to(prevMesh.material, { opacity: 0.0, duration: 0.56, ease: 'power2.in' }, 0.06);
      tl.call(
        () => {
          if (this.activeWbId !== prevId) prevMesh.visible = false;
        },
        null,
        0.74
      );
    }

    // 3. Slide incoming dedicated Workbench Bay smoothly into view
    gsap.killTweensOf(targetMesh.position);
    gsap.killTweensOf(targetMesh.material);
    targetMesh.visible = true;
    targetMesh.position.set(prevMesh ? -throwDir * slideDist : 0, 0, -2.6);
    targetMesh.material.opacity = 0.0;

    tl.to(
      targetMesh.position,
      { x: 0, y: 0, z: -2.6, duration: prevMesh ? 0.82 : 0.72, ease: 'power3.out' },
      prevMesh ? 0.04 : 0.0
    );
    tl.to(
      targetMesh.material,
      { opacity: 0.94, duration: 0.68, ease: 'power2.out' },
      0.06
    );

    // 4. Subtle spatial camera walk-over & settle facing the Workbench wall
    const wbCamZ = Math.max(6.4, this.baseCameraPos.z - 0.18);
    this.camera.position.x = -throwDir * (prevMesh ? 0.85 : 0.45);
    tl.to(
      this.camera.position,
      { x: 0, y: 0.04, z: wbCamZ, duration: 0.92, ease: 'power3.out' },
      0
    );
    tl.to(
      this.cameraTarget,
      { x: 0, y: 0.02, z: -2.6, duration: 0.9, ease: 'power3.out' },
      0
    );

    // Fire futuristic laser scan SFX as the wall monitor projects into focus
    tl.call(
      () => {
        if (this.callbacks.onLaserScan) this.callbacks.onLaserScan();
      },
      null,
      0.24
    );
  }

  /**
   * Returns smoothly to the Startseite Central Console Lab:
   * - Slides out any active Workbench Bay backdrop
   * - Restores the 3 discipline glass panels + 4th About Me portal panel on their 5 lamps
   * - Restores Mário's hologram cleanly centered (100% razor-sharp!)
   */
  resetFocus() {
    if (this.transitionTl) {
      this.transitionTl.kill();
    }
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.cameraTarget);
    gsap.killTweensOf(this.hologramGroup.position);
    gsap.killTweensOf(this.hologramGroup.scale);
    if (this.bgMesh) {
      gsap.killTweensOf(this.bgMesh.position);
      gsap.killTweensOf(this.bgMesh.material);
    }
    if (this.labDoors) this.labDoors.group.visible = false;

    const leavingWbId = this.activeWbId;
    this.activeDisciplineId = null;
    this.activeWbId = null;
    this.isWorkshopEntered = false;
    this.isCameraTransitioning = true;

    const tl = gsap.timeline({
      onComplete: () => {
        this.isCameraTransitioning = false;
      }
    });
    this.transitionTl = tl;
    this._hideUplinkHolograms(tl);

    if (leavingWbId && this.wbMeshes[leavingWbId]) {
      const m = this.wbMeshes[leavingWbId];
      gsap.killTweensOf(m.position);
      gsap.killTweensOf(m.material);
      tl.to(m.material, { opacity: 0.0, duration: 0.36, ease: 'power2.in' }, 0);
      tl.call(
        () => {
          if (!this.activeWbId) m.visible = false;
        },
        null,
        0.38
      );
    }

    if (this.callbacks.onSwipeThrow) this.callbacks.onSwipeThrow(1);

    if (this.bgMesh) {
      this.bgMesh.visible = true;
      this.bgMesh.position.set(0, 0, -3.2);
      tl.to(this.bgMesh.material, { opacity: 0.68, duration: 0.72, ease: 'power2.out' }, 0.04);
    }

    tl.to(
      this.camera.position,
      {
        x: this.baseCameraPos.x,
        y: this.baseCameraPos.y,
        z: this.baseCameraPos.z,
        duration: 0.92,
        ease: 'power3.inOut'
      },
      0.04
    );
    tl.to(
      this.cameraTarget,
      { x: 0, y: 0, z: 0, duration: 0.92, ease: 'power3.inOut' },
      0.04
    );

    // Restore all 3 discipline panels + 4th About Me portal panel over their console lamps
    this.frames.forEach((f) => {
      const targetS = f.responsiveScale || 1;
      f.isThrowing = true;
      f.group.visible = true;
      f.laserBar.group.visible = false;
      tl.to(
        f.group.position,
        {
          x: f.basePos.x,
          y: f.basePos.y,
          z: f.basePos.z,
          duration: 0.85,
          ease: 'power3.inOut',
          onComplete: () => {
            f.isThrowing = false;
          }
        },
        0.04
      );
      tl.to(
        f.group.rotation,
        { x: f.baseRot.x, y: f.baseRot.y, z: f.baseRot.z, duration: 0.85, ease: 'power3.inOut' },
        0.04
      );
      tl.to(
        f.group.scale,
        { x: targetS, y: targetS, z: targetS, duration: 0.85, ease: 'power3.inOut' },
        0.04
      );
      tl.to(f.artMat.uniforms.uSelected, { value: 0, duration: 0.4 }, 0.06);
      tl.to(f.artMat.uniforms.uDim, { value: 0, duration: 0.4 }, 0.06);
      tl.to(f.artMat.uniforms.uDissolve, { value: 0, duration: 0.3 }, 0);
      tl.to(f.artMat.uniforms.uScanProgress, { value: 1.38, duration: 0.4 }, 0);

      if (f.activeHalo) {
        tl.to([f.activeHalo.goldRing.material, f.activeHalo.cyanRing.material], { opacity: 0, duration: 0.35 }, 0);
      }
    });

    if (this.aboutPortalFrame) {
      const ap = this.aboutPortalFrame;
      const apS = ap.responsiveScale || 1;
      ap.group.visible = true;
      tl.to(ap.group.position, { x: ap.basePos.x, y: ap.basePos.y, z: ap.basePos.z, duration: 0.85, ease: 'power3.inOut' }, 0.04);
      tl.to(ap.group.rotation, { x: ap.baseRot.x, y: ap.baseRot.y, z: ap.baseRot.z, duration: 0.85, ease: 'power3.inOut' }, 0.04);
      tl.to(ap.group.scale, { x: apS, y: apS, z: apS, duration: 0.85, ease: 'power3.inOut' }, 0.04);
    }

    // Glide Mário's hologram smoothly back to center console emitter lamp (100% crisp rest mode!)
    const aspect = this.width / this.height;
    const isPortrait = aspect < 0.85;
    const visibleHalfW = (this.baseCameraPos.z - 0.65) * Math.tan(THREE.MathUtils.degToRad(21)) * aspect;
    const homeY = isPortrait ? 0.16 : 0.12;
    const homeScale = isPortrait
      ? Math.min(0.76, Math.max(0.56, visibleHalfW * 0.34))
      : aspect < 1.25
      ? 0.9
      : 1.0;
    this.hologramBaseY = homeY;
    this.hologramTargetPos = { x: 0, y: homeY, z: 0.65 };

    this.hologramGroup.visible = true;
    tl.to(
      this.hologramGroup.position,
      { x: 0, y: homeY, z: 0.65, duration: 0.9, ease: 'power3.inOut' },
      0.06
    );
    tl.to(
      this.hologramGroup.scale,
      { x: homeScale, y: homeScale, z: homeScale, duration: 0.9, ease: 'power3.inOut' },
      0.06
    );
    tl.to(this.hologramMat.uniforms.uBgHolo, { value: 0.0, duration: 0.65, ease: 'power2.out' }, 0.12);
    tl.to(this.hologramMat.uniforms.uOpacity, { value: 1.0, duration: 0.7 }, 0.16);
    tl.to(this.hologramParticleMat.uniforms.uOpacity, { value: 0.96, duration: 0.7 }, 0.16);
    tl.to(this.hologramParticleMat.uniforms.uDisperse, { value: 0.0, duration: 0.85, ease: 'expo.out' }, 0.14);
  }

  /**
   * Dedicated cinematic camera & 3D freestanding LinkedIn + XING Hologram Stage
   * for MOD-04 // ABOUT ME (ZERO boxes behind the logos!)
   */
  enterUplinkView() {
    const leavingWbId = this.activeWbId;

    if (this.transitionTl) {
      this.transitionTl.kill();
    }
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.cameraTarget);

    this.activeDisciplineId = null;
    this.activeWbId = null;
    this.isWorkshopEntered = true;
    this.isUplinkActive = true;
    this.isCameraTransitioning = true;

    const tl = gsap.timeline({
      onComplete: () => {
        this.isCameraTransitioning = false;
      }
    });
    this.transitionTl = tl;

    if (leavingWbId && this.wbMeshes[leavingWbId]) {
      const m = this.wbMeshes[leavingWbId];
      gsap.killTweensOf(m.position);
      gsap.killTweensOf(m.material);
      tl.to(m.material, { opacity: 0.0, duration: 0.34, ease: 'power2.in' }, 0);
      tl.call(
        () => {
          if (this.isUplinkActive) m.visible = false;
        },
        null,
        0.36
      );
    }

    if (this.bgMesh) {
      this.bgMesh.visible = true;
      this.bgMesh.position.set(0, 0, -3.2);
      tl.to(this.bgMesh.material, { opacity: 0.5, duration: 0.72, ease: 'power2.out' }, 0);
    }

    if (this.callbacks.onSwipeThrow) {
      this.callbacks.onSwipeThrow(-1);
    }

    // Kill any leftover hero tweens so Startseite elements NEVER bleed through!
    if (this.typoMesh) {
      gsap.killTweensOf(this.typoMesh.material);
      this.typoMesh.material.opacity = 0.0;
      this.typoMesh.visible = false;
    }
    gsap.killTweensOf(this.hologramMat.uniforms.uOpacity);
    gsap.killTweensOf(this.hologramMat.uniforms.uBgHolo);
    gsap.killTweensOf(this.hologramParticleMat.uniforms.uOpacity);
    gsap.killTweensOf(this.hologramParticleMat.uniforms.uDisperse);
    gsap.killTweensOf(this.hologramGroup.position);
    gsap.killTweensOf(this.hologramGroup.scale);

    // Keep Mário's razor-sharp 3D Hologram Portrait front-and-center in MOD-04 // ABOUT ME,
    // flanked cleanly on the left by 3D LinkedIn and on the right by 3D XING!
    const aspect = this.width / this.height;
    const uplinkCamZ =
      aspect < 0.85
        ? Math.min(10.6, Math.max(8.5, 4.4 / Math.max(aspect, 0.42)))
        : aspect < 1.3
        ? 7.6
        : 6.75;
    const aboutPortraitScale = aspect < 0.85 ? 0.56 : aspect < 1.25 ? 0.72 : 0.88;
    const aboutPortraitY = aspect < 0.85 ? 0.22 : 0.08;

    this.hologramGroup.visible = true;
    tl.to(
      this.hologramGroup.position,
      { x: 0, y: aboutPortraitY, z: 0.42, duration: 0.9, ease: 'power3.inOut' },
      0.04
    );
    tl.to(
      this.hologramGroup.scale,
      { x: aboutPortraitScale, y: aboutPortraitScale, z: aboutPortraitScale, duration: 0.9, ease: 'power3.inOut' },
      0.04
    );
    tl.to(this.hologramMat.uniforms.uBgHolo, { value: 0.0, duration: 0.65, ease: 'power2.out' }, 0.06);
    tl.to(this.hologramMat.uniforms.uOpacity, { value: 1.0, duration: 0.65, ease: 'power2.out' }, 0.06);
    tl.to(this.hologramParticleMat.uniforms.uOpacity, { value: 0.96, duration: 0.65 }, 0.06);
    tl.to(this.hologramParticleMat.uniforms.uDisperse, { value: 0.0, duration: 0.85, ease: 'expo.out' }, 0.06);

    if (this.baseRings) this.baseRings.group.visible = false;
    if (this.centerGroup) this.centerGroup.visible = false;
    if (this.labDoors) this.labDoors.group.visible = false;

    this.frames.forEach((f) => {
      f.group.visible = false;
    });
    if (this.aboutPortalFrame) {
      this.aboutPortalFrame.group.visible = false;
    }

    // Frame camera generously in front of Mário's central hologram + flanking LinkedIn & XING logos
    tl.to(
      this.camera.position,
      { x: 0, y: 0.14, z: uplinkCamZ, duration: 0.92, ease: 'power3.inOut' },
      0.04
    );
    tl.to(
      this.cameraTarget,
      { x: 0, y: 0.14, z: 0.95, duration: 0.92, ease: 'power3.inOut' },
      0.04
    );

    // Materialize the 2 centered, balanced 3D LinkedIn (Cyan) & XING (Amber) holograms
    this.uplinkGroup.visible = true;
    this._applyUplinkResponsiveLayout();

    this.uplinkHolograms.forEach((h, idx) => {
      const startAt = 0.18 + idx * 0.1;
      h.particleMat.uniforms.uDisperse.value = 1.0;
      h.particleMat.uniforms.uOpacity.value = 0.95;
      h.corePlaneMat.uniforms.uOpacity.value = 0.0;
      h.coreMat.opacity = 0.0;
      h.edgeMat.opacity = 0.0;
      h.ringA.material.opacity = 0.0;
      h.ringB.material.opacity = 0.0;

      tl.to(h.particleMat.uniforms.uDisperse, { value: 0.0, duration: 1.05, ease: 'expo.out' }, startAt);
      tl.to(h.corePlaneMat.uniforms.uOpacity, { value: 0.92, duration: 0.72, ease: 'power2.out' }, startAt + 0.16);
      tl.to(h.coreMat, { opacity: 0.34, duration: 0.72, ease: 'power2.out' }, startAt + 0.16);
      tl.to(h.edgeMat, { opacity: 0.92, duration: 0.68, ease: 'power2.out' }, startAt + 0.1);
      tl.to(h.ringA.material, { opacity: h.ringA.userData.targetOpacity, duration: 0.65 }, startAt + 0.18);
      tl.to(h.ringB.material, { opacity: h.ringB.userData.targetOpacity, duration: 0.65 }, startAt + 0.22);
    });

    tl.call(
      () => {
        if (this.callbacks.onLaserScan) this.callbacks.onLaserScan();
      },
      null,
      0.26
    );
  }

  /**
   * Cinematic "GRID OVERVIEW" camera fly-through behind the overview deck.
   */
  enterSystemView() {
    this._restoreHeroStage();
    if (this.bgMesh) {
      this.bgMesh.visible = true;
      gsap.to(this.bgMesh.material, { opacity: 0.68, duration: 0.6 });
    }
    if (this.uplinkGroup) this.uplinkGroup.visible = false;
    this.isUplinkActive = false;
    this.activeDisciplineId = null;
    this.activeWbId = null;
    this.isWorkshopEntered = true;

    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.cameraTarget);

    if (this.callbacks.onSwipeThrow) this.callbacks.onSwipeThrow(-1);

    gsap.to(this.camera.position, {
      x: 0,
      y: 0.15,
      z: 4.1,
      duration: 1.25,
      ease: 'power3.inOut'
    });

    gsap.to(this.cameraTarget, {
      x: 0,
      y: 0.1,
      z: -1.6,
      duration: 1.25,
      ease: 'power3.inOut'
    });

    gsap.to(this.hologramParticleMat.uniforms.uDisperse, {
      value: 0.45,
      duration: 1.0,
      ease: 'power2.out'
    });
    gsap.to(this.hologramMat.uniforms.uOpacity, { value: 0.2, duration: 0.8 });
  }

  setPointer(clientX, clientY) {
    this.pointerActive = true;
    this.pointerNDC.x = (clientX / this.width) * 2 - 1;
    this.pointerNDC.y = -(clientY / this.height) * 2 + 1;

    // Intersect ray with hologram plane to drive 3D force-field particle physics (zero GC alloc)
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hitPoint = this._hitPointTemp;
    if (this.raycaster.ray.intersectPlane(this.cursorPlane, hitPoint)) {
      const distMoved = hitPoint.distanceTo(this.prevCursorWorld);
      this.cursorSpeed = THREE.MathUtils.lerp(this.cursorSpeed, Math.min(distMoved * 5.0, 2.4), 0.4);
      this.prevCursorWorld.copy(hitPoint);
      this.cursorWorld.copy(hitPoint);
    }

    // Raycast against the 3 freestanding 3D Boot Language Flags (DE / EN / PT)
    if (this.isBootFlagsActive && this.bootFlagHitMeshes) {
      const hits = this.raycaster.intersectObjects(this.bootFlagHitMeshes, false);
      const hitLang = hits.length > 0 ? hits[0].object.userData.bootLang : null;
      if (hitLang !== this.hoveredBootLang) {
        this.hoveredBootLang = hitLang;
        if (this.callbacks.onBootFlagHover) {
          this.callbacks.onBootFlagHover(hitLang, clientX, clientY);
        }
      } else if (hitLang && this.callbacks.onFrameHoverMove) {
        this.callbacks.onFrameHoverMove(clientX, clientY);
      }
      return;
    }

    // Raycast against freestanding 3D Uplink Holograms when in MOD-05
    if (this.isUplinkActive && this.uplinkHitMeshes) {
      const hits = this.raycaster.intersectObjects(this.uplinkHitMeshes, false);
      const hitUplinkId = hits.length > 0 ? hits[0].object.userData.uplinkId : null;
      if (hitUplinkId !== this.hoveredUplink) {
        this.hoveredUplink = hitUplinkId;
        if (this.callbacks.onUplinkHover) {
          this.callbacks.onUplinkHover(hitUplinkId, clientX, clientY);
        }
      } else if (hitUplinkId && this.callbacks.onFrameHoverMove) {
        this.callbacks.onFrameHoverMove(clientX, clientY);
      }
      return;
    }

    // Raycast against the 3 discipline panels + 4th About Me portal card on the Startseite
    if (!this.isWorkshopEntered) {
      const hits = this.raycaster.intersectObjects(this.frameHitMeshes, false);
      const hitDiscId = hits.length > 0 ? hits[0].object.userData.disciplineId : null;

      if (hitDiscId !== this.hoveredFrame) {
        this.hoveredFrame = hitDiscId;
        if (this.callbacks.onFrameHover) {
          const disc =
            hitDiscId === ABOUT_PORTAL_CARD.id
              ? ABOUT_PORTAL_CARD
              : DISCIPLINES.find((d) => d.id === hitDiscId) || null;
          this.callbacks.onFrameHover(disc, clientX, clientY);
        }
      } else if (hitDiscId && this.callbacks.onFrameHoverMove) {
        this.callbacks.onFrameHoverMove(clientX, clientY);
      }
    }
  }

  setHoveredBootFlag(lang) {
    this.hoveredBootLang = lang || null;
  }

  setHoveredUplink(id) {
    this.hoveredUplink = id || null;
  }

  clearPointer() {
    this.pointerActive = false;
    this.cursorWorld.set(99, 99, 0.85);
    this.cursorSpeed = 0;
  }

  /**
   * Fresh coordinate raycasting on tap/click (fixes iOS Safari where pointermove
   * does not precede a direct touch tap!).
   */
  handleClick(clientX, clientY) {
    const hasCoords = typeof clientX === 'number' && typeof clientY === 'number';
    if (hasCoords) {
      this._clickNDC.set(
        (clientX / this.width) * 2 - 1,
        -(clientY / this.height) * 2 + 1
      );
      this.camera.updateMatrixWorld();
      this.raycaster.setFromCamera(this._clickNDC, this.camera);
    }

    if (this.isBootFlagsActive && this.bootFlagHitMeshes) {
      if (hasCoords) {
        this.bootFlagsGroup.updateMatrixWorld(true);
        const hits = this.raycaster.intersectObjects(this.bootFlagHitMeshes, false);
        if (hits.length > 0) {
          return { type: 'boot-flag', lang: hits[0].object.userData.bootLang };
        }
      }
      if (this.hoveredBootLang) {
        return { type: 'boot-flag', lang: this.hoveredBootLang };
      }
      return null;
    }

    if (this.isUplinkActive && this.uplinkHitMeshes) {
      if (hasCoords) {
        this.uplinkGroup.updateMatrixWorld(true);
        const hits = this.raycaster.intersectObjects(this.uplinkHitMeshes, false);
        if (hits.length > 0) {
          return { type: 'uplink', id: hits[0].object.userData.uplinkId };
        }
      }
      if (this.hoveredUplink) {
        return { type: 'uplink', id: this.hoveredUplink };
      }
      return null;
    }

    if (this.isWorkshopEntered) return null;

    if (hasCoords && this.frameHitMeshes.length) {
      this.stageGroup.updateMatrixWorld(true);
      const hits = this.raycaster.intersectObjects(this.frameHitMeshes, false);
      if (hits.length > 0) {
        if (hits[0].object.userData.isAboutPortal) {
          return { type: 'about-portal' };
        }
        return { type: 'discipline', id: hits[0].object.userData.disciplineId };
      }
    }
    if (this.hoveredFrame) {
      if (this.hoveredFrame === ABOUT_PORTAL_CARD.id) {
        return { type: 'about-portal' };
      }
      return { type: 'discipline', id: this.hoveredFrame };
    }
    return null;
  }

  _projectHitbox(rootObj, halfW, halfH) {
    this._projA.set(0, 0, 0).applyMatrix4(rootObj.matrixWorld).project(this.camera);
    this._projB.set(halfW, 0, 0).applyMatrix4(rootObj.matrixWorld).project(this.camera);
    this._projC.set(0, halfH, 0).applyMatrix4(rootObj.matrixWorld).project(this.camera);

    const cx = (this._projA.x * 0.5 + 0.5) * this.width;
    const cy = (-this._projA.y * 0.5 + 0.5) * this.height;
    const rx = Math.abs(((this._projB.x * 0.5 + 0.5) * this.width) - cx);
    const ry = Math.abs(((-this._projC.y * 0.5 + 0.5) * this.height) - cy);

    return {
      x: cx,
      y: cy,
      w: Math.max(64, rx * 2.1),
      h: Math.max(64, ry * 2.1)
    };
  }

  _emitProjectedHitboxes() {
    if (!this.callbacks.onProjectedHitboxes) return;
    if (this.isBootFlagsActive && this.bootFlagsGroup && this.bootFlagsGroup.visible) {
      this.camera.updateMatrixWorld();
      const boxes = this.bootFlags.map((f) => ({
        lang: f.lang,
        ...this._projectHitbox(f.root, 0.96, 0.88)
      }));
      // Clamp widths strictly below sibling spacing so adjacent flags never overlap on narrow phones
      if (boxes.length === 3) {
        const gapL = Math.abs(boxes[1].x - boxes[0].x);
        const gapR = Math.abs(boxes[2].x - boxes[1].x);
        const maxW = Math.max(58, Math.min(gapL, gapR) * 0.92);
        boxes.forEach((b) => {
          b.w = Math.min(b.w, maxW);
        });
      }
      this.callbacks.onProjectedHitboxes({ bootFlags: boxes, uplink: null });
    } else if (this.isUplinkActive && this.uplinkGroup && this.uplinkGroup.visible) {
      this.camera.updateMatrixWorld();
      const boxes = this.uplinkHolograms.map((h) => ({
        id: h.id,
        ...this._projectHitbox(h.root, 1.32, 1.32)
      }));
      if (boxes.length === 2) {
        const gap = Math.abs(boxes[1].x - boxes[0].x);
        // Leave clear center gap so Mário's portrait stays unobstructed for sandy hover!
        const maxW = Math.max(76, gap * 0.44);
        boxes.forEach((b) => {
          b.w = Math.min(b.w, maxW);
        });
      }
      this.callbacks.onProjectedHitboxes({ bootFlags: null, uplink: boxes });
    }
  }

  _applyBootFlagsResponsiveLayout() {
    if (!this.bootFlagsGroup || !this.bootFlags) return;
    const aspect = this.width / this.height;
    if (aspect < 0.85) {
      // Exact smartphone frustum fit: guarantees DE / EN / PT 3D flags NEVER clip on 360px-430px phones!
      const bootCamZ = Math.min(10.6, Math.max(8.4, 4.4 / Math.max(aspect, 0.42)));
      const halfW = (bootCamZ - 0.95) * Math.tan(THREE.MathUtils.degToRad(21)) * aspect;
      const s = Math.min(0.56, Math.max(0.4, halfW / 2.95));
      const spacing = Math.min(1.88, (halfW * 0.64) / s);
      this.bootFlagsGroup.scale.setScalar(s);
      this.bootFlagsGroup.position.y = 0.24;
      this.bootFlags[0].root.position.x = -spacing;
      this.bootFlags[1].root.position.x = 0.0;
      this.bootFlags[2].root.position.x = spacing;
    } else if (aspect < 1.25) {
      this.bootFlagsGroup.scale.setScalar(0.78);
      this.bootFlagsGroup.position.y = 0.2;
      this.bootFlags[0].root.position.x = -1.92;
      this.bootFlags[1].root.position.x = 0.0;
      this.bootFlags[2].root.position.x = 1.92;
    } else {
      this.bootFlagsGroup.scale.setScalar(0.92);
      this.bootFlagsGroup.position.y = 0.22;
      this.bootFlags[0].root.position.x = -2.15;
      this.bootFlags[1].root.position.x = 0.0;
      this.bootFlags[2].root.position.x = 2.15;
    }
  }

  _applyUplinkResponsiveLayout() {
    if (!this.uplinkGroup || !this.uplinkHolograms) return;
    const aspect = this.width / this.height;
    if (aspect < 0.85) {
      // Exact smartphone frustum fit: LinkedIn (left), Mário (center), XING (right) with 0 clipping!
      const uplinkCamZ = Math.min(10.6, Math.max(8.5, 4.4 / Math.max(aspect, 0.42)));
      const halfW = (uplinkCamZ - 0.95) * Math.tan(THREE.MathUtils.degToRad(21)) * aspect;
      const s = Math.min(0.48, Math.max(0.36, halfW / 3.4));
      const flankX = Math.min(2.45, (halfW * 0.68) / s);
      this.uplinkGroup.scale.setScalar(s);
      this.uplinkGroup.position.y = 0.22;
      this.uplinkHolograms[0].root.position.x = -flankX;
      this.uplinkHolograms[1].root.position.x = flankX;
    } else if (aspect < 1.25) {
      // Tablet / narrow landscape
      this.uplinkGroup.scale.setScalar(0.72);
      this.uplinkGroup.position.y = 0.24;
      this.uplinkHolograms[0].root.position.x = -2.55;
      this.uplinkHolograms[1].root.position.x = 2.55;
    } else {
      // Desktop widescreen: wide symmetrical flank around Mário's central hologram
      this.uplinkGroup.scale.setScalar(0.86);
      this.uplinkGroup.position.y = 0.26;
      this.uplinkHolograms[0].root.position.x = -2.82;
      this.uplinkHolograms[1].root.position.x = 2.82;
    }
  }

  _updateResponsiveCamera() {
    const aspect = this.width / this.height;
    const isPortrait = aspect < 0.85;
    const isTablet = aspect >= 0.85 && aspect < 1.25;

    // 1. Camera distance tailored cleanly per aspect first so we know exact visibleHalfW!
    const targetAspect = 16 / 9;
    let zScale = 1.0;
    if (isPortrait) {
      zScale = Math.min(1.62, Math.max(1.24, 0.92 / Math.max(aspect, 0.42)));
    } else if (aspect < targetAspect) {
      zScale = Math.min(1.45, targetAspect / aspect);
    }
    this.baseCameraPos.z = 7.45 * zScale;

    const visibleHalfW = this.baseCameraPos.z * Math.tan(THREE.MathUtils.degToRad(21)) * aspect;

    // 1b. Cover-scale Central Lab backdrop & all dedicated Workbench Bay backdrops (ZERO black bars!)
    const vFovTan = Math.tan(THREE.MathUtils.degToRad(21));
    if (this.bgMesh) {
      const distToBg = this.baseCameraPos.z + 3.2;
      const neededH = distToBg * vFovTan * 2.08;
      const neededW = neededH * aspect;
      const bgScale = Math.max(1.0, neededH / 10.4, neededW / 18.5);
      this.bgMesh.scale.setScalar(bgScale);
    }
    if (this.wbMeshes) {
      const wbCamZ = Math.max(6.4, this.baseCameraPos.z - 0.18);
      const distToWb = wbCamZ + 2.6;
      const neededH = distToWb * vFovTan * 2.12;
      const neededW = neededH * aspect;
      const wbScale = Math.max(1.0, neededH / 10.4, neededW / 18.5);
      Object.values(this.wbMeshes).forEach((m) => {
        m.scale.setScalar(wbScale);
      });
    }

    // 2. Adapt 3 discipline panels + 4th About Me portal card:
    //    exact 5-lamp alignment on Desktop/Tablet, crisp 2x2 grid on Portrait Phones!
    const allConsolePanels = this.aboutPortalFrame
      ? [...this.frames, this.aboutPortalFrame]
      : [...this.frames];
    if (allConsolePanels.length) {
      allConsolePanels.forEach((f, idx) => {
        const dPos = f.data.position;
        if (isPortrait) {
          const signX = idx % 2 === 0 ? -1 : 1;
          const isTop = idx < 2;
          const colX = Math.min(1.56, visibleHalfW * 0.52);
          f.basePos.set(signX * colX, isTop ? 1.62 : -1.24, 0.0);
          f.responsiveScale = Math.min(0.56, Math.max(0.42, (visibleHalfW * 0.86) / 2.28));
          if (f.beamCone) f.beamCone.mesh.visible = false;
        } else if (isTablet) {
          f.basePos.set(dPos.x * 0.82, dPos.y * 1.02, dPos.z);
          f.responsiveScale = 0.84;
          if (f.beamCone) f.beamCone.mesh.visible = true;
        } else {
          f.basePos.set(dPos.x, dPos.y, dPos.z);
          f.responsiveScale = 1.0;
          if (f.beamCone) f.beamCone.mesh.visible = true;
        }
        if (!f.isThrowing && this.activeDisciplineId !== f.id) {
          f.group.scale.setScalar(f.responsiveScale);
        }
      });
    }

    // 3. Position Mário cleanly over the center console emitter lamp (and centered on portrait phones)
    if (this.hologramGroup) {
      this.hologramBaseY = isPortrait ? 0.16 : 0.12;
      if (!this.activeWbId && !this.isUplinkActive) {
        const hScale = isPortrait
          ? Math.min(0.74, Math.max(0.56, visibleHalfW * 0.34))
          : isTablet
          ? 0.9
          : 1.0;
        this.hologramGroup.scale.setScalar(hScale);
        this.hologramGroup.position.y = this.hologramBaseY;
      }
    }

    if (!this.activeWbId && !this.isWorkshopEntered) {
      this.camera.position.z = this.baseCameraPos.z;
    }

    // 4. Keep MOD-05 About Me logos & Boot Flags cleanly scaled on live window resize
    this._applyBootFlagsResponsiveLayout();
    this._applyUplinkResponsiveLayout();
    if (this.isBootFlagsActive) {
      const bootCamZ = isPortrait
        ? Math.min(10.6, Math.max(8.4, 4.4 / Math.max(aspect, 0.42)))
        : isTablet
        ? 7.2
        : 6.4;
      this.camera.position.set(0, 0.14, bootCamZ);
      this.cameraTarget.set(0, 0.14, 0.95);
    }
    if (this.isUplinkActive) {
      const uplinkCamZ = isPortrait
        ? Math.min(10.6, Math.max(8.5, 4.4 / Math.max(aspect, 0.42)))
        : aspect < 1.3
        ? 7.6
        : 6.75;
      this.camera.position.z = uplinkCamZ;
    }
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.width, this.height);
    const pr = Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(pr);

    if (this.hologramParticleMat) {
      this.hologramParticleMat.uniforms.uPixelRatio.value = pr;
    }
    if (this.ambientDust) {
      this.ambientDust.material.uniforms.uPixelRatio.value = pr;
    }
    if (this.swipeBurst) {
      this.swipeBurst.material.uniforms.uPixelRatio.value = pr;
    }
    if (this.uplinkHolograms) {
      this.uplinkHolograms.forEach((h) => {
        h.particleMat.uniforms.uPixelRatio.value = pr;
      });
    }
    if (this.bootFlags) {
      this.bootFlags.forEach((f) => {
        f.particleMat.uniforms.uPixelRatio.value = pr;
      });
    }

    this._updateResponsiveCamera();
  }

  _updateHologramForceField(dt, elapsed) {
    if (!this.hologramGroup || !this.particlePhysics) return;

    // 1. Decay all portrait dissolve wake slots smoothly
    const wakeDecay = Math.exp(-3.6 * dt);
    for (let i = 0; i < 8; i++) {
      this.wakeStrengths[i] *= wakeDecay;
      if (this.wakeStrengths[i] < 0.002) this.wakeStrengths[i] = 0;
    }

    // 2. Transform cursor into hologram local space for exact pixel alignment
    //    Active both on Startseite AND inside MOD-05 // ABOUT ME!
    const canInteract =
      this.pointerActive && !this.activeWbId && (!this.isWorkshopEntered || this.isUplinkActive);

    let hoveringPortrait = false;
    let cx = 99;
    let cy = 99;

    if (canInteract) {
      this.hologramGroup.updateMatrixWorld();
      this.localCursorTemp.copy(this.cursorWorld);
      this.hologramGroup.worldToLocal(this.localCursorTemp);
      cx = this.localCursorTemp.x;
      cy = this.localCursorTemp.y;

      const halfW = this.holoW * 0.52;
      const halfH = this.holoH * 0.52;
      if (Math.abs(cx) < halfW && Math.abs(cy) < halfH) {
        hoveringPortrait = true;
        const uvX = cx / this.holoW + 0.5;
        const uvY = cy / this.holoH + 0.5;

        // Refresh active wake trail node (creates fluid trailing dissolve on fast swipes)
        const prevSlot = this.wakePositions[this.wakeIndex];
        const movedEnough = Math.hypot(uvX - prevSlot.x, uvY - prevSlot.y) > 0.03;
        if (movedEnough || elapsed - this.lastWakeTime > 0.045) {
          this.wakeIndex = (this.wakeIndex + 1) % 8;
          this.lastWakeTime = elapsed;
        }
        this.wakePositions[this.wakeIndex].set(uvX, uvY);
        this.wakeStrengths[this.wakeIndex] = 0.96;
      }
    }

    // 3. Spring-damper force-field particle solver (fast idle early-out: 0 CPU cost when settled!)
    const p = this.particlePhysics;
    if (!hoveringPortrait && !p.needsZeroPass) return;
    const {
      count,
      homePos,
      offsets,
      velocities,
      excites,
      randoms,
      swirlSigns,
      offsetAttr,
      exciteAttr
    } = p;

    const fieldRadius = 0.88;
    const fieldRadiusSq = fieldRadius * fieldRadius;
    const springK = 14.2;
    const damping = Math.exp(-5.1 * dt);
    const exciteDecay = Math.exp(-3.0 * dt);
    const motionBoost = 1.0 + Math.min(this.cursorSpeed * 0.78, 1.8);

    let anyActive = false;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const hx = homePos[i3];
      const hy = homePos[i3 + 1];

      let ox = offsets[i3];
      let oy = offsets[i3 + 1];
      let oz = offsets[i3 + 2];
      let vx = velocities[i3];
      let vy = velocities[i3 + 1];
      let vz = velocities[i3 + 2];
      let ex = excites[i];

      let disturbed = false;

      if (hoveringPortrait) {
        const dx = hx + ox * 0.35 - cx;
        const dy = hy + oy * 0.35 - cy;
        const distSq = dx * dx + dy * dy;

        if (distSq < fieldRadiusSq) {
          disturbed = true;
          const dist = Math.sqrt(distSq) + 0.0001;
          const falloff = 1.0 - dist / fieldRadius;
          const falloffSq = falloff * falloff;

          const nx = dx / dist;
          const ny = dy / dist;
          const swirl = swirlSigns[i];
          const randFactor = 0.65 + randoms[i] * 0.75;

          // Strong sandy holographic force-field scatter + turbulent swirl + gentle thermal lift
          const radialForce = (18.8 * falloffSq * motionBoost) * randFactor;
          const swirlForce = (7.9 * falloff * motionBoost) * swirl * randFactor;
          const zForce = (13.2 * falloffSq * motionBoost) * randFactor;
          const sandWindX = (2.6 * falloff * motionBoost) * (randoms[i] - 0.35);
          const sandDriftY = (2.1 * falloff * motionBoost) * (0.25 + randoms[i] * 0.75);

          vx += (nx * radialForce - ny * swirlForce + sandWindX) * dt;
          vy += (ny * radialForce + nx * swirlForce + sandDriftY) * dt;
          vz += zForce * dt;

          ex = Math.max(ex, Math.min(1.0, falloff * 1.9));
        }
      }

      if (
        disturbed ||
        Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 0.0006 ||
        Math.abs(vx) + Math.abs(vy) + Math.abs(vz) > 0.0006 ||
        ex > 0.003
      ) {
        anyActive = true;

        // Critically-damped Hookean spring smoothly returns particle to exact sharp pixel
        vx += -ox * springK * dt;
        vy += -oy * springK * dt;
        vz += -oz * springK * dt;

        vx *= damping;
        vy *= damping;
        vz *= damping;

        ox += vx * dt;
        oy += vy * dt;
        oz += vz * dt;

        const disp = Math.sqrt(ox * ox + oy * oy + oz * oz * 0.5);
        const dispExcite = Math.min(1.0, disp * 2.8);
        ex = Math.max(dispExcite, ex * exciteDecay);

        if (!disturbed && disp < 0.0012 && Math.abs(vx) + Math.abs(vy) + Math.abs(vz) < 0.004 && ex < 0.006) {
          ox = 0;
          oy = 0;
          oz = 0;
          vx = 0;
          vy = 0;
          vz = 0;
          ex = 0;
        }

        offsets[i3] = ox;
        offsets[i3 + 1] = oy;
        offsets[i3 + 2] = oz;
        velocities[i3] = vx;
        velocities[i3 + 1] = vy;
        velocities[i3 + 2] = vz;
        excites[i] = ex;
      }
    }

    if (anyActive || p.needsZeroPass) {
      offsetAttr.needsUpdate = true;
      exciteAttr.needsUpdate = true;
      p.needsZeroPass = anyActive;
    }
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
    if (this.isPaused) {
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = 0;
      }
    } else if (!this._rafId && this._animateFn) {
      this._lastFrameTime = this.clock.getElapsedTime();
      this._rafId = requestAnimationFrame(this._animateFn);
    }
  }

  _startLoop() {
    this._lastFrameTime = 0;
    const animate = () => {
      if (this.isPaused) {
        this._rafId = 0;
        return;
      }
      this._rafId = requestAnimationFrame(animate);
      const t = this.clock.getElapsedTime();
      const dt = Math.max(0, Math.min(t - this._lastFrameTime, 0.05));
      this._lastFrameTime = t;

      // Smooth damped pointer for luxurious cinema camera parallax
      this.smoothPointer.x = THREE.MathUtils.lerp(this.smoothPointer.x, this.pointerNDC.x, 0.055);
      this.smoothPointer.y = THREE.MathUtils.lerp(this.smoothPointer.y, this.pointerNDC.y, 0.055);
      this.cursorSpeed = THREE.MathUtils.lerp(this.cursorSpeed, 0, 0.08);

      // Update global shader clocks & cursor uniforms
      if (this.coreMat) this.coreMat.uniforms.uTime.value = t;
      if (this.beamMat) this.beamMat.uniforms.uTime.value = t;

      if (this.ambientDust) {
        this.ambientDust.material.uniforms.uTime.value = t;
        this.ambientDust.material.uniforms.uCursorWorld.value.copy(this.cursorWorld);
      }

      // Hologram mesh & hover force-field sand particle physics
      if (this.hologramMat && this.hologramParticleMat) {
        this.hologramMat.uniforms.uTime.value = t;
        this.hologramParticleMat.uniforms.uTime.value = t;

        // Keep Hero Y synced when in Startseite mode; preserve GSAP Y in About Me mode
        if (!this.activeWbId && !this.isUplinkActive && !this.isCameraTransitioning) {
          this.hologramGroup.position.y = this.hologramBaseY ?? 0.12;
        }
        this.hologramGroup.rotation.y = this.smoothPointer.x * 0.065;
        this.hologramGroup.rotation.x = -this.smoothPointer.y * 0.03;

        this._updateHologramForceField(dt, t);
      }

      // Rotate subtle holographic orbital projector rings & central CAD calibration arcs
      if (this.baseRings) {
        this.baseRings.ring1.rotation.y = t * 0.22;
        this.baseRings.ring2.rotation.y = -t * 0.14;
        this.baseRings.ring3.rotation.y = t * 0.34;
      }
      if (this.centerBezel && this.centerBezel.outerRing) {
        this.centerBezel.outerRing.rotation.z = Math.sin(t * 0.18) * 0.08;
        this.centerBezel.innerArcRing.rotation.z = -Math.sin(t * 0.24) * 0.12;
      }

      // Update each of the 4 independent floating 3D Loft Lab Glass Panels
      this.frames.forEach((f) => {
        f.artMat.uniforms.uTime.value = t;
        const isHovered = this.hoveredFrame === f.id;
        const isActive = this.activeDisciplineId === f.id;
        const targetHover = isHovered ? 1.0 : 0.0;
        f.artMat.uniforms.uHover.value = THREE.MathUtils.lerp(
          f.artMat.uniforms.uHover.value,
          targetHover,
          0.1
        );

        // Gently levitate around either Startseite basePos OR active Carousel slot!
        if (!f.isThrowing) {
          const anchor = this.activeDisciplineId ? f.carouselPos : f.basePos;
          const bobAmp = isActive ? 0.035 : 0.055;
          const bobY = Math.sin(t * 0.85 + f.floatPhase) * bobAmp;
          const bobX = Math.cos(t * 0.62 + f.floatPhase) * 0.02;
          f.group.position.x = anchor.x + bobX;
          f.group.position.y = anchor.y + bobY;

          const zLift = isHovered && !isActive ? 0.24 : 0.0;
          f.group.position.z = THREE.MathUtils.lerp(f.group.position.z, anchor.z + zLift, 0.1);
        }

        // Spin golden-cyan equatorial halo on the active centerpiece module!
        if (f.activeHalo) {
          f.activeHalo.goldRing.rotation.y = t * 0.32;
          f.activeHalo.cyanRing.rotation.y = -t * 0.24;
        }

        // Gently orbit the 3D CAD dimensioning rings around each floating panel
        if (f.bezel.outerRing && f.bezel.innerArcRing) {
          const speedMult = isHovered || isActive ? 2.2 : 1.0;
          f.bezel.outerRing.rotation.z += dt * 0.12 * speedMult * (f.basePos.x < 0 ? 1 : -1);
          f.bezel.innerArcRing.rotation.z -= dt * 0.16 * speedMult * (f.basePos.x < 0 ? 1 : -1);
        }

        // Brighten frame HUD lines on hover / active
        f.bezel.innerLineMat.opacity = THREE.MathUtils.lerp(
          f.bezel.innerLineMat.opacity,
          isHovered || isActive ? 0.95 : 0.48,
          0.1
        );
      });

      // Animate 4th Console Lamp "About Me" portal panel identically to discipline panels
      if (this.aboutPortalFrame && this.aboutPortalFrame.group.visible) {
        const ap = this.aboutPortalFrame;
        ap.artMat.uniforms.uTime.value = t;
        const isApHov = this.hoveredFrame === ap.id;
        ap.artMat.uniforms.uHover.value = THREE.MathUtils.lerp(
          ap.artMat.uniforms.uHover.value,
          isApHov ? 1.0 : 0.0,
          0.1
        );
        const bobY = Math.sin(t * 0.85 + ap.floatPhase) * 0.055;
        const bobX = Math.cos(t * 0.62 + ap.floatPhase) * 0.02;
        ap.group.position.x = ap.basePos.x + bobX;
        ap.group.position.y = ap.basePos.y + bobY;
        const zLift = isApHov ? 0.24 : 0.0;
        ap.group.position.z = THREE.MathUtils.lerp(ap.group.position.z, ap.basePos.z + zLift, 0.1);
        if (ap.bezel.outerRing && ap.bezel.innerArcRing) {
          const speedMult = isApHov ? 2.2 : 1.0;
          ap.bezel.outerRing.rotation.z -= dt * 0.12 * speedMult;
          ap.bezel.innerArcRing.rotation.z += dt * 0.16 * speedMult;
        }
        ap.bezel.innerLineMat.opacity = THREE.MathUtils.lerp(
          ap.bezel.innerLineMat.opacity,
          isApHov ? 0.95 : 0.52,
          0.1
        );
      }

      // Update the 3 freestanding 3D Boot Language Flags (DE / EN / PT)
      if (this.isBootFlagsActive && this.bootFlagsGroup && this.bootFlagsGroup.visible) {
        this.bootFlagsGroup.updateMatrixWorld();

        this.bootFlags.forEach((f) => {
          const isHov = this.hoveredBootLang === f.lang;
          f.flagMat.uniforms.uTime.value = t;
          f.particleMat.uniforms.uTime.value = t;

          const nextHov = THREE.MathUtils.lerp(f.flagMat.uniforms.uHover.value, isHov ? 1.0 : 0.0, 0.12);
          f.flagMat.uniforms.uHover.value = nextHov;
          f.particleMat.uniforms.uHoverBoost.value = nextHov;

          // Gentle zero-gravity levitation & 3D tilt toward cursor
          f.root.position.y = Math.sin(t * 1.2 + f.phase) * 0.075;
          const rotY = Math.sin(t * 0.65 + f.phase) * 0.18 + this.smoothPointer.x * (isHov ? 0.34 : 0.14);
          const rotX = Math.cos(t * 0.55 + f.phase) * 0.05 - this.smoothPointer.y * (isHov ? 0.24 : 0.1);
          f.sculptureGroup.rotation.y = THREE.MathUtils.lerp(f.sculptureGroup.rotation.y, rotY, 0.09);
          f.sculptureGroup.rotation.x = THREE.MathUtils.lerp(f.sculptureGroup.rotation.x, rotX, 0.09);

          const targetS = isHov ? 1.15 : 1.0;
          const curS = THREE.MathUtils.lerp(f.root.scale.x, targetS, 0.1);
          f.root.scale.setScalar(curS);

          const rSpeed = isHov ? 2.5 : 1.0;
          f.ringA.rotation.z += dt * 0.3 * rSpeed;
          f.ringB.rotation.z -= dt * 0.24 * rSpeed;

          // Interactive cursor force-field particle dispersion on each 3D Flag (idle early-out!)
          const p = f.physics;
          let cx = 99;
          let cy = 99;
          let hoveringFlag = false;
          if (this.pointerActive) {
            this.localCursorTemp.copy(this.cursorWorld);
            f.sculptureGroup.worldToLocal(this.localCursorTemp);
            cx = this.localCursorTemp.x;
            cy = this.localCursorTemp.y;
            if (Math.abs(cx) < 1.1 && Math.abs(cy) < 0.85) hoveringFlag = true;
          }
          if (!hoveringFlag && !p.needsZeroPass) return;

          const radius = 0.76;
          const r2 = radius * radius;
          const k = 13.5;
          const damp = Math.exp(-5.0 * dt);
          const exDecay = Math.exp(-2.9 * dt);
          const boost = 1.0 + Math.min(this.cursorSpeed * 0.75, 1.8);
          let dirty = false;

          for (let i = 0; i < p.count; i++) {
            const i3 = i * 3;
            let ox = p.offsets[i3];
            let oy = p.offsets[i3 + 1];
            let oz = p.offsets[i3 + 2];
            let vx = p.velocities[i3];
            let vy = p.velocities[i3 + 1];
            let vz = p.velocities[i3 + 2];
            let ex = p.excites[i];
            let hit = false;

            if (hoveringFlag) {
              const dx = p.homePos[i3] + ox * 0.3 - cx;
              const dy = p.homePos[i3 + 1] + oy * 0.3 - cy;
              const dSq = dx * dx + dy * dy;
              if (dSq < r2) {
                hit = true;
                const d = Math.sqrt(dSq) + 0.0001;
                const fl = 1.0 - d / radius;
                const fl2 = fl * fl;
                const nx = dx / d;
                const ny = dy / d;
                const rf = (16.8 * fl2 * boost) * (0.6 + p.randoms[i] * 0.9);
                const sf = (7.4 * fl * boost) * p.swirlSigns[i];
                const windX = (2.8 * fl * boost) * (p.randoms[i] - 0.3);
                vx += (nx * rf - ny * sf + windX) * dt;
                vy += (ny * rf + nx * sf + 1.8 * fl * p.randoms[i]) * dt;
                vz += (11.5 * fl2 * boost) * dt;
                ex = Math.max(ex, Math.min(1.0, fl * 1.8));
              }
            }

            if (
              hit ||
              Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 0.0006 ||
              Math.abs(vx) + Math.abs(vy) + Math.abs(vz) > 0.0006 ||
              ex > 0.004
            ) {
              dirty = true;
              vx = (vx - ox * k * dt) * damp;
              vy = (vy - oy * k * dt) * damp;
              vz = (vz - oz * k * dt) * damp;
              ox += vx * dt;
              oy += vy * dt;
              oz += vz * dt;
              const disp = Math.sqrt(ox * ox + oy * oy + oz * oz * 0.5);
              ex = Math.max(Math.min(1.0, disp * 2.5), ex * exDecay);
              if (!hit && disp < 0.0012 && ex < 0.008) {
                ox = oy = oz = vx = vy = vz = ex = 0;
              }
              p.offsets[i3] = ox;
              p.offsets[i3 + 1] = oy;
              p.offsets[i3 + 2] = oz;
              p.velocities[i3] = vx;
              p.velocities[i3 + 1] = vy;
              p.velocities[i3 + 2] = vz;
              p.excites[i] = ex;
            }
          }

          if (dirty || p.needsZeroPass) {
            p.offsetAttr.needsUpdate = true;
            p.exciteAttr.needsUpdate = true;
            p.needsZeroPass = dirty;
          }
        });
      }

      // Update freestanding 3D LinkedIn & XING Hologram Logos (levitation, 3D tilt, orbital rings & particle force field!)
      if (this.isUplinkActive && this.uplinkGroup && this.uplinkGroup.visible) {
        this.uplinkGroup.updateMatrixWorld();

        this.uplinkHolograms.forEach((h) => {
          const isHov = this.hoveredUplink === h.id;

          // Update animated hologram core & particle clocks + hover brilliance
          h.corePlaneMat.uniforms.uTime.value = t;
          h.particleMat.uniforms.uTime.value = t;
          const nextHover = THREE.MathUtils.lerp(h.corePlaneMat.uniforms.uHover.value, isHov ? 1.0 : 0.0, 0.1);
          h.corePlaneMat.uniforms.uHover.value = nextHover;
          h.particleMat.uniforms.uHoverBoost.value = nextHover;

          // Smooth zero-gravity 3D levitation centered optically in the open middle stage
          h.root.position.y = Math.sin(t * 1.15 + h.phase) * 0.085;
          const targetRotY =
            Math.sin(t * 0.65 + h.phase) * 0.26 +
            this.smoothPointer.x * (isHov ? 0.36 : 0.16);
          const targetRotX =
            Math.cos(t * 0.55 + h.phase) * 0.07 -
            this.smoothPointer.y * (isHov ? 0.26 : 0.11);
          h.sculptureGroup.rotation.y = THREE.MathUtils.lerp(h.sculptureGroup.rotation.y, targetRotY, 0.08);
          h.sculptureGroup.rotation.x = THREE.MathUtils.lerp(h.sculptureGroup.rotation.x, targetRotX, 0.08);

          // Balanced size (~25 % smaller) with crisp hover pop
          const targetScale = isHov ? 1.04 : 0.92;
          const curS = THREE.MathUtils.lerp(h.root.scale.x, targetScale, 0.1);
          h.root.scale.setScalar(curS);
          h.coreMat.emissiveIntensity = THREE.MathUtils.lerp(
            h.coreMat.emissiveIntensity,
            isHov ? 1.55 : 0.85,
            0.1
          );

          // Counter-rotating orbital Stark CAD rings around each floating logo
          const rSpeed = isHov ? 2.6 : 1.0;
          h.ringA.rotation.z += dt * 0.28 * rSpeed;
          h.ringA.rotation.y = Math.sin(t * 0.4 + h.phase) * 0.38;
          h.ringB.rotation.z -= dt * 0.22 * rSpeed;
          h.ringB.rotation.x = -0.42 + Math.cos(t * 0.35 + h.phase) * 0.22;

          // Interactive cursor force-field particle dispersion on the 3D logo (idle early-out!)
          const p = h.physics;
          let cx = 99;
          let cy = 99;
          let hoveringLogo = false;

          if (this.pointerActive) {
            this.localCursorTemp.copy(this.cursorWorld);
            h.sculptureGroup.worldToLocal(this.localCursorTemp);
            cx = this.localCursorTemp.x;
            cy = this.localCursorTemp.y;
            if (Math.hypot(cx, cy) < 1.55) hoveringLogo = true;
          }
          if (!hoveringLogo && !p.needsZeroPass) return;

          const radius = 0.98;
          const r2 = radius * radius;
          const k = 12.8;
          const damp = Math.exp(-4.9 * dt);
          const exDecay = Math.exp(-2.8 * dt);
          const boost = 1.0 + Math.min(this.cursorSpeed * 0.78, 1.85);
          let dirty = false;

          for (let i = 0; i < p.count; i++) {
            const i3 = i * 3;
            let ox = p.offsets[i3];
            let oy = p.offsets[i3 + 1];
            let oz = p.offsets[i3 + 2];
            let vx = p.velocities[i3];
            let vy = p.velocities[i3 + 1];
            let vz = p.velocities[i3 + 2];
            let ex = p.excites[i];
            let hit = false;

            if (hoveringLogo) {
              const dx = p.homePos[i3] + ox * 0.3 - cx;
              const dy = p.homePos[i3 + 1] + oy * 0.3 - cy;
              const dSq = dx * dx + dy * dy;
              if (dSq < r2) {
                hit = true;
                const d = Math.sqrt(dSq) + 0.0001;
                const f = 1.0 - d / radius;
                const f2 = f * f;
                const nx = dx / d;
                const ny = dy / d;
                const rf = (19.6 * f2 * boost) * (0.6 + p.randoms[i] * 0.9);
                const sf = (8.6 * f * boost) * p.swirlSigns[i];
                const windX = (3.1 * f * boost) * (p.randoms[i] - 0.35);
                vx += (nx * rf - ny * sf + windX) * dt;
                vy += (ny * rf + nx * sf + 2.0 * f * p.randoms[i]) * dt;
                vz += (13.8 * f2 * boost) * dt;
                ex = Math.max(ex, Math.min(1.0, f * 1.9));
              }
            }

            if (
              hit ||
              Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 0.0006 ||
              Math.abs(vx) + Math.abs(vy) + Math.abs(vz) > 0.0006 ||
              ex > 0.004
            ) {
              dirty = true;
              vx = (vx - ox * k * dt) * damp;
              vy = (vy - oy * k * dt) * damp;
              vz = (vz - oz * k * dt) * damp;
              ox += vx * dt;
              oy += vy * dt;
              oz += vz * dt;
              const disp = Math.sqrt(ox * ox + oy * oy + oz * oz * 0.5);
              ex = Math.max(Math.min(1.0, disp * 2.5), ex * exDecay);
              if (!hit && disp < 0.0012 && ex < 0.008) {
                ox = oy = oz = vx = vy = vz = ex = 0;
              }
              p.offsets[i3] = ox;
              p.offsets[i3 + 1] = oy;
              p.offsets[i3 + 2] = oz;
              p.velocities[i3] = vx;
              p.velocities[i3 + 1] = vy;
              p.velocities[i3 + 2] = vz;
              p.excites[i] = ex;
            }
          }

          if (dirty || p.needsZeroPass) {
            p.offsetAttr.needsUpdate = true;
            p.exciteAttr.needsUpdate = true;
            p.needsZeroPass = dirty;
          }
        });
      }

      // Stage parallax when in Hero wide-angle mode OR inside a dedicated Workbench Bay
      if (
        !this.isCameraTransitioning &&
        !this.isBootFlagsActive &&
        (this.activeWbId || (!this.activeDisciplineId && !this.isWorkshopEntered))
      ) {
        const pxAmp = this.activeWbId ? 0.24 : 0.46;
        const pyAmp = this.activeWbId ? 0.14 : 0.28;
        this.camera.position.x = THREE.MathUtils.lerp(
          this.camera.position.x,
          this.smoothPointer.x * pxAmp,
          0.06
        );
        this.camera.position.y = THREE.MathUtils.lerp(
          this.camera.position.y,
          0.05 + this.smoothPointer.y * pyAmp,
          0.06
        );
      }

      this.camera.lookAt(this.cameraTarget);
      this._emitProjectedHitboxes();
      this.renderer.render(this.scene, this.camera);
    };

    this._animateFn = animate;
    animate();
  }
}
