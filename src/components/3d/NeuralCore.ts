import {
  Color, Raycaster, Vector2, Matrix4, Vector3, Sphere, CanvasTexture, SRGBColorSpace,
  WebGLRenderer, ACESFilmicToneMapping, Scene, FogExp2, PerspectiveCamera, Group,
  BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending, Points, MathUtils,
  Float32BufferAttribute, LineBasicMaterial, LineSegments, TorusGeometry, MeshBasicMaterial,
  Mesh, SphereGeometry, BackSide, PlaneGeometry, PointsMaterial, Texture, Material
} from 'three';
import type { GlobeStoryState, GlobeTouchImpulse, ScenePresetConfig } from '../../context/SceneContext';

const _targetAccentColor = new Color();
const _targetEmissiveColor = new Color();
const _raycaster = new Raycaster();
const _pointerNdc = new Vector2();
const _invGroupMatrix = new Matrix4();
const _localHit = new Vector3();
const _sphereCenterWorld = new Vector3();
const _raySphere = new Sphere(new Vector3(), 1.75);

export interface NeuralSceneHandle {
  updateConfig: (preset: ScenePresetConfig, energyBoost: number) => void;
  setEnergy: (energyBoost: number) => void;
  setStory: (story: GlobeStoryState) => void;
  applyTouchImpulse: (impulse: GlobeTouchImpulse) => void;
  setViewportActive: (active: boolean) => void;
  dispose: () => void;
  isSoftwareRenderer: boolean;
}

type QualityTier = 'high' | 'balanced' | 'low';
const SYN_PALETTE_HEX = ['#4f46e5', '#6366f1', '#7c3aed', '#8b5cf6', '#a78bfa', '#00c896'];
const STORY_STAGE_ACCENTS = ['#4f46e5', '#00c896', '#3b82f6', '#f59e0b', '#7c3aed'];

const STORY_STAGE_COLOR_OBJS = STORY_STAGE_ACCENTS.map((hex) => new Color(hex));

let cachedSoftwareGl: boolean | null = null;
function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

function resolveQualityTier(isSoftwareGl: boolean, isMobileViewport: boolean): QualityTier {
  if (isSoftwareGl) return 'low';
  if (typeof navigator === 'undefined') return isMobileViewport ? 'balanced' : 'high';
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  if (saveData || cores <= 2 || memory <= 2 || (isMobileViewport && cores <= 4)) return 'low';
  if (isMobileViewport || cores <= 6 || memory <= 4) return 'balanced';
  return 'high';
}

function resolvePixelRatio(tier: QualityTier, isMobile: boolean, steppedDown = false): number {
  const nativeDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (tier === 'low' || steppedDown) return 1;
  if (isMobile) return Math.min(nativeDpr, 1.15);
  return Math.min(nativeDpr, tier === 'balanced' ? 1.5 : 1.75);
}

function createStageHaloTexture(): CanvasTexture {
  const size = 256; const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2; const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
    grad.addColorStop(0, 'rgba(124, 58, 237, 0.42)'); grad.addColorStop(0.38, 'rgba(79, 70, 229, 0.20)');
    grad.addColorStop(0.7, 'rgba(34, 211, 238, 0.05)'); grad.addColorStop(1, 'rgba(3, 2, 8, 0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
  }
  const tex = new CanvasTexture(canvas); tex.colorSpace = SRGBColorSpace; return tex;
}

function fibonacciSpherePoint(index: number, total: number, radius: number, out: Vector3) {
  const phi = Math.acos(1 - (2 * (index + 0.5)) / total);
  const theta = Math.PI * (1 + Math.sqrt(5)) * index;
  out.set(radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
}

function yieldToMain(): Promise<void> {
  const sched = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (typeof sched?.yield === 'function') {
    return sched.yield();
  }
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export function mountNeuralCoreScene(
  container: HTMLElement,
  initialPreset: ScenePresetConfig,
  onContextLost?: () => void,
  onContextRestored?: () => void
): NeuralSceneHandle {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;

  let cachedWidth = container.clientWidth || window.innerWidth;
  let cachedHeight = container.clientHeight || window.innerHeight;
  let cachedIsMobile = cachedWidth < 768;
  let cachedIsNarrow = cachedWidth < 1024;
  let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  const tier = resolveQualityTier(isSoftwareGl, cachedIsMobile);
  let adaptiveSteppedDown = false;
  const enableDataPackets = !cachedIsMobile;
  const enableDustField = !cachedIsMobile;

  const renderer = new WebGLRenderer({
    antialias: tier !== 'low',
    alpha: false,
    powerPreference: tier === 'low' ? 'default' : 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const baseDpr = resolvePixelRatio(tier, cachedIsMobile, false);
  renderer.setPixelRatio(baseDpr);
  renderer.setSize(cachedWidth, cachedHeight);
  renderer.shadowMap.enabled = false;
  renderer.domElement.setAttribute('data-webgl-canvas', 'true');
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.opacity = '0';
  renderer.domElement.style.transition = 'opacity 280ms ease-out';
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color('#080711');
  scene.fog = new FogExp2('#080711', 0.042);
  const camera = new PerspectiveCamera(42, cachedWidth / cachedHeight, 0.1, 100);
  camera.position.set(0, 0, initialPreset.cameraDistance);
  const globeGroup = new Group();
  globeGroup.position.set(1.55, 0.08, 0);
  scene.add(globeGroup);

  const GLOBE_RADIUS = 1.72;
  const paletteColors = SYN_PALETTE_HEX.map((hex) => new Color(hex));
  const globeUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: baseDpr },
    uSpread: { value: initialPreset.morphSpread },
    uEnergy: { value: 0 },
    uPointerLocal: { value: new Vector3(0, 0, 1) },
    uPointerActive: { value: 0 },
    uAccentColor: { value: new Color(initialPreset.accentColor) },
    uEmissiveColor: { value: new Color(initialPreset.emissiveColor) },
  };

  const disposableResources: Array<{ dispose: () => void }> = [];
  let nanoPoints: Points | null = null;
  let digitalGrid: LineSegments | null = null;
  let networkLines: LineSegments | null = null;
  let hubNodes: Points | null = null;
  let dataPackets: Points | null = null;
  let ring1Mesh: Mesh | null = null;
  let ring2Mesh: Mesh | null = null;
  let ring2Mat: MeshBasicMaterial | null = null;
  let coreAura: Mesh | null = null;
  let auraMat: MeshBasicMaterial | null = null;
  let dustField: Points | null = null;

  let activePreset = { ...initialPreset };
  let activeEnergy = 0;
  let storyStageIndex = 0;
  let storyProgress = 0;
  let viewportActive = true;
  let pointerX = 0,
    pointerY = 0,
    smoothPointerX = 0,
    smoothPointerY = 0,
    pointerHoverStrength = 0,
    lastPointerMoveAt = 0;
  let touchVelX = 0,
    touchVelY = 0,
    touchDragAngleX = 0,
    touchDragAngleY = 0,
    isTouchDragging = false;
  let scrollProgress = 0,
    currentScroll = 0,
    lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0,
    scrollVelocity = 0;
  let currentRotSpeed = initialPreset.rotationSpeed,
    currentSpread = initialPreset.morphSpread;
  let currentCamX = initialPreset.cameraTargetX,
    currentCamY = initialPreset.cameraTargetY,
    currentCamDist = initialPreset.cameraDistance;
  let emaFrameMs = cachedIsMobile ? 33 : 16.6,
    slowFrameStreak = 0;

  const presetAccentColor = new Color(initialPreset.accentColor);
  const presetEmissiveColor = new Color(initialPreset.emissiveColor);
  let lastAccentHex = initialPreset.accentColor;
  let lastEmissiveHex = initialPreset.emissiveColor;

  let disposed = false;
  let sceneReady = false;
  let resizeRafId = 0;
  let frameId = 0;
  let timeoutId = 0;
  let lastTime = performance.now();
  let hasRenderedOnce = false;
  let elapsed = 0;

  const updateScrollBounds = () => {
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    lastScrollY = window.scrollY;
    scrollProgress = Math.min(1, Math.max(0, lastScrollY / cachedMaxScroll));
  };
  const handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || cachedWidth <= 0 || cachedHeight <= 0) return;
    pointerX = (e.clientX / cachedWidth) * 2 - 1;
    pointerY = -((e.clientY / cachedHeight) * 2 - 1);
    pointerHoverStrength = 1;
    lastPointerMoveAt = performance.now();
  };
  const handlePointerLeave = () => {
    pointerHoverStrength = 0;
  };
  const handleScroll = () => {
    const nextY = window.scrollY;
    const delta = Math.abs(nextY - lastScrollY);
    lastScrollY = nextY;
    scrollProgress = Math.min(1, Math.max(0, nextY / cachedMaxScroll));
    scrollVelocity = Math.min(1.4, scrollVelocity + delta * 0.002);
  };
  const applyResize = () => {
    resizeRafId = 0;
    if (disposed) return;
    cachedWidth = container.clientWidth || window.innerWidth;
    cachedHeight = container.clientHeight || window.innerHeight;
    cachedIsMobile = cachedWidth < 768;
    cachedIsNarrow = cachedWidth < 1024;
    camera.aspect = cachedWidth / cachedHeight;
    camera.updateProjectionMatrix();
    const nextDpr = resolvePixelRatio(tier, cachedIsMobile, adaptiveSteppedDown);
    renderer.setSize(cachedWidth, cachedHeight);
    renderer.setPixelRatio(nextDpr);
    globeUniforms.uPixelRatio.value = nextDpr;
    updateScrollBounds();
  };
  const handleResize = () => {
    if (resizeRafId === 0) resizeRafId = requestAnimationFrame(applyResize);
  };
  const handleLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  const handleRestored = () => {
    onContextRestored?.();
  };

  renderer.domElement.addEventListener('webglcontextlost', handleLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

  const canRenderNow = () => sceneReady && !disposed && !document.hidden && viewportActive;
  const scheduleNextFrame = () => {
    if (!canRenderNow()) return;
    if (prefersReducedMotion && isSoftwareGl) return;
    if (isSoftwareGl) {
      afterDraw(() => stepFrame(performance.now()));
    } else {
      frameId = requestAnimationFrame(stepFrame);
    }
  };
  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!canRenderNow()) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) timeoutId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 85);
        }
      };
      timeoutId = window.setTimeout(poll, 6);
    } else {
      timeoutId = window.setTimeout(cb, 95);
    }
  }
  const startOrResumeLoop = () => {
    if (!canRenderNow()) return;
    if (frameId === 0 && timeoutId === 0) {
      lastTime = performance.now();
      hasRenderedOnce = false;
      frameId = requestAnimationFrame(stepFrame);
    }
  };
  const pauseLoop = () => {
    cancelAnimationFrame(frameId);
    clearTimeout(timeoutId);
    frameId = 0;
    timeoutId = 0;
    scrollVelocity = 0;
  };

  function stepFrame(now: number) {
    frameId = 0;
    if (!canRenderNow() || !nanoPoints || !networkLines || !hubNodes || !digitalGrid || !ring1Mesh || !ring2Mesh || !ring2Mat || !coreAura || !auraMat) {
      return;
    }
    if (!isSoftwareGl && cachedIsMobile && hasRenderedOnce && now - lastTime < 28) {
      frameId = requestAnimationFrame(stepFrame);
      return;
    }
    const rawMs = now - lastTime;
    const rawDt = rawMs / 1000;
    lastTime = now;
    hasRenderedOnce = true;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.1);
    const motionFactor = prefersReducedMotion ? 0.18 : 1;
    elapsed += dt * motionFactor;
    if (!isSoftwareGl && !adaptiveSteppedDown && rawMs < 150) {
      emaFrameMs = emaFrameMs * 0.92 + rawMs * 0.08;
      const jankThreshold = cachedIsMobile ? 48 : 28;
      if (emaFrameMs > jankThreshold) {
        slowFrameStreak += 1;
        if (slowFrameStreak > 42) {
          adaptiveSteppedDown = true;
          const lowDpr = resolvePixelRatio(tier, cachedIsMobile, true);
          renderer.setPixelRatio(lowDpr);
          globeUniforms.uPixelRatio.value = lowDpr;
        }
      } else {
        slowFrameStreak = Math.max(0, slowFrameStreak - 1);
      }
    }
    const pointerIdle = now - lastPointerMoveAt > 2200;
    const targetHover = pointerIdle && !isTouchDragging ? 0 : pointerHoverStrength;
    globeUniforms.uPointerActive.value = MathUtils.damp(globeUniforms.uPointerActive.value, targetHover, 3.5, dt);
    const targetPtrX = pointerIdle ? 0 : pointerX;
    const targetPtrY = pointerIdle ? 0 : pointerY;
    smoothPointerX = MathUtils.damp(smoothPointerX, targetPtrX, 4.2, dt);
    smoothPointerY = MathUtils.damp(smoothPointerY, targetPtrY, 4.2, dt);
    if (!isTouchDragging) {
      touchVelX = MathUtils.damp(touchVelX, 0, 4.5, dt);
      touchVelY = MathUtils.damp(touchVelY, 0, 4.5, dt);
      touchDragAngleX += touchVelX * dt;
      touchDragAngleY += touchVelY * dt;
      touchDragAngleX = MathUtils.damp(touchDragAngleX, 0, 1.4, dt);
    }
    currentScroll = MathUtils.damp(currentScroll, scrollProgress, 5.2, dt);
    scrollVelocity = MathUtils.damp(scrollVelocity, 0, 5.5, dt);
    const storyBoost = storyProgress > 0.01 ? 0.16 + storyStageIndex * 0.04 : 0;
    const targetSpeed =
      activePreset.rotationSpeed +
      activeEnergy * 0.38 +
      storyBoost +
      scrollVelocity * 0.55 * motionFactor;
    currentRotSpeed = MathUtils.damp(currentRotSpeed, targetSpeed, 4.2, dt);
    currentSpread = MathUtils.damp(
      currentSpread,
      activePreset.morphSpread + Math.min(0.22, scrollVelocity * 0.22 * motionFactor),
      3.8,
      dt
    );
    const mobileOffset = cachedIsNarrow ? 0 : activePreset.cameraTargetX;
    currentCamX = MathUtils.damp(currentCamX, mobileOffset, 3.6, dt);
    currentCamY = MathUtils.damp(currentCamY, activePreset.cameraTargetY, 3.6, dt);
    currentCamDist = MathUtils.damp(currentCamDist, activePreset.cameraDistance, 3.6, dt);
    const useStoryColor = activePreset.route === '/' && storyProgress > 0.05;
    if (activePreset.accentColor !== lastAccentHex) {
      lastAccentHex = activePreset.accentColor;
      presetAccentColor.set(lastAccentHex);
    }
    if (activePreset.emissiveColor !== lastEmissiveHex) {
      lastEmissiveHex = activePreset.emissiveColor;
      presetEmissiveColor.set(lastEmissiveHex);
    }
    _targetAccentColor.copy(
      useStoryColor
        ? STORY_STAGE_COLOR_OBJS[storyStageIndex % STORY_STAGE_COLOR_OBJS.length]
        : presetAccentColor
    );
    _targetEmissiveColor.copy(presetEmissiveColor);
    const colorAlpha = 1 - Math.exp(-3.5 * dt);
    globeUniforms.uAccentColor.value.lerp(_targetAccentColor, colorAlpha);
    globeUniforms.uEmissiveColor.value.lerp(_targetEmissiveColor, colorAlpha);
    globeUniforms.uTime.value = elapsed;
    globeUniforms.uSpread.value = currentSpread;
    globeUniforms.uEnergy.value = MathUtils.damp(
      globeUniforms.uEnergy.value,
      activeEnergy + storyBoost,
      4.5,
      dt
    );
    ring2Mat.color.lerp(_targetAccentColor, colorAlpha);
    const scrollArcX = Math.sin(currentScroll * Math.PI * 1.2) * 0.35 * motionFactor;
    const targetGroupX = cachedIsNarrow ? 0 : currentCamX - scrollArcX;
    const targetGroupY =
      (cachedIsNarrow ? 0.45 : currentCamY) +
      Math.sin(elapsed * 0.85) * 0.08 -
      Math.sin(currentScroll * Math.PI) * 0.22 * motionFactor;
    const isVeryNarrow = cachedWidth < 400;
    const isShortLandscape = cachedHeight < 460;
    const targetScale = isShortLandscape
      ? 0.54
      : isVeryNarrow
        ? 0.56
        : cachedIsNarrow
          ? 0.68
          : activePreset.route === '/'
            ? 1.0
            : 0.82;
    globeGroup.scale.setScalar(MathUtils.damp(globeGroup.scale.x, targetScale, 4.2, dt));
    globeGroup.position.x = MathUtils.damp(globeGroup.position.x, targetGroupX, 4.2, dt);
    globeGroup.position.y = MathUtils.damp(globeGroup.position.y, targetGroupY, 4.2, dt);
    globeGroup.rotation.y += dt * currentRotSpeed * motionFactor;
    const desiredRotX =
      smoothPointerY * 0.34 + touchDragAngleX + currentScroll * 0.72 * motionFactor;
    const desiredRotZ =
      -smoothPointerX * 0.22 + Math.sin(currentScroll * Math.PI * 1.2) * 0.22 * motionFactor;
    globeGroup.rotation.x = MathUtils.damp(globeGroup.rotation.x, desiredRotX, 4.6, dt);
    globeGroup.rotation.z = MathUtils.damp(globeGroup.rotation.z, desiredRotZ, 4.6, dt);
    nanoPoints.rotation.y = smoothPointerX * 0.55 + touchDragAngleY + elapsed * 0.05;
    networkLines.rotation.y = nanoPoints.rotation.y;
    hubNodes.rotation.y = nanoPoints.rotation.y;
    digitalGrid.rotation.y = nanoPoints.rotation.y * 0.85;
    if (dataPackets) dataPackets.rotation.y = nanoPoints.rotation.y;
    ring1Mesh.rotation.z += dt * (0.18 + scrollVelocity * 0.35) * motionFactor;
    ring1Mesh.rotation.x = Math.PI * 0.35 + currentScroll * 0.65 * motionFactor;
    ring2Mesh.rotation.x -= dt * (0.15 + scrollVelocity * 0.3) * motionFactor;
    ring2Mesh.rotation.y = Math.PI * 0.42 - currentScroll * 0.72 * motionFactor;
    coreAura.position.x = globeGroup.position.x;
    coreAura.position.y = globeGroup.position.y;
    auraMat.opacity = 0.52 + Math.sin(elapsed * 1.2) * 0.07;
    if (dustField) {
      dustField.rotation.y = elapsed * 0.025 + smoothPointerX * 0.06 + currentScroll * 0.25;
      dustField.rotation.x = smoothPointerY * 0.04;
      dustField.position.y = currentScroll * 0.9 * motionFactor;
    }
    camera.position.x = MathUtils.damp(camera.position.x, smoothPointerX * 0.32, 3.4, dt);
    camera.position.y = MathUtils.damp(
      camera.position.y,
      smoothPointerY * 0.22 - currentScroll * 0.45 * motionFactor,
      3.4,
      dt
    );
    camera.position.z = MathUtils.damp(
      camera.position.z,
      currentCamDist - Math.sin(currentScroll * Math.PI) * 0.55 * motionFactor,
      3.4,
      dt
    );
    camera.lookAt(0, -currentScroll * 0.18 * motionFactor, 0);
    if (globeUniforms.uPointerActive.value > 0.02) {
      _pointerNdc.set(smoothPointerX, smoothPointerY);
      camera.updateMatrixWorld();
      _raycaster.setFromCamera(_pointerNdc, camera);
      nanoPoints.updateWorldMatrix(true, false);
      _sphereCenterWorld.copy(globeGroup.position);
      _raySphere.center.copy(_sphereCenterWorld);
      _raySphere.radius = GLOBE_RADIUS * globeGroup.scale.x * 1.28;
      if (_raycaster.ray.intersectSphere(_raySphere, _localHit)) {
        _invGroupMatrix.copy(nanoPoints.matrixWorld).invert();
        _localHit.applyMatrix4(_invGroupMatrix).normalize();
        globeUniforms.uPointerLocal.value.lerp(_localHit, 0.35);
      }
    }
    renderer.render(scene, camera);
    scheduleNextFrame();
  }

  const handleVisibilityChange = () => {
    if (disposed || !sceneReady) return;
    if (document.hidden) pauseLoop();
    else startOrResumeLoop();
  };

  async function initSceneAsync() {
    const mobileParticleFactor = cachedIsMobile ? 0.2 : 1.0;
    const baseOuter = tier === 'high' ? 3600 : tier === 'balanced' ? 2100 : 1100;
    const baseInner = tier === 'high' ? 850 : tier === 'balanced' ? 450 : 240;
    const OUTER_PARTICLES = Math.round(baseOuter * mobileParticleFactor);
    const INNER_PARTICLES = Math.round(baseInner * mobileParticleFactor);
    const TOTAL_SPHERE_PARTICLES = OUTER_PARTICLES + INNER_PARTICLES;

    const npPositions = new Float32Array(TOTAL_SPHERE_PARTICLES * 3);
    const npNormals = new Float32Array(TOTAL_SPHERE_PARTICLES * 3);
    const npColors = new Float32Array(TOTAL_SPHERE_PARTICLES * 3);
    const npSizes = new Float32Array(TOTAL_SPHERE_PARTICLES);
    const npSeeds = new Float32Array(TOTAL_SPHERE_PARTICLES);

    const tempVec = new Vector3();
    const PARTICLE_CHUNK = 1200;
    for (let start = 0; start < TOTAL_SPHERE_PARTICLES; start += PARTICLE_CHUNK) {
      if (start > 0) {
        await yieldToMain();
        if (disposed) return;
      }
      const end = Math.min(TOTAL_SPHERE_PARTICLES, start + PARTICLE_CHUNK);
      for (let i = start; i < end; i++) {
        const isOuter = i < OUTER_PARTICLES;
        const idx = isOuter ? i : i - OUTER_PARTICLES;
        const total = isOuter ? OUTER_PARTICLES : INNER_PARTICLES;
        const jitter = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const r = isOuter
          ? GLOBE_RADIUS + Math.abs(jitter) * 0.045
          : GLOBE_RADIUS * 0.72 + Math.abs(jitter) * 0.08;
        fibonacciSpherePoint(idx, total, r, tempVec);
        npPositions[i * 3] = tempVec.x;
        npPositions[i * 3 + 1] = tempVec.y;
        npPositions[i * 3 + 2] = tempVec.z;
        tempVec.normalize();
        npNormals[i * 3] = tempVec.x;
        npNormals[i * 3 + 1] = tempVec.y;
        npNormals[i * 3 + 2] = tempVec.z;
        const latMix = Math.abs(tempVec.y);
        const col =
          i % 23 === 0
            ? paletteColors[5]
            : latMix > 0.65
              ? paletteColors[4]
              : i % 3 === 0
                ? paletteColors[2]
                : paletteColors[0];
        npColors[i * 3] = col.r;
        npColors[i * 3 + 1] = col.g;
        npColors[i * 3 + 2] = col.b;
        npSizes[i] = isOuter ? (i % 17 === 0 ? 2.15 : 1.0 + (i % 5) * 0.2) : 0.85;
        npSeeds[i] = ((i * 0.6180339887) % 1) * Math.PI * 2;
      }
    }

    const nanoGeo = new BufferGeometry();
    nanoGeo.setAttribute('position', new BufferAttribute(npPositions, 3));
    nanoGeo.setAttribute('aNormal', new BufferAttribute(npNormals, 3));
    nanoGeo.setAttribute('aColor', new BufferAttribute(npColors, 3));
    nanoGeo.setAttribute('aSize', new BufferAttribute(npSizes, 1));
    nanoGeo.setAttribute('aSeed', new BufferAttribute(npSeeds, 1));

    const nanoMat = new ShaderMaterial({
      uniforms: globeUniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `
      attribute vec3 aNormal; attribute vec3 aColor; attribute float aSize; attribute float aSeed;
      uniform float uTime; uniform float uPixelRatio; uniform float uSpread; uniform float uEnergy;
      uniform vec3 uPointerLocal; uniform float uPointerActive;
      varying vec3 vColor; varying float vAlpha; varying float vProximity;
      void main() {
        vec3 n = normalize(aNormal);
        float wave = sin(position.y * 3.4 - uTime * 1.45 + aSeed) * 0.024 * uSpread;
        float distCursor = distance(n, normalize(uPointerLocal));
        float prox = (1.0 - smoothstep(0.0, 0.56, distCursor)) * uPointerActive;
        vec3 displaced = position * (0.96 + uSpread * 0.04) + n * (wave + prox * (0.17 + uEnergy * 0.06));
        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0); gl_Position = projectionMatrix * mvPosition;
        vec3 viewNormal = normalize(normalMatrix * n);
        float frontWeight = smoothstep(-0.65, 0.85, viewNormal.z);
        float twinkle = 0.72 + 0.28 * sin(uTime * 2.1 + aSeed * 3.0);
        float pointSize = (aSize * (18.5 + prox * 16.0) * uPixelRatio) / max(1.0, -mvPosition.z);
        gl_PointSize = clamp(pointSize, 1.25, 16.0);
        vColor = aColor; vProximity = prox; vAlpha = mix(0.22, 0.96, frontWeight) * twinkle;
      }
    `,
      fragmentShader: `
      uniform vec3 uAccentColor; varying vec3 vColor; varying float vAlpha; varying float vProximity;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5); float d = length(uv); if (d > 0.5) discard;
        float core = smoothstep(0.5, 0.04, d); vec3 cyanTint = vec3(0.133, 0.827, 0.933);
        vec3 finalColor = mix(vColor, mix(uAccentColor, cyanTint, 0.45), vProximity * 0.78);
        gl_FragColor = vec4(finalColor + core * 0.25, core * vAlpha);
      }
    `,
    });

    nanoPoints = new Points(nanoGeo, nanoMat);
    disposableResources.push(nanoGeo, nanoMat);
    globeGroup.add(nanoPoints);

    await yieldToMain();
    if (disposed) return;

    const gridVertices: number[] = [];
    const gridRadius = GLOBE_RADIUS * 0.988;
    const ringSegs = tier === 'low' ? 32 : cachedIsMobile ? 32 : 64;
    for (let i = 1; i < 7; i++) {
      const phi = (i / 7) * Math.PI;
      const y = Math.cos(phi) * gridRadius;
      const r = Math.sin(phi) * gridRadius;
      for (let j = 0; j < ringSegs; j++) {
        const a0 = (j / ringSegs) * Math.PI * 2;
        const a1 = ((j + 1) / ringSegs) * Math.PI * 2;
        gridVertices.push(
          Math.cos(a0) * r,
          y,
          Math.sin(a0) * r,
          Math.cos(a1) * r,
          y,
          Math.sin(a1) * r
        );
      }
    }
    for (let m = 0; m < 12; m++) {
      const theta = (m / 12) * Math.PI;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      for (let j = 0; j < ringSegs; j++) {
        const p0 = (j / ringSegs) * Math.PI * 2;
        const p1 = ((j + 1) / ringSegs) * Math.PI * 2;
        gridVertices.push(
          Math.cos(p0) * gridRadius * cosT,
          Math.sin(p0) * gridRadius,
          Math.cos(p0) * gridRadius * sinT,
          Math.cos(p1) * gridRadius * cosT,
          Math.sin(p1) * gridRadius,
          Math.cos(p1) * gridRadius * sinT
        );
      }
    }
    const gridGeo = new BufferGeometry();
    gridGeo.setAttribute('position', new Float32BufferAttribute(gridVertices, 3));
    const gridMat = new LineBasicMaterial({
      color: '#4f46e5',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    digitalGrid = new LineSegments(gridGeo, gridMat);
    disposableResources.push(gridGeo, gridMat);
    globeGroup.add(digitalGrid);

    const baseHub = tier === 'high' ? 54 : tier === 'balanced' ? 38 : 24;
    const HUB_COUNT = cachedIsMobile ? Math.max(12, Math.round(baseHub * 0.5)) : baseHub;
    const hubPoints: Vector3[] = [];
    const hubPosArr = new Float32Array(HUB_COUNT * 3);
    const hubColArr = new Float32Array(HUB_COUNT * 3);
    const hubSeeds = new Float32Array(HUB_COUNT);
    for (let i = 0; i < HUB_COUNT; i++) {
      const p = new Vector3();
      fibonacciSpherePoint(i, HUB_COUNT, GLOBE_RADIUS * 1.015, p);
      hubPoints.push(p);
      hubPosArr[i * 3] = p.x;
      hubPosArr[i * 3 + 1] = p.y;
      hubPosArr[i * 3 + 2] = p.z;
      const c = i % 5 === 0 ? paletteColors[5] : paletteColors[4];
      hubColArr[i * 3] = c.r;
      hubColArr[i * 3 + 1] = c.g;
      hubColArr[i * 3 + 2] = c.b;
      hubSeeds[i] = i * 0.71;
    }

    await yieldToMain();
    if (disposed) return;

    const netPositions: number[] = [];
    const netColors: number[] = [];
    const arcPairs: Array<{ a: Vector3; b: Vector3; lift: number }> = [];
    const seenEdges = new Set<string>();
    for (let i = 0; i < HUB_COUNT; i++) {
      const dists: Array<{ j: number; d: number }> = [];
      for (let j = 0; j < HUB_COUNT; j++) {
        if (i === j) continue;
        dists.push({ j, d: hubPoints[i].distanceTo(hubPoints[j]) });
      }
      dists.sort((a, b) => a.d - b.d);
      const neighborCount = cachedIsMobile ? 2 : 3;
      for (let k = 0; k < neighborCount; k++) {
        const target = dists[k].j;
        const edgeKey = i < target ? `${i}-${target}` : `${target}-${i}`;
        if (seenEdges.has(edgeKey)) continue;
        seenEdges.add(edgeKey);
        const pa = hubPoints[i];
        const pb = hubPoints[target];
        const c1 = paletteColors[0];
        const c2 = paletteColors[3];
        netPositions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
        netColors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
        arcPairs.push({ a: pa, b: pb, lift: 0.04 });
      }
      if (i % 3 === 0) {
        const farIdx = (i + Math.floor(HUB_COUNT * 0.37)) % HUB_COUNT;
        const pa = hubPoints[i];
        const pb = hubPoints[farIdx];
        const arcSegs = cachedIsMobile ? 12 : 18;
        const lift = 0.22 + (i % 3) * 0.06;
        arcPairs.push({ a: pa, b: pb, lift });
        const mid = new Vector3();
        const prev = new Vector3().copy(pa);
        for (let s = 1; s <= arcSegs; s++) {
          const t = s / arcSegs;
          mid
            .lerpVectors(pa, pb, t)
            .normalize()
            .multiplyScalar(GLOBE_RADIUS * 1.015 + Math.sin(t * Math.PI) * lift);
          const colA = paletteColors[2];
          const colB = paletteColors[5];
          const mixFactor = Math.sin(t * Math.PI);
          netPositions.push(prev.x, prev.y, prev.z, mid.x, mid.y, mid.z);
          netColors.push(
            MathUtils.lerp(colA.r, colB.r, mixFactor * 0.55),
            MathUtils.lerp(colA.g, colB.g, mixFactor * 0.55),
            MathUtils.lerp(colA.b, colB.b, mixFactor * 0.55),
            MathUtils.lerp(colA.r, colB.r, mixFactor * 0.75),
            MathUtils.lerp(colA.g, colB.g, mixFactor * 0.75),
            MathUtils.lerp(colA.b, colB.b, mixFactor * 0.75)
          );
          prev.copy(mid);
        }
      }
    }

    const networkGeo = new BufferGeometry();
    networkGeo.setAttribute('position', new Float32BufferAttribute(netPositions, 3));
    networkGeo.setAttribute('color', new Float32BufferAttribute(netColors, 3));
    const networkMat = new ShaderMaterial({
      uniforms: globeUniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `
      attribute vec3 color; uniform vec3 uPointerLocal; uniform float uPointerActive;
      varying vec3 vColor; varying float vProx; varying float vFront;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPos;
        vec3 n = normalize(position); float d = distance(n, normalize(uPointerLocal));
        vProx = (1.0 - smoothstep(0.0, 0.62, d)) * uPointerActive;
        vec3 vn = normalize(normalMatrix * n); vFront = smoothstep(-0.55, 0.85, vn.z); vColor = color;
      }
    `,
      fragmentShader: `
      uniform float uEnergy; varying vec3 vColor; varying float vProx; varying float vFront;
      void main() {
        float baseAlpha = mix(0.08, 0.36, vFront) + uEnergy * 0.08 + vProx * 0.44;
        vec3 col = mix(vColor, vec3(0.655, 0.545, 0.980), vProx * 0.65);
        gl_FragColor = vec4(col, clamp(baseAlpha, 0.04, 0.82));
      }
    `,
    });
    networkLines = new LineSegments(networkGeo, networkMat);
    disposableResources.push(networkGeo, networkMat);
    globeGroup.add(networkLines);

    const hubGeo = new BufferGeometry();
    hubGeo.setAttribute('position', new BufferAttribute(hubPosArr, 3));
    hubGeo.setAttribute('aColor', new BufferAttribute(hubColArr, 3));
    hubGeo.setAttribute('aSeed', new BufferAttribute(hubSeeds, 1));
    const hubMat = new ShaderMaterial({
      uniforms: globeUniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `
      attribute vec3 aColor; attribute float aSeed; uniform float uTime; uniform float uPixelRatio;
      uniform vec3 uPointerLocal; uniform float uPointerActive; varying vec3 vColor; varying float vAlpha;
      void main() {
        vec3 n = normalize(position); float d = distance(n, normalize(uPointerLocal));
        float prox = (1.0 - smoothstep(0.0, 0.55, d)) * uPointerActive;
        vec4 mvPos = modelViewMatrix * vec4(position + n * (prox * 0.14), 1.0); gl_Position = projectionMatrix * mvPos;
        float pulse = 0.78 + 0.22 * sin(uTime * 2.5 + aSeed);
        gl_PointSize = clamp(((32.0 + prox * 22.0) * pulse * uPixelRatio) / max(1.0, -mvPos.z), 3.0, 22.0);
        vec3 vn = normalize(normalMatrix * n); vAlpha = mix(0.25, 1.0, smoothstep(-0.5, 0.75, vn.z));
        vColor = mix(aColor, vec3(0.133, 0.827, 0.933), prox * 0.6);
      }
    `,
      fragmentShader: `
      varying vec3 vColor; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard;
        float glow = exp(-d * 6.5); float center = smoothstep(0.22, 0.02, d);
        gl_FragColor = vec4(vColor + center * 0.5, (glow * 0.75 + center * 0.4) * vAlpha);
      }
    `,
    });
    hubNodes = new Points(hubGeo, hubMat);
    disposableResources.push(hubGeo, hubMat);
    globeGroup.add(hubNodes);

    await yieldToMain();
    if (disposed) return;

    if (enableDataPackets) {
      const PACKET_COUNT = tier === 'high' ? 96 : tier === 'balanced' ? 60 : 34;
      const pktPos = new Float32Array(PACKET_COUNT * 3);
      const pktStart = new Float32Array(PACKET_COUNT * 3);
      const pktEnd = new Float32Array(PACKET_COUNT * 3);
      const pktMeta = new Float32Array(PACKET_COUNT * 3);
      for (let i = 0; i < PACKET_COUNT; i++) {
        const pair = arcPairs[i % arcPairs.length];
        pktStart[i * 3] = pair.a.x;
        pktStart[i * 3 + 1] = pair.a.y;
        pktStart[i * 3 + 2] = pair.a.z;
        pktEnd[i * 3] = pair.b.x;
        pktEnd[i * 3 + 1] = pair.b.y;
        pktEnd[i * 3 + 2] = pair.b.z;
        pktMeta[i * 3] = (i * 0.37) % 1;
        pktMeta[i * 3 + 1] = 0.22 + (i % 5) * 0.065;
        pktMeta[i * 3 + 2] = pair.lift;
      }
      const packetGeo = new BufferGeometry();
      packetGeo.setAttribute('position', new BufferAttribute(pktPos, 3));
      packetGeo.setAttribute('aStart', new BufferAttribute(pktStart, 3));
      packetGeo.setAttribute('aEnd', new BufferAttribute(pktEnd, 3));
      packetGeo.setAttribute('aMeta', new BufferAttribute(pktMeta, 3));
      const packetMat = new ShaderMaterial({
        uniforms: globeUniforms,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: `
        attribute vec3 aStart; attribute vec3 aEnd; attribute vec3 aMeta; uniform float uTime; uniform float uPixelRatio; uniform float uEnergy; varying float vFade;
        void main() {
          float t = fract(aMeta.x + uTime * (aMeta.y + uEnergy * 0.18));
          vec3 baseDir = normalize(mix(aStart, aEnd, t)); float arch = sin(t * 3.14159265) * aMeta.z; vec3 worldP = baseDir * (1.745 + arch);
          vec4 mvPos = modelViewMatrix * vec4(worldP, 1.0); gl_Position = projectionMatrix * mvPos;
          gl_PointSize = clamp((28.0 * uPixelRatio) / max(1.0, -mvPos.z), 2.5, 16.0); vFade = sin(t * 3.14159265);
        }
      `,
        fragmentShader: `
        varying float vFade;
        void main() { float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard; float spark = exp(-d * 7.0); gl_FragColor = vec4(vec3(0.45, 0.88, 1.0), spark * vFade * 0.95); }
      `,
      });
      dataPackets = new Points(packetGeo, packetMat);
      disposableResources.push(packetGeo, packetMat);
      globeGroup.add(dataPackets);
    }

    const atmoGeo = new SphereGeometry(
      GLOBE_RADIUS * 1.07,
      tier === 'low' ? 24 : cachedIsMobile ? 28 : 40,
      tier === 'low' ? 16 : cachedIsMobile ? 20 : 32
    );
    const atmoMat = new ShaderMaterial({
      uniforms: globeUniforms,
      transparent: true,
      depthWrite: false,
      side: BackSide,
      blending: AdditiveBlending,
      vertexShader: `
      varying vec3 vNormalView; varying vec3 vViewPos;
      void main() { vNormalView = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vViewPos = -mv.xyz; gl_Position = projectionMatrix * mv; }
    `,
      fragmentShader: `
      uniform vec3 uAccentColor; uniform vec3 uEmissiveColor; varying vec3 vNormalView; varying vec3 vViewPos;
      void main() { float rim = pow(1.0 - abs(dot(normalize(vViewPos), vNormalView)), 2.8); vec3 glow = mix(uEmissiveColor, uAccentColor, 0.55); gl_FragColor = vec4(glow, rim * 0.42); }
    `,
    });
    const atmosphereMesh = new Mesh(atmoGeo, atmoMat);
    disposableResources.push(atmoGeo, atmoMat);
    globeGroup.add(atmosphereMesh);

    const ringTubular = tier === 'low' ? 48 : cachedIsMobile ? 56 : 88;
    const ring1Geo = new TorusGeometry(2.14, 0.008, 6, ringTubular);
    const ring1Mat = new MeshBasicMaterial({
      color: '#6366f1',
      transparent: true,
      opacity: 0.34,
    });
    ring1Mesh = new Mesh(ring1Geo, ring1Mat);
    ring1Mesh.rotation.set(Math.PI * 0.35, Math.PI * 0.16, 0);
    disposableResources.push(ring1Geo, ring1Mat);
    globeGroup.add(ring1Mesh);

    const ring2Geo = new TorusGeometry(2.42, 0.006, 6, ringTubular);
    ring2Mat = new MeshBasicMaterial({
      color: '#8b5cf6',
      transparent: true,
      opacity: 0.24,
    });
    ring2Mesh = new Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
    disposableResources.push(ring2Geo, ring2Mat);
    globeGroup.add(ring2Mesh);

    const stageHaloTex = createStageHaloTexture();
    const auraGeo = new PlaneGeometry(7.2, 7.2);
    auraMat = new MeshBasicMaterial({
      map: stageHaloTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    coreAura = new Mesh(auraGeo, auraMat);
    coreAura.position.set(1.55, 0.08, -1.8);
    disposableResources.push(stageHaloTex, auraGeo, auraMat);
    scene.add(coreAura);

    if (enableDustField) {
      const DUST_COUNT = tier === 'low' ? 80 : 200;
      const dustPositions = new Float32Array(DUST_COUNT * 3);
      const dustColors = new Float32Array(DUST_COUNT * 3);
      for (let i = 0; i < DUST_COUNT; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 3.2 + Math.random() * 6.5;
        dustPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 7.2;
        dustPositions[i * 3 + 2] = r * Math.cos(phi) - 1.5;
        const c = paletteColors[i % paletteColors.length];
        dustColors[i * 3] = c.r;
        dustColors[i * 3 + 1] = c.g;
        dustColors[i * 3 + 2] = c.b;
      }
      const dustGeo = new BufferGeometry();
      dustGeo.setAttribute('position', new BufferAttribute(dustPositions, 3));
      dustGeo.setAttribute('color', new BufferAttribute(dustColors, 3));
      const dustMat = new PointsMaterial({
        size: 0.055,
        vertexColors: true,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        blending: AdditiveBlending,
      });
      dustField = new Points(dustGeo, dustMat);
      disposableResources.push(dustGeo, dustMat);
      scene.add(dustField);
    }

    await yieldToMain();
    if (disposed) return;

    if (!isSoftwareGl) {
      if (typeof renderer.compileAsync === 'function') {
        await renderer.compileAsync(scene, camera);
      } else {
        renderer.compile(scene, camera);
      }
    }
    if (disposed) return;

    camera.position.z = activePreset.cameraDistance;
    globeUniforms.uSpread.value = activePreset.morphSpread;
    globeUniforms.uEnergy.value = activeEnergy;

    sceneReady = true;
    if (hasFinePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    updateScrollBounds();

    if (canRenderNow()) {
      lastTime = performance.now();
      stepFrame(lastTime);
      renderer.domElement.style.opacity = '1';
    } else {
      renderer.domElement.style.opacity = '1';
    }
  }

  void initSceneAsync();

  return {
    isSoftwareRenderer: isSoftwareGl,
    updateConfig(nextPreset: ScenePresetConfig, nextEnergy: number) {
      activePreset = { ...nextPreset };
      activeEnergy = nextEnergy;
      if (sceneReady) updateScrollBounds();
    },
    setEnergy(nextEnergy: number) {
      activeEnergy = nextEnergy;
    },
    setStory(story: GlobeStoryState) {
      storyStageIndex = story.stageIndex;
      storyProgress = story.progress;
    },
    applyTouchImpulse(impulse: GlobeTouchImpulse) {
      isTouchDragging = impulse.isDragging;
      if (impulse.isDragging) {
        touchDragAngleY += impulse.dx * 0.0085;
        touchDragAngleX = MathUtils.clamp(touchDragAngleX + impulse.dy * 0.006, -0.65, 0.65);
        touchVelY = MathUtils.clamp(impulse.dx * 0.14, -4.5, 4.5);
        touchVelX = MathUtils.clamp(impulse.dy * 0.09, -2.5, 2.5);
        pointerHoverStrength = 0.85;
        lastPointerMoveAt = performance.now();
      }
    },
    setViewportActive(active: boolean) {
      if (viewportActive === active) return;
      viewportActive = active;
      if (!sceneReady) return;
      if (active) startOrResumeLoop();
      else pauseLoop();
    },
    dispose() {
      disposed = true;
      sceneReady = false;
      cancelAnimationFrame(resizeRafId);
      pauseLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (hasFinePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerleave', handlePointerLeave);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);
      for (const res of disposableResources) {
        res.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}