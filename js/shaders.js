// ============================================================================
// CUSTOM WEBGL SHADERS — TONY STARK DIGITAL WORKSHOP
// ============================================================================

/**
 * 1. MARIO HOLOGRAM PORTRAIT SHADER (RAZOR-SHARP AT REST -> FORCE-FIELD DISPERSION ON HOVER)
 * Renders the portrait at 100% native crispness with zero blur, haze, or
 * scattering when idle. Only where the cursor force-field disturbs the portrait
 * does the solid surface softly dissolve with a cyan/amber rim as particles
 * burst outward, then seamlessly heals back to razor-sharp clarity.
 */
export const hologramVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const hologramFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uReveal;
  uniform float uOpacity;
  uniform float uAspect;
  uniform float uBgHolo; // 0.0 = 100% razor-sharp foreground, 1.0 = translucent background hologram mode
  uniform vec2 uWakePos[8];
  uniform float uWakeStrength[8];

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;

    // Evaluate smooth holographic force-field wake along recent cursor trail
    float field = 0.0;
    vec2 pushDir = vec2(0.0);
    for (int i = 0; i < 8; i++) {
      float strength = uWakeStrength[i];
      if (strength > 0.002) {
        vec2 diff = uv - uWakePos[i];
        diff.x *= uAspect;
        float dist = length(diff);
        float radius = 0.25;
        float localField = smoothstep(radius, 0.015, dist) * strength;
        if (localField > field) {
          field = localField;
          pushDir = dist > 0.0001 ? normalize(diff) : vec2(0.0);
        }
      }
    }

    // 100% razor-sharp native sample at rest (zero offset when field == 0)
    float chromaShift = field * 0.0085;
    vec2 sampleUv = uv - pushDir * field * 0.012;

    vec3 texColor;
    if (chromaShift > 0.0002) {
      float r = texture2D(uTexture, sampleUv + vec2(chromaShift, 0.0)).r;
      float g = texture2D(uTexture, sampleUv).g;
      float b = texture2D(uTexture, sampleUv - vec2(chromaShift, 0.0)).b;
      texColor = vec3(r, g, b);
    } else {
      texColor = texture2D(uTexture, uv).rgb;
    }

    // Clean pitch-black background cutout while preserving crisp portrait detail
    float lum = dot(texColor, vec3(0.299, 0.587, 0.114));
    float baseAlpha = smoothstep(0.028, 0.175, lum);

    // Gentle projector fade only at the very bottom & outer margins
    float bottomFade = smoothstep(0.015, 0.16, uv.y);
    float sideFade = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x);
    float topFade = smoothstep(1.0, 0.93, uv.y);
    float mask = bottomFade * sideFade * topFade;

    // Vertical materialize reveal wipe on initial page load
    float revealEdge = smoothstep(uReveal - 0.16, uReveal, 1.0 - uv.y);
    float revealAlpha = 1.0 - revealEdge;
    float revealFlash = exp(-abs((1.0 - uv.y) - uReveal) * 30.0)
      * step(0.01, uReveal) * step(uReveal, 1.02);

    // Force-field carve-out: dissolve solid pixels directly under active cursor wake
    // so the outward-flying particles visually emerge from the portrait itself
    float dissolve = smoothstep(0.18, 0.88, field);
    float rimGlow = smoothstep(0.04, 0.42, field) * (1.0 - smoothstep(0.45, 0.95, field));

    vec3 cyanTint = vec3(0.22, 0.86, 1.0);
    vec3 amberTint = vec3(1.0, 0.72, 0.28);
    vec3 fieldTint = mix(cyanTint, amberTint, smoothstep(0.32, 0.75, uv.x));

    vec3 finalColor = texColor;
    // Only add holographic glow along the disturbed force-field rim or intro scanline
    finalColor += fieldTint * rimGlow * (0.65 + lum * 0.6);
    finalColor += cyanTint * revealFlash * 1.15;

    // Background Hologram Mode (when inspecting a module in center stage):
    // shifts Mário smoothly into a translucent cyan-tinted lab hologram with fine scanlines
    if (uBgHolo > 0.005) {
      float bgScan = 0.86 + 0.14 * sin(uv.y * 260.0 - uTime * 3.2);
      vec3 holoShift = mix(finalColor, vec3(lum) * vec3(0.42, 0.88, 1.05) + finalColor * 0.45, 0.52);
      finalColor = mix(finalColor, holoShift * bgScan, uBgHolo);
    }

    float bgAlphaScale = mix(1.0, 0.72, uBgHolo);
    float alpha = clamp(baseAlpha * mask * revealAlpha * (1.0 - dissolve * 0.92) * bgAlphaScale * uOpacity, 0.0, 1.0);
    if (alpha < 0.008) discard;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

/**
 * 2. INTERACTIVE HOLOGRAM FORCE-FIELD PARTICLE SHADER
 * Completely invisible at rest (0% blur/haze over the sharp portrait).
 * Driven by real per-particle spring-damper physics on hover: particles burst
 * outward from the cursor force field, ignite with a cyan/amber holographic
 * shimmer, and glide smoothly back into the razor-sharp image.
 */
export const hologramParticlesVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDisperse;
  uniform float uOpacity;

  attribute vec3 aOffset;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aRandom;
  attribute float aExcite;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vExcite;
  varying float vRandom;

  void main() {
    vec3 pos = position + aOffset;
    vRandom = aRandom;

    // Active energy: strictly 0 when idle and intro complete
    float energy = max(aExcite, uDisperse);
    vExcite = energy;

    // Organic sandy wind-turbulence drift while particles are airborne (0 at rest!)
    if (energy > 0.008) {
      float t = uTime * 3.2 + aRandom * 31.4;
      pos.x += sin(t * 1.15 + position.y * 2.4) * 0.055 * energy;
      pos.y += cos(t * 0.92 + position.x * 2.1) * 0.042 * energy + energy * aRandom * 0.045;
    }

    // Intro materialization scatter (uDisperse: 1 -> 0) — fine sweeping sand cloud
    if (uDisperse > 0.001) {
      vec3 explodeDir = normalize(vec3(
        sin(aRandom * 43.17) + 0.28,
        cos(aRandom * 29.31) * 0.85 + 0.14,
        sin(aRandom * 71.13) * 0.9 + 0.38
      ));
      pos += explodeDir * uDisperse * (1.85 + aRandom * 3.1);
    }

    // Blend true portrait pixel color with warm sandy gold & electric cyan dust
    vec3 cyanShimmer = vec3(0.28, 0.92, 1.0);
    vec3 sandAmber = vec3(1.0, 0.78, 0.36);
    vec3 fineSand = vec3(0.96, 0.86, 0.64);
    float sideMix = smoothstep(-0.62, 0.82, position.x) * 0.65 + aRandom * 0.35;
    vec3 shimmerCol = mix(cyanShimmer, sandAmber, sideMix);
    shimmerCol = mix(shimmerCol, fineSand, step(0.82, aRandom) * 0.45);
    vColor = mix(aColor * 1.12, shimmerCol, clamp(energy * 0.76, 0.0, 0.84));

    // Zero alpha at rest -> 100% crisp portrait with no particle fog!
    float twinkle = 0.76 + 0.24 * sin(uTime * 13.0 + aRandom * 73.1);
    vAlpha = smoothstep(0.012, 0.19, energy) * uOpacity * twinkle * (1.0 - uDisperse * 0.38);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Fine granular sand distribution: mostly sharp tiny grains + occasional bright motes
    float grainScale = mix(0.68, 1.45, aRandom * aRandom);
    float size = aSize * grainScale * (0.85 + energy * 1.25) * uPixelRatio;
    gl_PointSize = energy > 0.008 ? clamp(size * (9.2 / max(-mvPosition.z, 1.0)), 1.15, 11.5) : 0.0;
  }
`;

export const hologramParticlesFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vExcite;
  varying float vRandom;

  void main() {
    if (vAlpha < 0.006) discard;

    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    // Slight angular grain facet asymmetry so grains feel tactile & sandy, not soft bokeh circles
    cxy *= mix(vec2(1.0, 1.0), vec2(1.22, 0.84), step(0.5, fract(vRandom * 17.3)));
    float r2 = dot(cxy, cxy);
    if (r2 > 1.0) discard;

    float core = exp(-r2 * 9.8);
    float speck = smoothstep(0.72, 0.08, r2) * 0.42;
    float intensity = core * 1.15 + speck;

    vec3 col = vColor * (1.05 + core * 0.85 + vExcite * 0.45);
    gl_FragColor = vec4(col, clamp(intensity * vAlpha, 0.0, 1.0));
  }
`;

/**
 * 3. FLOATING HOLOGRAPHIC FRAME ARTWORK SHADER
 * Supports:
 * - Normal high-res metallic/amber display with glass scan & sheen
 * - Vertical bottom-to-top Cyan Laser Scan materialization (uScanProgress):
 *   draws live edge-detected blue CAD wireframe + blueprint grid first,
 *   then fills with realistic metallic & amber textures behind the laser!
 * - Rapid wireframe + pixel fragmentation dissolve (uDissolve) during swipe-throw!
 */
export const frameArtVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const frameArtFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uSelected;
  uniform vec3 uAccent;
  uniform float uDim;
  uniform float uScanProgress;
  uniform float uDissolve;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float getLuma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  void main() {
    // Subtle zoom-in on hover inside the frame glass
    vec2 centered = vUv - 0.5;
    float zoom = 1.0 - uHover * 0.045 - uSelected * 0.03;
    vec2 uv = centered * zoom + 0.5;

    vec3 col = texture2D(uTexture, uv).rgb;
    float luma = getLuma(col);

    // Live 4-tap Sobel-like CAD edge detection directly from the artwork texture
    vec2 px = vec2(0.0026, 0.0034);
    float lL = getLuma(texture2D(uTexture, uv - vec2(px.x, 0.0)).rgb);
    float lR = getLuma(texture2D(uTexture, uv + vec2(px.x, 0.0)).rgb);
    float lD = getLuma(texture2D(uTexture, uv - vec2(0.0, px.y)).rgb);
    float lU = getLuma(texture2D(uTexture, uv + vec2(0.0, px.y)).rgb);
    float edge = clamp(length(vec2(lR - lL, lU - lD)) * 6.2, 0.0, 1.0);

    // Precision CAD blueprint coordinate grid
    vec2 gridUv = uv * vec2(28.0, 21.0);
    vec2 gFrac = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), vec2(0.001));
    float gridLine = 1.0 - min(min(gFrac.x, gFrac.y), 1.0);
    float majorGrid = (1.0 - min(
      abs(fract(uv.x * 7.0 - 0.5) - 0.5) * 42.0,
      abs(fract(uv.y * 5.25 - 0.5) - 0.5) * 42.0
    ));
    majorGrid = clamp(majorGrid, 0.0, 1.0);

    vec3 cadCyan = vec3(0.14, 0.84, 1.0);
    vec3 cadDeep = vec3(0.02, 0.10, 0.18);
    vec3 cadWireCol = cadDeep
      + cadCyan * (edge * 1.45 + gridLine * 0.22 + majorGrid * 0.18)
      + vec3(0.55, 0.95, 1.0) * pow(edge, 2.0) * 0.7;

    // Slight atmospheric desaturation when idle, full vibrancy on hover/select
    float satBoost = mix(0.88, 1.14, max(uHover, uSelected));
    col = mix(vec3(luma), col, satBoost);

    // Subtle glass scanlines + travelling holographic telemetry scan pulse
    float scan = 0.955 + 0.045 * sin(vUv.y * 250.0 - uTime * 2.4);
    col *= scan;

    float telemetryY = fract(uTime * 0.14);
    float telemetryLine = exp(-abs(vUv.y - telemetryY) * 85.0) * (0.14 + uHover * 0.22);
    col += mix(uAccent, vec3(1.0, 0.78, 0.36), 0.32) * telemetryLine;

    // Diagonal glass sheen sweep on hover
    float diag = vUv.x * 0.7 + vUv.y * 0.7;
    float sheenPos = fract(uTime * 0.35);
    float sheen = exp(-abs(diag - sheenPos * 1.6 + 0.15) * 16.0) * (0.08 + uHover * 0.22);
    col += mix(vec3(1.0), uAccent, 0.45) * sheen;

    // Subtle inner rim vignette + accent edge glow on hover
    vec2 edgeDist = min(vUv, 1.0 - vUv);
    float border = smoothstep(0.0, 0.09, min(edgeDist.x, edgeDist.y));
    float rimGlow = (1.0 - border) * (0.14 + uHover * 0.55 + uSelected * 0.65);

    col *= mix(0.74, 1.0, border);
    col += uAccent * rimGlow * 0.55;

    // ----------------------------------------------------------------------
    // BEAT 3: VERTICAL BOTTOM-TO-TOP CYAN LASER-SCAN MATERIALIZATION
    // ----------------------------------------------------------------------
    float alpha = 1.0;
    if (uScanProgress < 1.32) {
      // Wireframe leading zone appears FIRST as laser sweeps upward from 0 -> 1
      float wireFront = uScanProgress;
      // Realistic metal & amber texture fills in right behind the CAD wireframe band
      float texFront = uScanProgress - 0.26;

      float hasWire = 1.0 - smoothstep(wireFront - 0.025, wireFront + 0.015, vUv.y);
      float hasTex = 1.0 - smoothstep(texFront - 0.08, texFront + 0.02, vUv.y);

      // Sharp glowing cyan laser beams at both the wireframe front & texture fill front
      float leadLaser = exp(-abs(vUv.y - wireFront) * 90.0) * step(0.005, wireFront) * step(wireFront, 1.06);
      float fillLaser = exp(-abs(vUv.y - texFront) * 58.0) * step(0.005, texFront) * step(texFront, 1.04);

      vec3 scanColor = mix(cadWireCol, col, hasTex);
      scanColor += vec3(0.32, 0.96, 1.0) * leadLaser * 1.65;
      scanColor += vec3(1.0, 0.78, 0.36) * fillLaser * 0.65;

      // Faint ghost CAD blueprint above the laser waiting to materialize
      vec3 ghostCol = cadCyan * (gridLine * 0.14 + edge * 0.18);
      col = mix(ghostCol, scanColor, hasWire);
      alpha = mix(0.14, 1.0, hasWire);
    }

    // ----------------------------------------------------------------------
    // BEAT 1: WIREFRAME & PIXEL-PARTICLE DISSOLVE FOR SIDEWAYS THROW
    // ----------------------------------------------------------------------
    if (uDissolve > 0.002) {
      // Phase 1: strip rapidly into glowing cyan CAD wireframe
      float wireMix = smoothstep(0.0, 0.42, uDissolve);
      col = mix(col, cadWireCol * 1.35, wireMix);

      // Phase 2: holographic cell fragmentation dissolve
      vec2 cell = floor(vUv * vec2(44.0, 34.0));
      float cellRand = hash21(cell);
      float cut = smoothstep(uDissolve * 1.15 - 0.18, uDissolve * 1.15, cellRand);
      float edgeFlash = smoothstep(0.0, 0.18, abs(cellRand - uDissolve * 1.15));
      col += mix(cadCyan, vec3(1.0, 0.75, 0.3), cellRand) * (1.0 - edgeFlash) * 1.2 * uDissolve;
      alpha *= cut * (1.0 - smoothstep(0.75, 1.0, uDissolve));
    }

    // Dim non-selected frames slightly when another frame is inspected
    col *= mix(1.0, 0.68, uDim);

    // Translucent Loft Lab Hologram Glass feel (lets sunlit architecture subtly breathe through)
    float glassAlpha = mix(0.84, 0.96, max(uSelected, uHover));
    glassAlpha *= mix(1.0, 0.72, uDim);
    alpha *= glassAlpha;

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * 6. SWIPE-THROW HOLOGRAM DISSOLVE PARTICLES SHADER
 * Erupts from the outgoing 3D frame and whips sideways toward the virtual
 * workshop wall with cyan/amber plasma streaks during section transitions.
 */
export const swipeParticlesVertexShader = /* glsl */ `
  uniform float uProgress;
  uniform float uDirection; // -1 = throw left, +1 = throw right
  uniform float uPixelRatio;

  attribute vec3 aVelocity;
  attribute float aSeed;
  attribute float aSize;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    float t = clamp(uProgress, 0.0, 1.0);
    // Ease-out burst + accelerating whip toward the virtual workshop wall
    float burst = 1.0 - pow(1.0 - t, 2.4);
    float whip = t * t;

    vec3 pos = position;
    // Scatter outward first like blown sand, then whip sideways & back toward the wall
    pos.x += aVelocity.x * burst * 1.05 + uDirection * (4.1 + aSeed * 3.4) * whip;
    pos.y += aVelocity.y * burst * 1.02 + sin(aSeed * 21.0 + t * 7.5) * 0.34 * burst + t * 0.22;
    pos.z += aVelocity.z * burst * 0.65 - (2.6 + aSeed * 1.6) * whip;

    // Fade in instantly as frame dissolves, then dissipate cleanly at the wall
    float fadeIn = smoothstep(0.0, 0.1, t);
    float fadeOut = 1.0 - smoothstep(0.58, 1.0, t);
    vAlpha = fadeIn * fadeOut;
    vSeed = aSeed;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float grain = mix(0.65, 1.45, aSeed * aSeed);
    float pSize = aSize * grain * (0.95 + burst * 0.75) * uPixelRatio;
    gl_PointSize = vAlpha > 0.01 ? clamp(pSize * (10.5 / max(-mvPos.z, 1.0)), 1.2, 10.5) : 0.0;
  }
`;

export const swipeParticlesFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vSeed;

  void main() {
    if (vAlpha < 0.01) discard;
    vec2 p = 2.0 * gl_PointCoord - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float core = exp(-r2 * 9.5);
    float speck = smoothstep(0.75, 0.12, r2) * 0.38;
    vec3 cyan = vec3(0.24, 0.90, 1.0);
    vec3 amber = vec3(1.0, 0.78, 0.34);
    vec3 col = mix(cyan, amber, smoothstep(0.45, 0.85, vSeed)) * (1.12 + core * 0.9);

    gl_FragColor = vec4(col, (core + speck) * vAlpha);
  }
`;

/**
 * 7. FREESTANDING 3D UPLINK HOLOGRAM LOGO PARTICLE SHADER
 * Always visibly glowing as a dense high-res holographic particle sculpture
 * (LinkedIn Cyan & XING Amber) AND physically scatters/swirls around cursor!
 */
export const uplinkParticlesVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDisperse;
  uniform float uOpacity;
  uniform float uHoverBoost;

  attribute vec3 aOffset;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aRandom;
  attribute float aExcite;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vExcite;
  varying float vRandom;

  void main() {
    vec3 pos = position + aOffset;
    vRandom = aRandom;

    // Subtle living granular micro-drift in 3D space (slightly amplified when excited!)
    float jitterAmp = 0.022 + aExcite * 0.065;
    pos.z += sin(uTime * 2.2 + aRandom * 6.2831) * jitterAmp;
    pos.x += sin(uTime * 3.1 + aRandom * 23.7) * aExcite * 0.048;
    pos.y += cos(uTime * 2.6 + aRandom * 19.3) * aExcite * 0.042;

    // Dramatic sweeping sand blow-away / coalesce animation when entering/leaving!
    if (uDisperse > 0.001) {
      vec3 explodeDir = normalize(vec3(
        sin(aRandom * 51.7) + 0.32,
        cos(aRandom * 37.3) * 0.8 + 0.2,
        sin(aRandom * 83.1) * 0.9 + 0.35
      ));
      pos += explodeDir * uDisperse * (1.95 + aRandom * 3.4);
    }

    vExcite = clamp(aExcite + uHoverBoost * 0.42, 0.0, 1.0);

    // Warm sparkling sand highlight on excited grains
    vec3 sparkCol = mix(vec3(0.88, 0.98, 1.0), vec3(1.0, 0.88, 0.62), step(0.62, aRandom));
    vColor = mix(aColor * (1.12 + uHoverBoost * 0.35), sparkCol, aExcite * 0.65);

    // Crisp granular twinkle while shimmering/blowing
    float twinkle = 0.78 + 0.22 * sin(uTime * 11.5 + aRandom * 61.3);
    vAlpha = (0.76 + aExcite * 0.24) * uOpacity * twinkle * (1.0 - uDisperse * 0.36);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // Finer, sharper sand grain point sizes
    float grain = mix(0.62, 1.42, aRandom * aRandom);
    float size = aSize * grain * (0.95 + aExcite * 0.75 + uHoverBoost * 0.18) * uPixelRatio;
    gl_PointSize = vAlpha > 0.01 ? clamp(size * (10.4 / max(-mvPos.z, 1.0)), 1.25, 11.5) : 0.0;
  }
`;

export const uplinkParticlesFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vExcite;
  varying float vRandom;

  void main() {
    if (vAlpha < 0.01) discard;
    vec2 p = 2.0 * gl_PointCoord - 1.0;
    p *= mix(vec2(1.0, 1.0), vec2(1.24, 0.82), step(0.5, fract(vRandom * 19.7)));
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float core = exp(-r2 * 9.2);
    float speck = smoothstep(0.7, 0.08, r2) * 0.42;
    vec3 col = vColor * (1.12 + core * 0.88 + vExcite * 0.45);
    gl_FragColor = vec4(col, clamp((core + speck) * vAlpha, 0.0, 1.0));
  }
`;

/**
 * 8. FREESTANDING 3D UPLINK HOLOGRAM CORE PLANE SHADER
 * Composites a razor-sharp 1024px glowing logo canvas with pitch-black
 * transparency, animated holographic scanlines, and hover brilliance.
 */
export const uplinkCoreVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const uplinkCoreFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uHover;
  uniform vec3 uTint;

  varying vec2 vUv;

  void main() {
    vec3 tex = texture2D(uTexture, vUv).rgb;
    float lum = dot(tex, vec3(0.299, 0.587, 0.114));
    float baseAlpha = smoothstep(0.03, 0.22, lum);
    if (baseAlpha < 0.01) discard;

    // Fine holographic scanlines + gentle travelling scan beam
    float scan = 0.88 + 0.12 * sin(vUv.y * 190.0 - uTime * 3.8);
    float beamPos = fract(uTime * 0.28);
    float beam = exp(-abs(vUv.y - beamPos) * 32.0);

    vec3 col = tex * (1.18 + uHover * 0.45) * scan;
    col += uTint * beam * (0.35 + lum * 0.55);

    gl_FragColor = vec4(col, clamp(baseAlpha * uOpacity, 0.0, 0.96));
  }
`;

/**
 * 9. FREESTANDING 3D HOLOGRAPHIC WAVING FLAG SHADER (BOOT LANGUAGE SELECTOR)
 * Smooth zero-gravity 3D cloth wave + luminous holographic CAD grid + scanlines
 * + hover brilliance (ZERO rectangular card box behind it!).
 */
export const flagHoloVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uHover;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle realistic 3D holographic flag wave anchored subtly on the left hoist
    float waveAmp = (0.065 + uHover * 0.032) * (0.25 + uv.x * 0.85);
    float w1 = sin(uv.x * 5.6 - uTime * 2.5 + uPhase);
    float w2 = cos(uv.y * 3.2 - uTime * 1.6 + uPhase) * 0.35;
    float wave = (w1 + w2) * waveAmp;
    pos.z += wave;
    vWave = w1 * 0.5 + 0.5;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const flagHoloFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uHover;
  uniform vec3 uAccent;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vec3 tex = texture2D(uTexture, vUv).rgb;

    // Subtle 3D shading from wave crest & holographic blueprint grid
    float waveShade = 0.86 + vWave * 0.24;
    float scan = 0.90 + 0.10 * sin(vUv.y * 120.0 - uTime * 3.4);

    // Fine CAD grid lines inside the holographic flag
    vec2 g = abs(fract(vUv * vec2(18.0, 12.0) - 0.5) - 0.5);
    float grid = 1.0 - smoothstep(0.0, 0.055, min(g.x, g.y));

    // Luminous holographic rim border
    vec2 edge = min(vUv, 1.0 - vUv);
    float rim = 1.0 - smoothstep(0.0, 0.06, min(edge.x, edge.y));

    // Travelling cyan/gold holographic scan beam
    float beamPos = fract(uTime * 0.26);
    float beam = exp(-abs(vUv.y - beamPos) * 34.0);

    vec3 col = tex * waveShade * scan * (1.06 + uHover * 0.34);
    col += uAccent * grid * (0.14 + uHover * 0.12);
    col += uAccent * rim * (0.55 + uHover * 0.65);
    col += vec3(0.45, 0.92, 1.0) * beam * 0.28;

    float alpha = clamp((0.84 + rim * 0.16) * uOpacity, 0.0, 0.96);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * 4. VOLUMETRIC TOP-RIGHT GOLDEN LIGHT SHAFT SHADER
 * Recreates the iconic warm atmospheric sunbeam cutting from top-right
 * across the workshop without hard polygon edges.
 */
export const lightBeamVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const lightBeamFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;

  varying vec2 vUv;

  void main() {
    // Diagonal beam originating at top-right (1.0, 1.0) toward lower-left
    vec2 origin = vec2(1.08, 1.08);
    vec2 rel = vUv - origin;
    float dist = length(rel);
    float angle = atan(rel.y, rel.x); // around -2.35 rad (-135 deg)

    float mainRay = exp(-pow((angle + 2.34) * 3.1, 2.0));
    float subRay1 = exp(-pow((angle + 2.16) * 7.5, 2.0)) * 0.5;
    float subRay2 = exp(-pow((angle + 2.52) * 8.0, 2.0)) * 0.45;

    float shimmer = 0.88 + 0.12 * sin(angle * 16.0 + uTime * 0.45);
    float falloff = smoothstep(1.38, 0.04, dist);

    float beam = (mainRay + subRay1 + subRay2) * falloff * shimmer;
    vec3 warmGold = vec3(1.0, 0.78, 0.44);
    vec3 coolEdge = vec3(0.38, 0.76, 1.0);
    vec3 col = mix(coolEdge, warmGold, smoothstep(0.0, 0.65, mainRay));

    float alpha = beam * 0.28 * uIntensity;
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * 5. AMBIENT FLOATING WORKSHOP DUST & ARC SPARKS SHADER
 */
export const ambientDustVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uCursorWorld;

  attribute float aScale;
  attribute float aPhase;
  attribute float aKind; // 0 = warm gold dust, 1 = cyan tech spark

  varying float vKind;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Gentle floating drift
    pos.x += sin(uTime * 0.28 + aPhase * 6.28) * 0.35;
    pos.y += mod(uTime * (0.09 + aScale * 0.04) + aPhase * 10.0, 9.0) - 4.5;
    pos.z += cos(uTime * 0.22 + aPhase * 4.5) * 0.25;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);

    // Subtle cursor wake
    vec2 d = worldPos.xy - uCursorWorld.xy;
    float dist = length(d);
    float wake = smoothstep(1.8, 0.0, dist);
    if (dist > 0.001) {
      worldPos.xy += (d / dist) * wake * 0.28;
    }

    vKind = aKind;
    vAlpha = (0.28 + 0.45 * sin(uTime * 1.4 + aPhase * 12.0) * 0.5 + 0.22) * (0.65 + wake * 0.6);

    vec4 mvPos = viewMatrix * worldPos;
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(aScale * uPixelRatio * (18.0 / max(-mvPos.z, 1.0)), 1.5, 11.0);
  }
`;

export const ambientDustFragmentShader = /* glsl */ `
  varying float vKind;
  varying float vAlpha;

  void main() {
    vec2 p = 2.0 * gl_PointCoord - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float glow = exp(-r2 * 3.8);
    vec3 gold = vec3(1.0, 0.80, 0.45);
    vec3 cyan = vec3(0.28, 0.88, 1.0);
    vec3 col = mix(gold, cyan, vKind);

    gl_FragColor = vec4(col, glow * vAlpha * 0.72);
  }
`;
