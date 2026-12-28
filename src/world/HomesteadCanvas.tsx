import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ACTIVITIES,
  findNearestActivity,
  queueActivity,
  stepHomestead,
  type ActivityId,
  type CameraPreset,
  type HomesteadState,
  type TimeOfDay,
} from './homesteadState';
import { createWorldTextures } from './textures';
import { buildHomesteadWorld, groundHeightAt } from './buildWorld';
import { soundEngine } from './soundEngine';
import type { Lang } from '../data/portfolioData';

export type PortfolioView = 'world' | 'profile' | 'showcase' | 'journey';

export interface HomesteadController {
  triggerActivity: (activity: ActivityId, plotId?: number | null) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setTimeOfDay: (time: TimeOfDay) => void;
}

interface HomesteadCanvasProps {
  lang: Lang;
  activeView: PortfolioView;
  initialState: HomesteadState;
  onStateSync: (snapshot: HomesteadState) => void;
  onOpenPanel: (panel: 'profile' | 'showcase' | 'journey') => void;
  controllerRef: React.MutableRefObject<HomesteadController | null>;
}

const CAMERA_PRESETS: Record<
  Exclude<CameraPreset, 'follow'>,
  { pos: THREE.Vector3; target: THREE.Vector3 }
> = {
  overview: {
    pos: new THREE.Vector3(1.0, 14.0, 20.2),
    target: new THREE.Vector3(0.4, 0.7, -0.2),
  },
  house: {
    pos: new THREE.Vector3(-4.8, 10.6, 11.4),
    target: new THREE.Vector3(-5.4, 0.85, -1.0),
  },
  garden: {
    pos: new THREE.Vector3(6.8, 9.6, 11.2),
    target: new THREE.Vector3(6.6, 0.6, 0.0),
  },
};

const TIME_PALETTES: Record<
  TimeOfDay,
  {
    sky: number;
    fog: number;
    sunColor: number;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    lampMultiplier: number;
  }
> = {
  morning: {
    sky: 0xcfe4ea,
    fog: 0xd9e8e6,
    sunColor: 0xfff0d0,
    sunIntensity: 1.72,
    sunPos: [16, 22, 14],
    hemiSky: 0xd9eefb,
    hemiGround: 0x3e5834,
    hemiIntensity: 0.68,
    lampMultiplier: 0.45,
  },
  golden: {
    sky: 0xe8c7a3,
    fog: 0xe6cbb0,
    sunColor: 0xffb363,
    sunIntensity: 1.95,
    sunPos: [-20, 11, 14],
    hemiSky: 0xffd7b0,
    hemiGround: 0x483b2c,
    hemiIntensity: 0.62,
    lampMultiplier: 1.15,
  },
  evening: {
    sky: 0x1e2c3a,
    fog: 0x223242,
    sunColor: 0x9bb8e0,
    sunIntensity: 0.72,
    sunPos: [-12, 18, -14],
    hemiSky: 0x456280,
    hemiGround: 0x1c2620,
    hemiIntensity: 0.55,
    lampMultiplier: 2.35,
  },
};

// Pre-allocated scratch vectors (Zero GC inside render loop)
const _projVec = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _spoutWorldPos = new THREE.Vector3();
const _colorTmp = new THREE.Color();
const _rayMouse = new THREE.Vector2();
const _soilDryColor = new THREE.Color(0xd2b79c);
const _soilWetColor = new THREE.Color(0x6e5440);

export const HomesteadCanvas: React.FC<HomesteadCanvasProps> = ({
  lang,
  activeView,
  initialState,
  onStateSync,
  onOpenPanel,
  controllerRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelsContainerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const langRef = useRef(lang);
  const activeViewRef = useRef(activeView);
  const onStateSyncRef = useRef(onStateSync);
  const onOpenPanelRef = useRef(onOpenPanel);

  langRef.current = lang;
  activeViewRef.current = activeView;
  onStateSyncRef.current = onStateSync;
  onOpenPanelRef.current = onOpenPanel;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // 1. Software WebGL probe (renderer string only, never user agent)
    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) {
        isSoftwareGl = true;
      } else {
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }
    } catch {
      isSoftwareGl = true;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // 2. Scene, Environment, Lighting & Horizon-Matched Fog
    const scene = new THREE.Scene();
    const initPalette = TIME_PALETTES[initialState.timeOfDay];
    scene.background = new THREE.Color(initPalette.sky);
    scene.fog = new THREE.FogExp2(initPalette.fog, 0.0145);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight(
      initPalette.hemiSky,
      initPalette.hemiGround,
      initPalette.hemiIntensity
    );
    hemiLight.position.set(0, 35, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(initPalette.sunColor, initPalette.sunIntensity);
    sunLight.position.set(...initPalette.sunPos);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 55;
    sunLight.shadow.camera.left = -18;
    sunLight.shadow.camera.right = 18;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    // 3. Camera & OrbitControls
    const camera = new THREE.PerspectiveCamera(
      42,
      (mount.clientWidth || window.innerWidth) / (mount.clientHeight || window.innerHeight),
      0.2,
      140
    );
    camera.position.copy(CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 6.5;
    controls.maxDistance = 30;
    controls.target.copy(CAMERA_PRESETS.overview.target);
    controls.update();

    // 4. Build Procedural Textures & 3D World
    const textures = createWorldTextures(renderer.capabilities.getMaxAnisotropy());
    const world = buildHomesteadWorld(scene, textures, initialState.plots, isSoftwareGl);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 5. Simulation State & Camera Transition Refs
    let simState: HomesteadState = initialState;
    let cameraPreset: CameraPreset = 'overview';
    let isTransitioningCamera = false;
    let roofLiftFactor = 0;
    let walkCycleDist = 0;
    let lastParticleSpawn = 0;
    let lastAmbientSpawn = 0;
    let lastUiSync = 0;
    let prevActivity: ActivityId | null = null;
    let hoveredPanelId: 'profile' | 'showcase' | 'journey' | null = null;

    // Keyboard state
    const keys = new Set<string>();

    const triggerActivityInternal = (activity: ActivityId, plotId: number | null = null) => {
      simState = queueActivity(simState, activity, plotId);
      const def = ACTIVITIES[activity];
      cameraPreset = def.cameraPreset;
      isTransitioningCamera = true;
      soundEngine.playClick();
      onStateSyncRef.current({ ...simState });
    };

    controllerRef.current = {
      triggerActivity: triggerActivityInternal,
      setCameraPreset: (preset) => {
        cameraPreset = preset;
        isTransitioningCamera = true;
        soundEngine.playClick();
      },
      setTimeOfDay: (time) => {
        simState = { ...simState, timeOfDay: time };
        soundEngine.playClick();
        onStateSyncRef.current({ ...simState });
      },
    };

    // Cancel scripted camera transition the instant user grabs OrbitControls
    const onControlStart = () => {
      isTransitioningCamera = false;
      if (cameraPreset === 'follow') {
        cameraPreset = 'overview';
      }
    };
    controls.addEventListener('start', onControlStart);

    // 6. Floating 3D-to-2D World Labels (direct DOM nodes updated in loop — zero React churn!)
    const labelContainer = labelsContainerRef.current;
    const labelMap = new Map<string, HTMLButtonElement>();
    const visibleMarkerIds = new Set([
      'act-study',
      'act-sleep',
      'act-cook',
      'act-water',
      'act-fertilize',
      'panel-profile',
      'panel-showcase',
      'panel-journey',
    ]);

    const PANEL_BADGE_STYLES: Record<
      'profile' | 'showcase' | 'journey',
      { bg: string; border: string; iconSvg: string }
    > = {
      profile: {
        bg: '#2d6a4f',
        border: '#b7e4c7',
        iconSvg:
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
      },
      showcase: {
        bg: '#c86d3b',
        border: '#f6d5b8',
        iconSvg:
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
      },
      journey: {
        bg: '#3a6ea5',
        border: '#c2daf2',
        iconSvg:
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
      },
    };
    const labelTextMap = new Map<string, HTMLSpanElement>();

    if (labelContainer) {
      labelContainer.innerHTML = '';
      for (const marker of world.interactables) {
        if (!visibleMarkerIds.has(marker.id)) continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        const isPanel = marker.kind === 'panel' && marker.panelId;

        if (isPanel && marker.panelId) {
          const st = PANEL_BADGE_STYLES[marker.panelId];
          btn.className =
            'pointer-events-auto absolute inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold tracking-tight whitespace-nowrap shadow-lg transition-colors cursor-pointer text-[#f7f5ef] border-2';
          btn.style.backgroundColor = st.bg;
          btn.style.borderColor = st.border;
          btn.innerHTML = `${st.iconSvg}<span data-label></span><span aria-hidden="true" class="opacity-85 text-[11px] font-semibold">↗</span>`;
          const span = btn.querySelector('[data-label]') as HTMLSpanElement;
          span.textContent = langRef.current === 'en' ? marker.labelEn : marker.labelId;
          labelTextMap.set(marker.id, span);

          const pid = marker.panelId;
          btn.addEventListener('pointerenter', () => {
            hoveredPanelId = pid;
          });
          btn.addEventListener('pointerleave', () => {
            if (hoveredPanelId === pid) hoveredPanelId = null;
          });
        } else {
          btn.className =
            'pointer-events-auto absolute px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap shadow-sm transition-transform hover:scale-105 cursor-pointer bg-[#f6f3ec]/95 text-[#1b261e] border border-[#1b261e]/15';
          btn.textContent = langRef.current === 'en' ? marker.labelEn : marker.labelId;
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (marker.kind === 'activity' && marker.activityId) {
            triggerActivityInternal(marker.activityId);
          } else if (marker.kind === 'panel' && marker.panelId) {
            soundEngine.playClick();
            onOpenPanelRef.current(marker.panelId);
          }
        });
        labelContainer.appendChild(btn);
        labelMap.set(marker.id, btn);
      }
    }

    // 7. Pointer Raycasting (Click Stations, Garden Plots, Signposts, or Walk-to-Ground)
    const raycaster = new THREE.Raycaster();
    const proxyMeshes = world.interactables.map((m) => m.proxy);
    let pointerDownPos = { x: 0, y: 0 };

    const updateRayMouse = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (activeViewRef.current !== 'world') return;
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist > 6) return; // Dragged orbit camera, not a click

      updateRayMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);

      const hits = raycaster.intersectObjects(proxyMeshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        const marker = world.interactables.find((m) => m.proxy === hitMesh);
        if (marker) {
          if (marker.kind === 'activity' && marker.activityId) {
            triggerActivityInternal(marker.activityId);
            return;
          }
          if (marker.kind === 'panel' && marker.panelId) {
            soundEngine.playClick();
            onOpenPanelRef.current(marker.panelId);
            return;
          }
          if (marker.kind === 'plot' && marker.plotId !== undefined) {
            const plot = simState.plots.find((p) => p.id === marker.plotId);
            // Smart garden action: water if drier than nutrients, otherwise fertilize!
            const chosen: ActivityId =
              plot && plot.moisture <= plot.nutrients ? 'water' : 'fertilize';
            triggerActivityInternal(chosen, marker.plotId);
            return;
          }
        }
      }

      // Ground click-to-walk
      const groundHits = raycaster.intersectObject(world.groundMesh, false);
      if (groundHits.length > 0) {
        const pt = groundHits[0].point;
        simState = {
          ...simState,
          moveTargetX: THREE.MathUtils.clamp(pt.x, -17, 17),
          moveTargetZ: THREE.MathUtils.clamp(pt.z, -15, 15),
          pendingActivity: null,
          activeActivity: null,
          activityTimer: 0,
        };
        onStateSyncRef.current({ ...simState });
      }
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (activeViewRef.current !== 'world') return;
      const now = performance.now();
      if (now - lastHoverCheck < 70) return;
      lastHoverCheck = now;
      updateRayMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(proxyMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      if (hits.length > 0) {
        const hitMarker = world.interactables.find((m) => m.proxy === hits[0].object);
        hoveredPanelId = hitMarker?.kind === 'panel' && hitMarker.panelId ? hitMarker.panelId : null;
      } else {
        hoveredPanelId = null;
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // 8. Keyboard Controls (WASD / Arrows + E to interact)
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeViewRef.current !== 'world') return;
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      const code = e.code;
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          code
        )
      ) {
        keys.add(code);
        cameraPreset = 'follow';
      } else if (code === 'KeyE') {
        const nearest = findNearestActivity(simState.playerX, simState.playerZ, 4.0);
        if (nearest) {
          triggerActivityInternal(nearest);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };

    const clearInputs = () => {
      keys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    // 9. Resize Observer
    const handleResize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    // 10. Animation Loop (Software-WebGL safe via afterDraw!)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const rawDt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.35);
      lastTime = now;
      const dt = rawDt;
      const elapsed = now / 1000;

      // Read keyboard directional vector
      let inX = 0;
      let inZ = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inZ += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inX += 1;

      const prevX = simState.playerX;
      const prevZ = simState.playerZ;
      // Fixed-substep accumulation ensures real-time 1x movement & activity speed across 5-120 FPS
      let remainingStep = rawDt;
      while (remainingStep > 0.0001) {
        const subDt = Math.min(remainingStep, 0.05);
        simState = stepHomestead(simState, subDt, inX, inZ);
        remainingStep -= subDt;
      }

      // Fire audio chime when an activity begins
      if (simState.activeActivity && simState.activeActivity !== prevActivity) {
        soundEngine.playActivity(simState.activeActivity);
      }
      prevActivity = simState.activeActivity;

      const movedDist = Math.hypot(simState.playerX - prevX, simState.playerZ - prevZ);
      walkCycleDist += movedDist * 3.8;

      // Update dataset attributes for clean verification
      document.body.dataset.zone = simState.zone;
      document.body.dataset.activity = simState.activeActivity ?? simState.pendingActivity ?? 'idle';

      // --- Update Lighting & Atmosphere smoothly for TimeOfDay ---
      const pal = TIME_PALETTES[simState.timeOfDay];
      const dampLight = 1 - Math.exp(-3.5 * dt);
      (scene.background as THREE.Color).lerp(_colorTmp.setHex(pal.sky), dampLight);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_colorTmp.setHex(pal.fog), dampLight);
      }
      sunLight.color.lerp(_colorTmp.setHex(pal.sunColor), dampLight);
      sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, pal.sunIntensity, dampLight);
      sunLight.position.x = THREE.MathUtils.lerp(sunLight.position.x, pal.sunPos[0], dampLight);
      sunLight.position.y = THREE.MathUtils.lerp(sunLight.position.y, pal.sunPos[1], dampLight);
      sunLight.position.z = THREE.MathUtils.lerp(sunLight.position.z, pal.sunPos[2], dampLight);

      hemiLight.color.lerp(_colorTmp.setHex(pal.hemiSky), dampLight);
      hemiLight.groundColor.lerp(_colorTmp.setHex(pal.hemiGround), dampLight);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, pal.hemiIntensity, dampLight);

      const studyBoost = simState.activeActivity === 'study' ? 1.4 : 0;
      const sleepDim = simState.activeActivity === 'sleep' ? 0.5 : 1.0;
      world.deskLampLight.intensity = 0.8 * pal.lampMultiplier + studyBoost;
      world.bedLampLight.intensity = 0.75 * pal.lampMultiplier * sleepDim;
      world.porchLampLight.intensity = 0.9 * pal.lampMultiplier;
      world.gardenLanternLight.intensity = 0.85 * pal.lampMultiplier;
      for (const em of world.lampEmissives) {
        em.emissiveIntensity = 0.45 + 0.65 * pal.lampMultiplier;
      }

      // --- Smooth Roof Cutaway Lift when focusing/entering the House ---
      const shouldOpenRoof =
        cameraPreset === 'house' ||
        simState.zone === 'house' ||
        simState.activeActivity === 'study' ||
        simState.activeActivity === 'sleep' ||
        simState.activeActivity === 'cook' ||
        simState.pendingActivity === 'study' ||
        simState.pendingActivity === 'sleep' ||
        simState.pendingActivity === 'cook';
      roofLiftFactor = THREE.MathUtils.damp(roofLiftFactor, shouldOpenRoof ? 1 : 0, 5.5, dt);
      world.roofGroup.position.y = world.roofBaseY + roofLiftFactor * 3.8;
      const roofOpacity = Math.max(0.08, 1 - roofLiftFactor * 0.92);
      for (const rm of world.roofMaterials) {
        rm.opacity = roofOpacity;
      }
      world.roofGroup.visible = roofOpacity > 0.1;

      // --- Update Avatar Transform, Gait & Realistic Activity Poses ---
      const isWalking = movedDist > 0.004;
      const act = simState.activeActivity;

      const floorY = simState.zone === 'house' ? 0.32 : groundHeightAt(simState.playerX, simState.playerZ);

      // Anchor avatar directly onto the bed (sleep) or chair seat (study) for exact physical alignment
      let poseX = simState.playerX;
      let poseY = floorY;
      let poseZ = simState.playerZ;
      let desiredYaw = simState.playerYaw;

      if (act === 'sleep') {
        // Bed center at x = -3.7; root at z = -3.05, yaw = 0 with Rx(-PI/2) puts head at z = -4.51 (on pillow!) & feet at z = -3.13 (inside frame)
        poseX = -3.7;
        poseY = 0.32;
        poseZ = -3.05;
        desiredYaw = 0;
      } else if (act === 'study') {
        // Study chair seat center is at world (-8.38, 0.32, -3.38), facing North (Math.PI) straight at the laptop
        poseX = -8.38;
        poseY = 0.32;
        poseZ = -3.38;
        desiredYaw = Math.PI;
      } else if ((act === 'water' || act === 'fertilize') && simState.selectedPlotId !== null) {
        const targetPlot = simState.plots[simState.selectedPlotId];
        if (targetPlot) {
          desiredYaw = Math.atan2(targetPlot.x - simState.playerX, targetPlot.z - simState.playerZ);
        }
      }

      const posSnapRate = act === 'sleep' || act === 'study' ? 14 : 24;
      const posK = 1 - Math.exp(-posSnapRate * dt);
      world.avatar.root.position.x = THREE.MathUtils.lerp(world.avatar.root.position.x, poseX, posK);
      world.avatar.root.position.y = THREE.MathUtils.lerp(world.avatar.root.position.y, poseY, posK);
      world.avatar.root.position.z = THREE.MathUtils.lerp(world.avatar.root.position.z, poseZ, posK);

      // Shortest-angle yaw damping (snappy alignment to bed/chair/plants)
      let yawDiff = desiredYaw - world.avatar.root.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      world.avatar.root.rotation.y += yawDiff * (1 - Math.exp(-14 * dt));

      world.avatar.wateringCan.visible = act === 'water';
      world.avatar.fertilizerBag.visible = act === 'fertilize';
      world.avatar.fertilizerScoop.visible = act === 'fertilize';
      world.avatar.spatula.visible = act === 'cook';
      world.stoveFlame.visible = act === 'cook';
      // Hide backpack & ground shadow disc while lying on bed or seated against chair backrest
      world.avatar.backpack.visible = act !== 'sleep' && act !== 'study';
      world.avatar.contactShadow.visible = act !== 'sleep' && act !== 'study';

      if (act === 'sleep') {
        // Lie face-up right on top of the mattress & duvet with head resting squarely on the pillow
        world.avatar.bodyPivot.position.set(0, 0.83 + Math.sin(elapsed * 2.0) * 0.012, 0);
        world.avatar.bodyPivot.rotation.set(-Math.PI / 2, 0, 0);
        world.avatar.leftLeg.rotation.set(0, 0, 0.04);
        world.avatar.rightLeg.rotation.set(0, 0, -0.04);
        world.avatar.leftShin.rotation.x = 0;
        world.avatar.rightShin.rotation.x = 0;
        world.avatar.leftArm.rotation.set(0.06, 0, 0.14);
        world.avatar.rightArm.rotation.set(0.06, 0, -0.14);
        world.avatar.wateringCan.rotation.x = 0;
      } else if (act === 'study') {
        // Sit upright on chair seat (y = 0.52 above floor), thighs forward, knees bent 90 deg, typing on laptop
        world.avatar.bodyPivot.position.set(0, -0.05, 0);
        world.avatar.bodyPivot.rotation.set(0.07, 0, 0);
        world.avatar.leftLeg.rotation.set(-Math.PI / 2, 0, 0.05);
        world.avatar.rightLeg.rotation.set(-Math.PI / 2, 0, -0.05);
        world.avatar.leftShin.rotation.x = Math.PI / 2;
        world.avatar.rightShin.rotation.x = Math.PI / 2;
        world.avatar.leftArm.rotation.set(-1.12 + Math.sin(elapsed * 14) * 0.06, 0, -0.12);
        world.avatar.rightArm.rotation.set(-1.12 + Math.cos(elapsed * 14) * 0.06, 0, 0.12);
        world.avatar.wateringCan.rotation.x = 0;
      } else {
        world.avatar.leftLeg.rotation.z = 0;
        world.avatar.rightLeg.rotation.z = 0;
        world.avatar.leftArm.rotation.z = 0;
        world.avatar.rightArm.rotation.z = 0;

        if (isWalking) {
          const swing = Math.sin(walkCycleDist) * 0.62;
          world.avatar.bodyPivot.rotation.set(0.04, 0, 0);
          world.avatar.bodyPivot.position.set(0, Math.abs(Math.cos(walkCycleDist)) * 0.07, 0);
          world.avatar.leftLeg.rotation.x = swing;
          world.avatar.rightLeg.rotation.x = -swing;
          world.avatar.leftShin.rotation.x = Math.max(0, -swing * 0.65);
          world.avatar.rightShin.rotation.x = Math.max(0, swing * 0.65);
          world.avatar.leftArm.rotation.x = -swing * 0.65;
          world.avatar.rightArm.rotation.x = swing * 0.65;
          world.avatar.wateringCan.rotation.x = 0;
        } else if (act === 'water') {
          // Lean forward toward the raised garden bed, sweeping watering can spout across the plants
          const sweep = Math.sin(elapsed * 3.6) * 0.24;
          world.avatar.bodyPivot.rotation.set(0.16, 0, 0);
          world.avatar.bodyPivot.position.set(0, 0, 0);
          world.avatar.leftLeg.rotation.x = -0.08;
          world.avatar.rightLeg.rotation.x = 0.08;
          world.avatar.leftShin.rotation.x = 0;
          world.avatar.rightShin.rotation.x = 0;
          world.avatar.rightArm.rotation.set(-1.18 + Math.sin(elapsed * 5.2) * 0.08, 0, sweep);
          world.avatar.leftArm.rotation.set(-0.28, 0, 0.1);
          world.avatar.wateringCan.rotation.x = 0.58;
        } else if (act === 'fertilize') {
          // Lean forward toward the raised bed: left hand cradles compost bag, right hand scoops & sprinkles onto plants
          const sweep = Math.sin(elapsed * 3.4) * 0.28;
          world.avatar.bodyPivot.rotation.set(0.18, 0, 0);
          world.avatar.bodyPivot.position.set(0, 0, 0);
          world.avatar.leftLeg.rotation.x = -0.08;
          world.avatar.rightLeg.rotation.x = 0.08;
          world.avatar.leftShin.rotation.x = 0;
          world.avatar.rightShin.rotation.x = 0;
          world.avatar.leftArm.rotation.set(-0.68, 0, -0.18);
          world.avatar.rightArm.rotation.set(-0.96 + Math.sin(elapsed * 7.5) * 0.26, 0, sweep);
          world.avatar.wateringCan.rotation.x = 0;
        } else if (act === 'cook') {
          world.avatar.bodyPivot.rotation.set(0.08, 0, 0);
          world.avatar.bodyPivot.position.set(0, 0, 0);
          world.avatar.leftLeg.rotation.x = 0;
          world.avatar.rightLeg.rotation.x = 0;
          world.avatar.leftShin.rotation.x = 0;
          world.avatar.rightShin.rotation.x = 0;
          world.avatar.rightArm.rotation.set(-0.96 + Math.sin(elapsed * 7) * 0.18, 0, Math.cos(elapsed * 7) * 0.14);
          world.avatar.leftArm.rotation.set(-0.48, 0, 0);
          world.avatar.wateringCan.rotation.x = 0;
        } else {
          // Gentle breathing idle
          world.avatar.bodyPivot.rotation.set(0, 0, 0);
          world.avatar.bodyPivot.position.set(0, Math.sin(elapsed * 2.2) * 0.025, 0);
          world.avatar.leftLeg.rotation.x = THREE.MathUtils.damp(world.avatar.leftLeg.rotation.x, 0, 8, dt);
          world.avatar.rightLeg.rotation.x = THREE.MathUtils.damp(world.avatar.rightLeg.rotation.x, 0, 8, dt);
          world.avatar.leftShin.rotation.x = THREE.MathUtils.damp(world.avatar.leftShin.rotation.x, 0, 8, dt);
          world.avatar.rightShin.rotation.x = THREE.MathUtils.damp(world.avatar.rightShin.rotation.x, 0, 8, dt);
          world.avatar.leftArm.rotation.x = THREE.MathUtils.damp(world.avatar.leftArm.rotation.x, 0, 8, dt);
          world.avatar.rightArm.rotation.x = THREE.MathUtils.damp(world.avatar.rightArm.rotation.x, 0, 8, dt);
          world.avatar.wateringCan.rotation.x = 0;
        }
      }

      // --- Update Garden Plots (Soil Moisture Color + Dynamic Crop Growth & Blooms) ---
      for (const pv of world.plotVisuals) {
        const plot = simState.plots[pv.id];
        if (!plot) continue;
        const moistT = THREE.MathUtils.clamp(plot.moisture / 100, 0, 1);
        pv.soilMat.color.copy(_soilDryColor).lerp(_soilWetColor, moistT);
        pv.soilMat.roughness = 0.94 - moistT * 0.24;

        const targetScale = 0.38 + (plot.growth / 100) * 0.85;
        const curScale = THREE.MathUtils.damp(pv.plantGroup.scale.y, targetScale, 4, dt);
        pv.plantGroup.scale.set(0.55 + curScale * 0.45, curScale, 0.55 + curScale * 0.45);

        const bloomVis = plot.growth >= 52 ? THREE.MathUtils.clamp((plot.growth - 48) / 40, 0.01, 1.15) : 0.001;
        const bScale = THREE.MathUtils.damp(pv.bloomGroup.scale.x, bloomVis, 4, dt);
        pv.bloomGroup.scale.setScalar(bScale);
        pv.bloomGroup.visible = bScale > 0.03;
      }

      // --- Spawn Directional Activity & Ambient Particles ---
      if (act && now - lastParticleSpawn > 80) {
        lastParticleSpawn = now;
        const activeYaw = world.avatar.root.rotation.y;
        const dirX = Math.sin(activeYaw);
        const dirZ = Math.cos(activeYaw);
        const sideX = Math.cos(activeYaw);
        const sideZ = -Math.sin(activeYaw);

        if (act === 'water') {
          // Stream water droplets straight out of the copper watering can rose nozzle onto the plants
          world.avatar.root.updateMatrixWorld(true);
          world.avatar.wateringCanSpoutTip.getWorldPosition(_spoutWorldPos);
          for (let k = 0; k < 4; k++) {
            const spread = (Math.random() - 0.5) * 0.45;
            const fwdSpeed = 1.05 + Math.random() * 0.65;
            world.particles.spawn(
              _spoutWorldPos.x + sideX * (Math.random() - 0.5) * 0.08,
              _spoutWorldPos.y,
              _spoutWorldPos.z + sideZ * (Math.random() - 0.5) * 0.08,
              dirX * fwdSpeed + sideX * spread,
              -0.35 + Math.random() * 0.35,
              dirZ * fwdSpeed + sideZ * spread,
              0.68,
              0.052,
              k % 2 === 0 ? 0x4cc9f0 : 0x72efdd,
              -5.8
            );
          }
        } else if (act === 'fertilize') {
          // Toss organic compost & nutrient granules strictly forward onto the targeted garden bed
          world.avatar.root.updateMatrixWorld(true);
          world.avatar.fertilizerScoop.getWorldPosition(_spoutWorldPos);
          for (let k = 0; k < 4; k++) {
            const spread = (Math.random() - 0.5) * 0.7;
            const fwdSpeed = 1.2 + Math.random() * 0.85;
            world.particles.spawn(
              _spoutWorldPos.x,
              _spoutWorldPos.y,
              _spoutWorldPos.z,
              dirX * fwdSpeed + sideX * spread,
              0.75 + Math.random() * 0.55,
              dirZ * fwdSpeed + sideZ * spread,
              0.75,
              0.058,
              k === 0 ? 0x52b788 : k === 1 ? 0x7c5333 : 0xb07d4f,
              -4.8
            );
          }
        } else if (act === 'cook') {
          world.particles.spawn(
            -7.65 + (Math.random() - 0.5) * 0.18,
            1.6,
            1.3 + (Math.random() - 0.5) * 0.18,
            (Math.random() - 0.5) * 0.25,
            0.95 + Math.random() * 0.4,
            (Math.random() - 0.5) * 0.25,
            1.25,
            0.1,
            0xf7f5ef,
            0.15
          );
        } else if (act === 'study') {
          world.particles.spawn(
            -8.4 + (Math.random() - 0.5) * 0.35,
            1.58,
            -4.1 + (Math.random() - 0.5) * 0.25,
            (Math.random() - 0.5) * 0.18,
            0.68 + Math.random() * 0.35,
            (Math.random() - 0.5) * 0.18,
            1.1,
            0.055,
            0xf4c44e,
            0.05
          );
        } else if (act === 'sleep') {
          world.particles.spawn(
            -3.7 + (Math.random() - 0.5) * 0.22,
            1.36,
            -4.48 + (Math.random() - 0.5) * 0.18,
            (Math.random() - 0.5) * 0.14,
            0.55,
            (Math.random() - 0.5) * 0.14,
            1.45,
            0.075,
            0xb8c5e6,
            0.04
          );
        }
      }

      // Gentle ambient chimney smoke & meadow pollen
      if (now - lastAmbientSpawn > 480) {
        lastAmbientSpawn = now;
        if (world.roofGroup.visible) {
          world.particles.spawn(
            -8.1,
            6.7,
            -3.1,
            0.22 + (Math.random() - 0.5) * 0.15,
            0.75,
            -0.12,
            2.2,
            0.18,
            0xf0eee9,
            0.05
          );
        }
        world.particles.spawn(
          (Math.random() - 0.5) * 16,
          1.2 + Math.random() * 2.2,
          (Math.random() - 0.5) * 12,
          0.18,
          0.08,
          0.05,
          2.6,
          0.038,
          0xfff3b0,
          0
        );
      }

      world.particles.update(dt);

      // Gentle breeze on foliage & drifting clouds
      for (let i = 0; i < world.swayingFoliage.length; i++) {
        const obj = world.swayingFoliage[i];
        obj.rotation.z = Math.sin(elapsed * 1.35 + i * 0.7) * 0.024;
      }
      for (let i = 0; i < world.clouds.length; i++) {
        const c = world.clouds[i];
        c.position.x += dt * (0.28 + (i % 3) * 0.1);
        if (c.position.x > 34) c.position.x = -34;
      }

      // --- Animate Interactive Portfolio Landmarks (pulsing ground beacon rings + hover pop + gentle scarecrow sway) ---
      for (let i = 0; i < world.landmarks.length; i++) {
        const lm = world.landmarks[i];
        const isHovered = hoveredPanelId === lm.panelId;
        const pulse = (Math.sin(elapsed * 2.7 + lm.phase) + 1) * 0.5;
        const targetGroupScale = isHovered ? 1.09 : 1.0;
        const sc = THREE.MathUtils.damp(lm.group.scale.x, targetGroupScale, 10, dt);
        lm.group.scale.setScalar(sc);

        const ringScale = (isHovered ? 1.16 : 0.94) + pulse * (isHovered ? 0.14 : 0.16);
        lm.ringMesh.scale.setScalar(ringScale);
        lm.ringMat.opacity = isHovered ? 0.95 : 0.48 + (1 - pulse) * 0.4;
        lm.haloMat.opacity = isHovered ? 0.36 : 0.12 + (1 - pulse) * 0.12;

        if (lm.swayPart) {
          lm.swayPart.rotation.z = Math.sin(elapsed * 1.65 + lm.phase) * 0.045;
        }
      }

      // --- Smooth Camera Damping (Preset or Follow) ---
      if (cameraPreset === 'follow') {
        _camGoalTarget.set(simState.playerX, floorY + 0.9, simState.playerZ);
        _camGoalPos.set(simState.playerX + 4.5, floorY + 8.5, simState.playerZ + 10.5);
        const k = 1 - Math.exp(-4.2 * dt);
        controls.target.lerp(_camGoalTarget, k);
        camera.position.lerp(_camGoalPos, k);
      } else if (isTransitioningCamera) {
        const preset = CAMERA_PRESETS[cameraPreset];
        const k = 1 - Math.exp(-4.5 * dt);
        camera.position.lerp(preset.pos, k);
        controls.target.lerp(preset.target, k);
        if (
          camera.position.distanceTo(preset.pos) < 0.08 &&
          controls.target.distanceTo(preset.target) < 0.08
        ) {
          isTransitioningCamera = false;
        }
      }

      controls.update();

      // --- Project 3D Floating World Markers (strictly guarded by v.z in [-1, 1]) ---
      if (labelContainer) {
        const showLabels = activeViewRef.current === 'world';
        labelContainer.style.opacity = showLabels ? '1' : '0';
        labelContainer.style.pointerEvents = showLabels ? 'auto' : 'none';
        if (showLabels) {
          const w = mount?.clientWidth || window.innerWidth;
          const h = mount?.clientHeight || window.innerHeight;
          const isEn = langRef.current === 'en';
          for (const marker of world.interactables) {
            const el = labelMap.get(marker.id);
            if (!el) continue;
            _projVec.copy(marker.anchorPos).project(camera);
            const inFront = _projVec.z >= -1 && _projVec.z <= 1;
            const sx = ((_projVec.x + 1) * 0.5) * w;
            const sy = ((-_projVec.y + 1) * 0.5) * h;
            const inTopLeftHud = sx < 296 && sy < 198;
            const insideBounds = sx > 44 && sx < w - 44 && sy > 76 && sy < h - 112 && !inTopLeftHud;
            if (inFront && insideBounds) {
              el.style.display = marker.kind === 'panel' ? 'inline-flex' : 'block';
              const isPanelHovered = marker.kind === 'panel' && marker.panelId === hoveredPanelId;
              const bobY = marker.kind === 'panel' ? Math.sin(elapsed * 2.7 + (marker.panelId === 'showcase' ? 1.9 : marker.panelId === 'journey' ? 3.7 : 0)) * 3.5 : 0;
              const scaleCss = isPanelHovered ? 1.08 : 1.0;
              el.style.transform = `translate(-50%, -50%) translate3d(${sx.toFixed(1)}px, ${(sy + bobY).toFixed(1)}px, 0) scale(${scaleCss})`;
              const text = isEn ? marker.labelEn : marker.labelId;
              const span = labelTextMap.get(marker.id);
              if (span) {
                if (span.textContent !== text) span.textContent = text;
              } else if (el.textContent !== text) {
                el.textContent = text;
              }
            } else {
              el.style.display = 'none';
            }
          }
        }
      }

      // Throttled HUD State Sync (<= 5 Hz so React stays silky smooth)
      if (now - lastUiSync > 220) {
        lastUiSync = now;
        onStateSyncRef.current({ ...simState });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      world.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      controllerRef.current = null;
    };
  }, []);

  if (webglError) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#dfe7dc] text-[#1b261e] p-8">
        <div className="max-w-md text-center space-y-3 bg-[#f6f3ec] p-8 rounded-2xl border border-[#1b261e]/15 shadow-lg">
          <h2 className="font-display text-2xl font-semibold">
            {lang === 'en' ? '3D Viewport Unavailable' : 'Tampilan 3D Tidak Tersedia'}
          </h2>
          <p className="text-sm text-[#526056]">
            {lang === 'en'
              ? 'WebGL is disabled on this device. You can still browse Profile, Showcase, and Journey from the top navigation.'
              : 'WebGL tidak aktif di perangkat ini. Anda tetap dapat menelusuri Profil Saya, Showcase Karya, dan Jejak Saya melalui navigasi atas.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden select-none">
      <div
        ref={mountRef}
        data-testid="homestead-canvas"
        className="w-full h-full"
      />
      <div
        ref={labelsContainerRef}
        className="fixed inset-0 pointer-events-none overflow-hidden transition-opacity duration-200"
      />
    </div>
  );
};
