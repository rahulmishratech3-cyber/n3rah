import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  CARD_FINISHES,
  CARD_PROFILES,
  CardFinishId,
  createBrushedMetalMaps,
  createCardBackTexture,
  createCardFrontTexture,
  createContactShadowTexture,
  createFloorGridTexture,
} from './nfcCardTextures';

export type CameraPresetId = 'hero' | 'front' | 'back' | 'iso';

interface NfcCardSceneProps {
  profileId: string;
  finishId: CardFinishId;
  explode: number; // 0..1
  studioMode: 'dark' | 'light';
  cameraPreset: CameraPresetId;
  cameraPresetTick: number;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [3.2, 2.35, 5.2], target: [0, 1.48, 0] },
  front: { pos: [0, 1.55, 5.2], target: [0, 1.48, 0] },
  back: { pos: [0, 1.55, -5.2], target: [0, 1.48, 0] },
  iso: { pos: [4.2, 3.8, 3.9], target: [0, 1.35, 0] },
};

// Module-scope reusable scratch objects (zero GC in animation loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function makeRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export function NfcCardScene({
  profileId,
  finishId,
  explode,
  studioMode,
  cameraPreset,
  cameraPresetTick,
}: NfcCardSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    profileId,
    finishId,
    explode,
    studioMode,
    cameraPreset,
    cameraPresetTick,
  });

  const applyConfigRef = useRef<(() => void) | null>(null);
  const triggerCameraRef = useRef<((preset: CameraPresetId) => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      profileId,
      finishId,
      explode,
      studioMode,
      cameraPreset,
      cameraPresetTick,
    };
    applyConfigRef.current?.();
  }, [profileId, finishId, explode, studioMode, cameraPreset, cameraPresetTick]);

  useEffect(() => {
    if (cameraPresetTick > 0) {
      triggerCameraRef.current?.(cameraPreset);
    }
  }, [cameraPreset, cameraPresetTick]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL (only used for rendering cost, never scene content)
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const darkBg = 0x070d19;
    const lightBg = 0xeaf0f6;
    scene.background = new THREE.Color(stateRef.current.studioMode === 'dark' ? darkBg : lightBg);
    scene.fog = new THREE.FogExp2(stateRef.current.studioMode === 'dark' ? darkBg : lightBg, 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = false;
    controls.update();

    // Lighting Rig: Warm Key + Cool Hemisphere Fill + Rim + Softboxes (skip RectAreaLight on software GL)
    const hemiLight = new THREE.HemisphereLight(0xcde6ff, 0x1e293b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.3);
    keyLight.position.set(4.5, 6.5, 4.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.1);
    rimLight.position.set(-4.5, 3.2, -5.0);
    scene.add(rimLight);

    const softboxes: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const sb1 = new THREE.RectAreaLight(0xdbeafe, 2.6, 5.5, 2.2);
      sb1.position.set(0, 4.8, 3.2);
      sb1.lookAt(0, 1.4, 0);
      scene.add(sb1);
      softboxes.push(sb1);
    }

    // Studio Floor Disk & Subtle Grid
    const floorGeo = new THREE.CircleGeometry(18, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: stateRef.current.studioMode === 'dark' ? 0x0b1220 : 0xdde5ee,
      roughness: 0.78,
      metalness: 0.12,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    let floorGridTex = createFloorGridTexture(stateRef.current.studioMode === 'dark', maxAniso);
    const gridGeo = new THREE.PlaneGeometry(14, 14);
    const gridMat = new THREE.MeshBasicMaterial({
      map: floorGridTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    gridMesh.rotation.x = -Math.PI / 2;
    gridMesh.position.y = 0.02;
    scene.add(gridMesh);

    // Contact Shadow Grounding Plane under pedestal
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(4.4, 4.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.03;
    scene.add(shadowPlane);

    // Procedural brushed metal surface maps
    const { bumpMap, roughnessMap } = createBrushedMetalMaps(maxAniso);

    // 1. Sculpted LatheGeometry Studio Display Plinth (pivoted at bottom-center flush at y = 0)
    const plinthGroup = new THREE.Group();
    const plinthProfile = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(1.42, 0.0),
      new THREE.Vector2(1.46, 0.06),
      new THREE.Vector2(1.36, 0.14),
      new THREE.Vector2(1.06, 0.16),
      new THREE.Vector2(0.96, 0.24),
      new THREE.Vector2(0.84, 0.28),
      new THREE.Vector2(0.01, 0.28),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthProfile, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x162032,
      roughness: 0.58,
      metalness: 0.35,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.castShadow = true;
    plinthMesh.receiveShadow = true;
    plinthGroup.add(plinthMesh);

    // Chamfered accent collar ring on plinth
    const collarGeo = new THREE.TorusGeometry(0.99, 0.022, 16, 64);
    const collarMat = new THREE.MeshPhysicalMaterial({
      color: 0x56b9f5,
      roughness: 0.18,
      metalness: 0.92,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
    });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = 0.2;
    plinthGroup.add(collarMesh);

    // Magnetic cradle wedge slot on plinth top
    const cradleShape = makeRoundedRectShape(1.55, 0.26, 0.08);
    const cradleGeo = new THREE.ExtrudeGeometry(cradleShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    cradleGeo.rotateX(Math.PI / 2);
    const cradleMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      roughness: 0.65,
      metalness: 0.45,
    });
    const cradleMesh = new THREE.Mesh(cradleGeo, cradleMat);
    cradleMesh.position.y = 0.34;
    plinthGroup.add(cradleMesh);

    scene.add(plinthGroup);

    // 2. InstancedMesh Orbital Precision Accent Pins (32 items around plinth)
    const pinCount = 32;
    const pinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.045, 10);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0x56b9f5,
      roughness: 0.25,
      metalness: 0.85,
    });
    const pinInstanced = new THREE.InstancedMesh(pinGeo, pinMat, pinCount);
    for (let i = 0; i < pinCount; i++) {
      const ang = (i / pinCount) * Math.PI * 2;
      const rad = 1.68;
      _dummy.position.set(Math.cos(ang) * rad, 0.023, Math.sin(ang) * rad);
      _dummy.rotation.set(0, -ang, 0);
      const scaleY = i % 4 === 0 ? 1.85 : 0.9;
      _dummy.scale.set(1, scaleY, 1);
      _dummy.updateMatrix();
      pinInstanced.setMatrixAt(i, _dummy.matrix);
    }
    pinInstanced.instanceMatrix.needsUpdate = true;
    pinInstanced.computeBoundingSphere();
    scene.add(pinInstanced);

    // 3. Composite Multi-Layer Procedural NFC Card Assembly
    const cardRoot = new THREE.Group();
    cardRoot.position.y = 1.48;
    scene.add(cardRoot);

    const cardW = 3.2;
    const cardH = 2.0;
    const cardR = 0.16;

    // Layer A: Front Machined Metal Shell
    const frontLayer = new THREE.Group();
    const shellShape = makeRoundedRectShape(cardW, cardH, cardR);
    const frontShellGeo = new THREE.ExtrudeGeometry(shellShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
    });
    frontShellGeo.translate(0, 0, -0.018);

    const initialFinish =
      CARD_FINISHES.find((f) => f.id === stateRef.current.finishId) || CARD_FINISHES[0];
    const initialProfile =
      CARD_PROFILES.find((p) => p.id === stateRef.current.profileId) || CARD_PROFILES[0];

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: initialFinish.shellColor,
      roughness: initialFinish.shellRoughness,
      metalness: initialFinish.shellMetalness,
      bumpMap,
      bumpScale: 0.004,
      roughnessMap,
      clearcoat: 0.28,
      clearcoatRoughness: 0.22,
      anisotropy: 0.75,
    });

    const frontShellMesh = new THREE.Mesh(frontShellGeo, shellMat);
    frontShellMesh.castShadow = true;
    frontShellMesh.receiveShadow = true;
    frontLayer.add(frontShellMesh);

    // Perimeter chamfer inlay trim ring
    const trimOuter = makeRoundedRectShape(cardW + 0.03, cardH + 0.03, cardR + 0.012);
    const trimHole = makeRoundedRectShape(cardW - 0.04, cardH - 0.04, cardR - 0.02);
    trimOuter.holes.push(trimHole);
    const trimGeo = new THREE.ExtrudeGeometry(trimOuter, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    trimGeo.translate(0, 0, -0.014);
    const trimMat = new THREE.MeshPhysicalMaterial({
      color: initialFinish.trimColor,
      roughness: 0.16,
      metalness: 0.96,
    });
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    frontLayer.add(trimMesh);

    // Front engraved artwork plate
    let frontTex = createCardFrontTexture(initialProfile, initialFinish, maxAniso);
    const faceGeo = new THREE.PlaneGeometry(cardW - 0.08, cardH - 0.08);
    const frontFaceMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.34,
      metalness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const frontFaceMesh = new THREE.Mesh(faceGeo, frontFaceMat);
    frontFaceMesh.position.z = 0.034;
    frontLayer.add(frontFaceMesh);

    cardRoot.add(frontLayer);

    // Layer B: Internal Embedded Copper NFC Antenna Coil (TubeGeometry)
    const coilLayer = new THREE.Group();
    const coilPts: THREE.Vector3[] = [];
    const loops = 4;
    for (let i = 0; i < loops; i++) {
      const inset = 0.22 + i * 0.065;
      const hw = cardW / 2 - inset;
      const hh = cardH / 2 - inset;
      coilPts.push(new THREE.Vector3(-hw, -hh, 0));
      coilPts.push(new THREE.Vector3(hw, -hh, 0));
      coilPts.push(new THREE.Vector3(hw, hh, 0));
      coilPts.push(new THREE.Vector3(-hw, hh, 0));
    }
    const coilCurve = new THREE.CatmullRomCurve3(coilPts, false, 'catmullrom', 0.08);
    const coilGeo = new THREE.TubeGeometry(coilCurve, 220, 0.012, 8, false);
    const copperMat = new THREE.MeshPhysicalMaterial({
      color: 0xd98a4e,
      roughness: 0.24,
      metalness: 0.94,
    });
    const coilMesh = new THREE.Mesh(coilGeo, copperMat);
    coilLayer.add(coilMesh);

    // FR-4 PCB Substrate Frame
    const pcbShape = makeRoundedRectShape(cardW - 0.16, cardH - 0.16, cardR - 0.05);
    const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
      depth: 0.014,
      bevelEnabled: false,
    });
    pcbGeo.translate(0, 0, -0.007);
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x0f3b2e,
      roughness: 0.78,
      metalness: 0.08,
    });
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    pcbMesh.position.z = -0.014;
    coilLayer.add(pcbMesh);

    cardRoot.add(coilLayer);

    // Layer C: Central NTAG Silicon Chip & Gold Contact Pads
    const chipLayer = new THREE.Group();
    const chipBodyGeo = new THREE.BoxGeometry(0.42, 0.34, 0.032);
    const chipBodyMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.62,
      metalness: 0.2,
    });
    const chipBody = new THREE.Mesh(chipBodyGeo, chipBodyMat);
    chipLayer.add(chipBody);

    const padGeo = new THREE.BoxGeometry(0.09, 0.06, 0.012);
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6b85c,
      roughness: 0.2,
      metalness: 0.96,
    });
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const pad = new THREE.Mesh(padGeo, goldMat);
        pad.position.set(col === 0 ? -0.11 : 0.11, (row - 1) * 0.09, 0.018);
        chipLayer.add(pad);
      }
    }
    cardRoot.add(chipLayer);

    // Layer D: Rear Anodized Backplate + Procedural QR Matrix
    const backLayer = new THREE.Group();
    const backShellGeo = new THREE.ExtrudeGeometry(shellShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
    });
    backShellGeo.translate(0, 0, -0.018);
    const backShellMesh = new THREE.Mesh(backShellGeo, shellMat);
    backShellMesh.castShadow = true;
    backShellMesh.receiveShadow = true;
    backLayer.add(backShellMesh);

    let backTex = createCardBackTexture(initialProfile, initialFinish, maxAniso);
    const backFaceMat = new THREE.MeshStandardMaterial({
      map: backTex,
      roughness: 0.38,
      metalness: 0.48,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const backFaceMesh = new THREE.Mesh(faceGeo, backFaceMat);
    backFaceMesh.rotation.y = Math.PI;
    backFaceMesh.position.z = -0.034;
    backLayer.add(backFaceMesh);

    cardRoot.add(backLayer);

    // Config Updater
    let lastProfileId = stateRef.current.profileId;
    let lastFinishId = stateRef.current.finishId;
    let lastMode = stateRef.current.studioMode;

    const applyConfig = () => {
      const st = stateRef.current;
      const fin = CARD_FINISHES.find((f) => f.id === st.finishId) || CARD_FINISHES[0];
      const prof = CARD_PROFILES.find((p) => p.id === st.profileId) || CARD_PROFILES[0];

      if (st.finishId !== lastFinishId || st.profileId !== lastProfileId) {
        lastFinishId = st.finishId;
        lastProfileId = st.profileId;

        shellMat.color.setHex(fin.shellColor);
        shellMat.roughness = fin.shellRoughness;
        shellMat.metalness = fin.shellMetalness;
        trimMat.color.setHex(fin.trimColor);
        collarMat.color.setHex(fin.trimColor);
        pinMat.color.setHex(fin.trimColor);

        const nextFront = createCardFrontTexture(prof, fin, maxAniso);
        const nextBack = createCardBackTexture(prof, fin, maxAniso);
        frontFaceMat.map = nextFront;
        frontFaceMat.needsUpdate = true;
        backFaceMat.map = nextBack;
        backFaceMat.needsUpdate = true;
        frontTex.dispose();
        backTex.dispose();
        frontTex = nextFront;
        backTex = nextBack;
      }

      if (st.studioMode !== lastMode) {
        lastMode = st.studioMode;
        const isDark = st.studioMode === 'dark';
        const bgHex = isDark ? darkBg : lightBg;
        scene.background = new THREE.Color(bgHex);
        (scene.fog as THREE.FogExp2).color.setHex(bgHex);
        floorMat.color.setHex(isDark ? 0x0b1220 : 0xdde5ee);
        plinthMat.color.setHex(isDark ? 0x162032 : 0x334155);
        cradleMat.color.setHex(isDark ? 0x0b1220 : 0x1e293b);
        shadowMat.opacity = isDark ? 0.55 : 0.3;

        const nextGrid = createFloorGridTexture(isDark, maxAniso);
        gridMat.map = nextGrid;
        gridMat.needsUpdate = true;
        floorGridTex.dispose();
        floorGridTex = nextGrid;
      }
    };
    applyConfigRef.current = applyConfig;

    // Smooth camera preset transitions (cancelled immediately on user orbit)
    let transitionActive = false;
    triggerCameraRef.current = (preset: CameraPresetId) => {
      const target = CAMERA_PRESETS[preset] || CAMERA_PRESETS.hero;
      _camGoalPos.set(...target.pos);
      _camGoalTarget.set(...target.target);
      transitionActive = true;
    };

    const onControlStart = () => {
      transitionActive = false;
    };
    controls.addEventListener('start', onControlStart);

    // Resize listener
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation loop with exponential damping and software-WebGL pacing
    let frameId = 0;
    let disposed = false;
    let currentExplode = stateRef.current.explode;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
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
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth damped exploded-view separation
      currentExplode = THREE.MathUtils.damp(currentExplode, stateRef.current.explode, 6.5, delta);
      frontLayer.position.z = 0.02 + currentExplode * 0.85;
      coilLayer.position.z = currentExplode * 0.14;
      chipLayer.position.z = -currentExplode * 0.18;
      backLayer.position.z = -0.02 - currentExplode * 0.85;

      // Subtle living poise above the pedestal
      cardRoot.position.y = 1.48 + Math.sin(elapsed * 1.15) * 0.035;
      cardRoot.rotation.y = Math.sin(elapsed * 0.35) * 0.08;

      if (transitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 5.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 5.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 5.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 5.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 5.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 5.5, delta);
        if (
          camera.position.distanceTo(_camGoalPos) < 0.02 &&
          controls.target.distanceTo(_camGoalTarget) < 0.02
        ) {
          transitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      applyConfigRef.current = null;
      triggerCameraRef.current = null;

      // Dispose GPU assets
      floorGeo.dispose();
      floorMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      floorGridTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      collarGeo.dispose();
      collarMat.dispose();
      cradleGeo.dispose();
      cradleMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      frontShellGeo.dispose();
      backShellGeo.dispose();
      shellMat.dispose();
      trimGeo.dispose();
      trimMat.dispose();
      faceGeo.dispose();
      frontFaceMat.dispose();
      backFaceMat.dispose();
      frontTex.dispose();
      backTex.dispose();
      coilGeo.dispose();
      copperMat.dispose();
      pcbGeo.dispose();
      pcbMat.dispose();
      chipBodyGeo.dispose();
      chipBodyMat.dispose();
      padGeo.dispose();
      goldMat.dispose();
      envTex.dispose();
      softboxes.forEach((sb) => sb.dispose());

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full select-none cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D N3Rah Tech NFC Titanium Card"
    />
  );
}
