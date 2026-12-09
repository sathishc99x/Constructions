import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function createSandTextures(maxAnisotropy = 4) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const colorCtx = colorCanvas.getContext('2d');
  const colorImg = colorCtx.createImageData(size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');
  const bumpImg = bumpCtx.createImageData(size, size);

  const cData = colorImg.data;
  const bData = bumpImg.data;

  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    const vTau = v * Math.PI * 2;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const uTau = u * Math.PI * 2;

      const rippleWave =
        Math.sin(uTau * 7 + Math.sin(vTau * 2) * 1.35 + Math.cos(vTau * 3) * 0.45) * 0.5 + 0.5;
      const fineRipple =
        Math.sin(uTau * 16 + vTau * 3 + Math.sin(vTau * 4) * 0.8) * 0.5 + 0.5;

      const patch =
        0.5 +
        0.25 * Math.sin(uTau * 2 + 0.7) * Math.cos(vTau * 2 - 0.4) +
        0.25 * Math.cos(uTau * 3 - vTau * 2 + 1.1);

      const r1 = nextRand();
      const r2 = nextRand();
      let grain = (r1 + r2 - 1.0) * 20;
      if (r1 > 0.985) grain -= 26;
      else if (r1 < 0.015) grain += 18;

      const heightVal = rippleWave * 0.55 + fineRipple * 0.2 + patch * 0.25;
      const shade = (heightVal - 0.5) * 22 + grain;

      const r = Math.max(0, Math.min(255, Math.round(202 + shade * 0.95)));
      const g = Math.max(0, Math.min(255, Math.round(176 + shade * 0.86)));
      const b = Math.max(0, Math.min(255, Math.round(138 + shade * 0.72)));

      const idx = (y * size + x) * 4;
      cData[idx] = r;
      cData[idx + 1] = g;
      cData[idx + 2] = b;
      cData[idx + 3] = 255;

      const bumpByte = Math.max(
        0,
        Math.min(255, Math.round(heightVal * 185 + (r1 - 0.5) * 65))
      );
      bData[idx] = bumpByte;
      bData[idx + 1] = bumpByte;
      bData[idx + 2] = bumpByte;
      bData[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(34, 34);
  colorTex.anisotropy = Math.min(8, maxAnisotropy);

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(34, 34);
  bumpTex.anisotropy = Math.min(8, maxAnisotropy);

  return { colorTex, bumpTex };
}

function createPlasterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e4ddd0';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i += 1) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 212 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v}, ${v - 5}, ${v - 14})`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createPlotSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#001C3D';
  ctx.fillRect(0, 0, 768, 144);
  ctx.strokeStyle = '#FCBC00';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 760, 136);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 46px "Barlow Condensed", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('14.0 m × 10.0 m · 1,507 SQ.FT', 384, 72);
  return new THREE.CanvasTexture(canvas);
}

function createSkyDomeMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#6682a3') },
      uHorizonColor: { value: new THREE.Color('#d2c6b8') },
      uSunDir: { value: new THREE.Vector3(0.5, 0.4, 0.5).normalize() },
      uSunColor: { value: new THREE.Color('#ffe8cf') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 1.45, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.65));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 16.0) * 0.25;
        col += uSunColor * pow(sunAmt, 140.0) * 0.65;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function createRebarCage(width, height, depth, barMat, stirrupMat, numStirrups = 5) {
  const group = new THREE.Group();
  const hw = width / 2;
  const hd = depth / 2;
  const corners = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ];
  const barGeo = new THREE.CylinderGeometry(0.022, 0.022, height, 6);
  corners.forEach(([cx, cz]) => {
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.position.set(cx, height / 2, cz);
    group.add(bar);
  });
  const ringGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(width, 0.02, depth));
  for (let i = 0; i < numStirrups; i += 1) {
    const y = 0.14 + (i / Math.max(1, numStirrups - 1)) * (height - 0.28);
    const ring = new THREE.LineSegments(ringGeo, stirrupMat);
    ring.position.y = y;
    group.add(ring);
  }
  return group;
}

function createWorker(x, y, z, shirtColor = 0xe8590c, helmetColor = 0xfacc15) {
  const group = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: 0x222326, roughness: 0.8 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.55,
    emissive: shirtColor,
    emissiveIntensity: 0.15,
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: helmetColor,
    roughness: 0.3,
    emissive: helmetColor,
    emissiveIntensity: 0.12,
  });

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.78, 10), legMat);
  legs.position.y = 0.39;
  legs.castShadow = true;
  group.add(legs);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.68, 10), shirtMat);
  torso.position.y = 1.08;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), helmetMat);
  head.position.y = 1.58;
  head.castShadow = true;
  group.add(head);

  group.position.set(x, y, z);
  return group;
}

const MIN_CAMERA_Y = 3.2;
const MIN_LOOK_Y = 1.0;
const MIN_PHI = 0.22;
const MAX_PHI = Math.PI / 2 - 0.14;

const START_THETA = -0.62;
const CAMERA_ORBIT_KEYS = [
  { p: 0.0, theta: START_THETA, radius: 28.5, camY: 19.0, lookY: 1.2 },
  { p: 0.18, theta: START_THETA + Math.PI * 0.38, radius: 27.0, camY: 14.0, lookY: 2.0 },
  { p: 0.38, theta: START_THETA + Math.PI * 0.78, radius: 26.5, camY: 14.5, lookY: 6.2 },
  { p: 0.58, theta: START_THETA + Math.PI * 1.22, radius: 27.5, camY: 18.0, lookY: 11.2 },
  { p: 0.78, theta: START_THETA + Math.PI * 1.64, radius: 29.5, camY: 15.5, lookY: 12.2 },
  { p: 1.0, theta: START_THETA + Math.PI * 2.0 + 0.38, radius: 44.0, camY: 14.5, lookY: 14.0 },
];

const SKY_PHASES = [
  { p: 0.0, horizon: '#d2c6b8', zenith: '#6682a3', sun: '#ffe8cf', sunInt: 2.05, hemiSky: '#cad6e5', hemiInt: 0.75 },
  { p: 0.25, horizon: '#c8d8e6', zenith: '#5a86b8', sun: '#fff4e4', sunInt: 2.45, hemiSky: '#dce8f4', hemiInt: 0.84 },
  { p: 0.65, horizon: '#d6d1c6', zenith: '#52749e', sun: '#fff8ed', sunInt: 2.65, hemiSky: '#dce4ef', hemiInt: 0.88 },
  { p: 1.0, horizon: '#d9a476', zenith: '#465d82', sun: '#ffba75', sunInt: 2.85, hemiSky: '#ffd6b0', hemiInt: 0.95 },
];

const _orbitOut = { pos: new THREE.Vector3(), look: new THREE.Vector3() };

function sampleOrbitRig(p) {
  const clamped = clamp01(p);
  let a = CAMERA_ORBIT_KEYS[0];
  let b = CAMERA_ORBIT_KEYS[CAMERA_ORBIT_KEYS.length - 1];
  for (let i = 0; i < CAMERA_ORBIT_KEYS.length - 1; i += 1) {
    if (clamped >= CAMERA_ORBIT_KEYS[i].p && clamped <= CAMERA_ORBIT_KEYS[i + 1].p) {
      a = CAMERA_ORBIT_KEYS[i];
      b = CAMERA_ORBIT_KEYS[i + 1];
      break;
    }
  }
  const t = a === b ? 1 : smoothstep(a.p, b.p, clamped);
  const theta = THREE.MathUtils.lerp(a.theta, b.theta, t);
  const radius = THREE.MathUtils.lerp(a.radius, b.radius, t);
  const camY = Math.max(MIN_CAMERA_Y, THREE.MathUtils.lerp(a.camY, b.camY, t));
  const lookY = Math.max(MIN_LOOK_Y, THREE.MathUtils.lerp(a.lookY, b.lookY, t));

  _orbitOut.look.set(0, lookY, 0);
  _orbitOut.pos.set(Math.sin(theta) * radius, camY, Math.cos(theta) * radius);
  return _orbitOut;
}

const _colA = new THREE.Color();
const _colB = new THREE.Color();
const _skyOut = {
  horizon: new THREE.Color(),
  zenith: new THREE.Color(),
  sun: new THREE.Color(),
  hemiSky: new THREE.Color(),
  sunInt: 2.2,
  hemiInt: 0.78,
};

function sampleSky(p) {
  for (let i = 0; i < SKY_PHASES.length - 1; i += 1) {
    const a = SKY_PHASES[i];
    const b = SKY_PHASES[i + 1];
    if (p >= a.p && p <= b.p) {
      const t = smoothstep(a.p, b.p, p);
      _colA.set(a.horizon);
      _colB.set(b.horizon);
      _skyOut.horizon.copy(_colA).lerp(_colB, t);
      _colA.set(a.zenith);
      _colB.set(b.zenith);
      _skyOut.zenith.copy(_colA).lerp(_colB, t);
      _colA.set(a.sun);
      _colB.set(b.sun);
      _skyOut.sun.copy(_colA).lerp(_colB, t);
      _colA.set(a.hemiSky);
      _colB.set(b.hemiSky);
      _skyOut.hemiSky.copy(_colA).lerp(_colB, t);
      _skyOut.sunInt = THREE.MathUtils.lerp(a.sunInt, b.sunInt, t);
      _skyOut.hemiInt = THREE.MathUtils.lerp(a.hemiInt, b.hemiInt, t);
      return _skyOut;
    }
  }
  const last = SKY_PHASES[SKY_PHASES.length - 1];
  _skyOut.horizon.set(last.horizon);
  _skyOut.zenith.set(last.zenith);
  _skyOut.sun.set(last.sun);
  _skyOut.hemiSky.set(last.hemiSky);
  _skyOut.sunInt = last.sunInt;
  _skyOut.hemiInt = last.hemiInt;
  return _skyOut;
}

export default function BuildingScene({ progressRef, isXray, resetSignal, onOrbitChange }) {
  const mountRef = useRef(null);
  const xrayRef = useRef(isXray);
  const orbitOffsetRef = useRef({
    yaw: 0,
    pitch: 0,
    dragging: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    orbited: false,
  });
  const mouseParallaxRef = useRef({ x: 0, y: 0 });
  const dampedProgressRef = useRef(progressRef.current || 0);

  useEffect(() => {
    xrayRef.current = isXray;
  }, [isXray]);

  useEffect(() => {
    orbitOffsetRef.current.yaw = 0;
    orbitOffsetRef.current.pitch = 0;
    orbitOffsetRef.current.orbited = false;
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    const fog = new THREE.Fog(0xd2c6b8, 58, 175);
    scene.fog = fog;
    scene.background = new THREE.Color(0xd2c6b8);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.2, 300);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;

    const skyMat = createSkyDomeMaterial();
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(185, 32, 24), skyMat);
    scene.add(skyDome);

    const hemiLight = new THREE.HemisphereLight(0xcad6e5, 0x7c674c, 0.78);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffe8cf, 2.2);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = window.innerWidth >= 900 ? 1536 : 1024;
    sunLight.shadow.mapSize.height = window.innerWidth >= 900 ? 1536 : 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 140;
    const sd = 34;
    sunLight.shadow.camera.left = -sd;
    sunLight.shadow.camera.right = sd;
    sunLight.shadow.camera.top = sd;
    sunLight.shadow.camera.bottom = -sd;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xc6d8ec, 0.55);
    fillLight.position.set(-32, 18, -28);
    scene.add(fillLight);

    // 1. Realistic Sand Ground, Street & Cleared Pad (Before Completion)
    const { colorTex: sandColorTex, bumpTex: sandBumpTex } = createSandTextures(
      renderer.capabilities.getMaxAnisotropy()
    );
    const groundGeo = new THREE.PlaneGeometry(240, 240, 64, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const gPos = groundGeo.attributes.position;
    for (let i = 0; i < gPos.count; i += 1) {
      const gx = gPos.getX(i);
      const gz = gPos.getZ(i);
      const edgeMaskX = smoothstep(18, 32, Math.abs(gx));
      const edgeMaskZ = gz < 0 ? smoothstep(16, 30, Math.abs(gz)) : smoothstep(23, 36, gz);
      const edgeMask = Math.max(edgeMaskX, edgeMaskZ);
      const dune =
        (Math.sin(gx * 0.075 + gz * 0.04) * 0.42 +
          Math.cos(gz * 0.09 - gx * 0.03) * 0.34) *
        edgeMask;
      gPos.setY(i, dune);
    }
    groundGeo.computeVertexNormals();

    const ground = new THREE.Mesh(
      groundGeo,
      new THREE.MeshStandardMaterial({
        map: sandColorTex,
        bumpMap: sandBumpTex,
        bumpScale: 0.18,
        roughness: 0.94,
        metalness: 0.0,
      })
    );
    ground.receiveShadow = true;
    scene.add(ground);

    // Asphalt Street in Front (z = 18.2)
    const streetGroup = new THREE.Group();
    const asphalt = new THREE.Mesh(
      new THREE.BoxGeometry(180, 0.08, 7.2),
      new THREE.MeshStandardMaterial({ color: 0x33312e, roughness: 0.9 })
    );
    asphalt.position.set(0, 0.04, 18.2);
    asphalt.receiveShadow = true;
    streetGroup.add(asphalt);
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(180, 0.16, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x999286, roughness: 0.85 })
    );
    curb.position.set(0, 0.08, 14.4);
    streetGroup.add(curb);
    scene.add(streetGroup);

    // Compacted Graded Sand Pad (17.5 x 13.5m)
    const clearedPad = new THREE.Mesh(
      new THREE.BoxGeometry(17.5, 0.06, 13.5),
      new THREE.MeshStandardMaterial({
        color: 0xa68964,
        map: sandColorTex,
        bumpMap: sandBumpTex,
        bumpScale: 0.1,
        roughness: 0.96,
      })
    );
    clearedPad.position.y = 0.03;
    clearedPad.receiveShadow = true;
    scene.add(clearedPad);

    // Plot Dimensions Sign (hidden once finished driveway appears)
    const plotSignTex = createPlotSignTexture();
    const plotSign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.05),
      new THREE.MeshBasicMaterial({ map: plotSignTex })
    );
    plotSign.rotation.x = -Math.PI / 2;
    plotSign.position.set(0, 0.08, 7.3);
    scene.add(plotSign);

    // 2. Stage 01: Survey Grid, Timber Stakes, Total Station & 8-Story Ghost Wireframe
    const stage1Group = new THREE.Group();
    scene.add(stage1Group);

    const gridX = [-6.2, -2.1, 2.1, 6.2];
    const gridZ = [-4.2, 0, 4.2];
    const surveyPts = [];
    gridX.forEach((x) => {
      surveyPts.push(new THREE.Vector3(x, 0.08, -5.6), new THREE.Vector3(x, 0.08, 5.6));
    });
    gridZ.forEach((z) => {
      surveyPts.push(new THREE.Vector3(-7.6, 0.08, z), new THREE.Vector3(7.6, 0.08, z));
    });
    surveyPts.push(
      new THREE.Vector3(-7.6, 0.08, -5.6), new THREE.Vector3(7.6, 0.08, -5.6),
      new THREE.Vector3(7.6, 0.08, -5.6), new THREE.Vector3(7.6, 0.08, 5.6),
      new THREE.Vector3(7.6, 0.08, 5.6), new THREE.Vector3(-7.6, 0.08, 5.6),
      new THREE.Vector3(-7.6, 0.08, 5.6), new THREE.Vector3(-7.6, 0.08, -5.6)
    );
    const surveyMat = new THREE.LineDashedMaterial({
      color: 0xfaf8f4,
      dashSize: 0.36,
      gapSize: 0.22,
      transparent: true,
      opacity: 0.85,
    });
    const surveyLines = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(surveyPts),
      surveyMat
    );
    surveyLines.computeLineDistances();
    stage1Group.add(surveyLines);

    const timberMat = new THREE.MeshStandardMaterial({ color: 0x7d5836, roughness: 0.9 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xe8590c, roughness: 0.5 });
    [
      [-7.6, -5.6],
      [7.6, -5.6],
      [-7.6, 5.6],
      [7.6, 5.6],
      [0, -5.6],
      [0, 5.6],
    ].forEach(([sx, sz]) => {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 6), timberMat);
      stake.position.set(sx, 0.27, sz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), orangeMat);
      cap.position.set(sx, 0.56, sz);
      stage1Group.add(stake, cap);
    });

    gridX.forEach((x) => {
      gridZ.forEach((z) => {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.08), orangeMat);
        cross.position.set(x, 0.07, z);
        const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.32), orangeMat);
        cross2.position.set(x, 0.07, z);
        stage1Group.add(cross, cross2);
      });
    });

    const tripodGroup = new THREE.Group();
    const legGeo = new THREE.CylinderGeometry(0.03, 0.025, 1.45, 6);
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xe6a117, roughness: 0.45 });
    [0, 2.09, 4.18].forEach((ang) => {
      const leg = new THREE.Mesh(legGeo, yellowMat);
      leg.position.set(Math.cos(ang) * 0.24, 0.68, Math.sin(ang) * 0.24);
      leg.rotation.z = Math.cos(ang) * 0.24;
      leg.rotation.x = -Math.sin(ang) * 0.24;
      tripodGroup.add(leg);
    });
    const tsHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.24), orangeMat);
    tsHead.position.y = 1.48;
    tripodGroup.add(tsHead);
    tripodGroup.position.set(8.6, 0, 6.2);
    stage1Group.add(tripodGroup);

    // 8-Story Building Ghost Wireframe (14 x 25.6 x 10m)
    const numFloors = 8;
    const floorH = 3.2;
    const totalH = numFloors * floorH;
    const ghostGroup = new THREE.Group();
    const ghostMat = new THREE.LineBasicMaterial({ color: 0xe8e0d2, transparent: true, opacity: 0.28 });
    const outerBoxWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(14, totalH, 10)),
      ghostMat
    );
    outerBoxWire.position.y = totalH / 2 + 0.32;
    ghostGroup.add(outerBoxWire);
    for (let f = 1; f <= numFloors; f += 1) {
      const w = f >= 7 ? 12.4 : 14;
      const slabWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.05, 10)),
        ghostMat
      );
      slabWire.position.y = f * floorH + 0.32;
      ghostGroup.add(slabWire);
    }
    stage1Group.add(ghostGroup);

    // 3. Stage 02: Excavation, PCC, Rebar Mat, Shuttering, Foundation, Plinth Beams, Mounds
    const stage2Group = new THREE.Group();
    scene.add(stage2Group);

    const pit = new THREE.Mesh(
      new THREE.BoxGeometry(15.6, 0.14, 11.6),
      new THREE.MeshStandardMaterial({ color: 0x5d4937, roughness: 0.96 })
    );
    pit.position.y = 0.08;
    pit.receiveShadow = true;
    stage2Group.add(pit);

    const pccBed = new THREE.Mesh(
      new THREE.BoxGeometry(14.8, 0.18, 10.8),
      new THREE.MeshStandardMaterial({ color: 0x918b80, roughness: 0.92 })
    );
    pccBed.position.y = 0.16;
    pccBed.receiveShadow = true;
    stage2Group.add(pccBed);

    const rebarMat = new THREE.MeshStandardMaterial({ color: 0x585c62, metalness: 0.7, roughness: 0.35 });
    const stirrupMat = new THREE.LineBasicMaterial({ color: 0x4b4e54 });
    const rebarGridGroup = new THREE.Group();
    for (let rx = -6.8; rx <= 6.8; rx += 0.72) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 10.0), rebarMat);
      bar.position.set(rx, 0.28, 0);
      rebarGridGroup.add(bar);
    }
    for (let rz = -4.8; rz <= 4.8; rz += 0.72) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.04, 0.04), rebarMat);
      bar.position.set(0, 0.31, rz);
      rebarGridGroup.add(bar);
    }
    stage2Group.add(rebarGridGroup);

    const shutterMat = new THREE.MeshStandardMaterial({ color: 0xc45b24, roughness: 0.58 });
    const shutterGroup = new THREE.Group();
    const shN = new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.62, 0.2), shutterMat);
    shN.position.set(0, 0.35, -5.25);
    const shS = shN.clone();
    shS.position.z = 5.25;
    const shW = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 10.7), shutterMat);
    shW.position.set(-7.25, 0.35, 0);
    const shE = shW.clone();
    shE.position.x = 7.25;
    shutterGroup.add(shN, shS, shW, shE);
    stage2Group.add(shutterGroup);

    const foundMat = new THREE.MeshStandardMaterial({ color: 0xb4aea3, roughness: 0.86 });
    const foundSlab = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.5, 10.4), foundMat);
    foundSlab.position.y = 0.32;
    foundSlab.receiveShadow = true;
    foundSlab.castShadow = true;
    stage2Group.add(foundSlab);

    const plinthBeamsGroup = new THREE.Group();
    gridZ.forEach((z) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.36, 0.38), foundMat);
      beam.position.set(0, 0.54, z);
      plinthBeamsGroup.add(beam);
    });
    stage2Group.add(plinthBeamsGroup);

    const starterCagesGroup = new THREE.Group();
    gridX.forEach((x) => {
      gridZ.forEach((z) => {
        const cage = createRebarCage(0.36, 1.35, 0.36, rebarMat, stirrupMat, 4);
        cage.position.set(x, 0.45, z);
        starterCagesGroup.add(cage);
      });
    });
    stage2Group.add(starterCagesGroup);

    const basementGroup = new THREE.Group();
    const baseWallMat = new THREE.MeshStandardMaterial({ color: 0x9e988e, roughness: 0.88 });
    const waterProofMat = new THREE.MeshStandardMaterial({ color: 0x262624, roughness: 0.9 });
    const bwN = new THREE.Mesh(new THREE.BoxGeometry(14.4, 1.35, 0.34), baseWallMat);
    bwN.position.set(0, 0.72, -5.05);
    const bwS = bwN.clone();
    bwS.position.z = 5.05;
    const bwW = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.35, 10.4), baseWallMat);
    bwW.position.set(-7.05, 0.72, 0);
    const bwE = bwW.clone();
    bwE.position.x = 7.05;
    const wpBand = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.16, 10.5), waterProofMat);
    wpBand.position.y = 0.28;
    basementGroup.add(bwN, bwS, bwW, bwE, wpBand);
    stage2Group.add(basementGroup);

    const moundGroup = new THREE.Group();
    const moundMat = new THREE.MeshStandardMaterial({
      color: 0x8f7454,
      map: sandColorTex,
      bumpMap: sandBumpTex,
      bumpScale: 0.14,
      roughness: 0.96,
    });
    [
      [-12.2, 0, -4.6, 2.0, 1.0],
      [12.8, 0, -8.4, 2.1, 1.05],
      [6.8, 0, 9.8, 1.9, 0.9],
    ].forEach(([mx, my, mz, mr, mh]) => {
      const mound = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 12), moundMat);
      mound.position.set(mx, my + mh / 2, mz);
      mound.castShadow = true;
      mound.receiveShadow = true;
      moundGroup.add(mound);
    });
    stage2Group.add(moundGroup);

    // 4. Construction Compound: Site Office, Stockpiles, Machines, Working Lift, Crane & Crew
    const constructionSiteGroup = new THREE.Group();
    scene.add(constructionSiteGroup);

    const siteOffice = new THREE.Group();
    const officeBody = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 2.5, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x2a343f, roughness: 0.65 })
    );
    officeBody.position.y = 1.25;
    officeBody.castShadow = true;
    const officeTrim = new THREE.Mesh(
      new THREE.BoxGeometry(4.9, 0.16, 2.5),
      new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.5 })
    );
    officeTrim.position.y = 2.48;
    const officeWin = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.95, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x99b8d4, roughness: 0.25 })
    );
    officeWin.position.set(-1.1, 1.35, 1.22);
    const officeDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.85, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x454e59 })
    );
    officeDoor.position.set(1.1, 0.95, 1.22);
    siteOffice.add(officeBody, officeTrim, officeWin, officeDoor);
    siteOffice.position.set(-11.2, 0, -9.2);
    constructionSiteGroup.add(siteOffice);

    const stockpilesGroup = new THREE.Group();
    const sandPile = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 1.0, 14),
      new THREE.MeshStandardMaterial({
        color: 0xdcc39b,
        map: sandColorTex,
        bumpMap: sandBumpTex,
        bumpScale: 0.12,
        roughness: 0.95,
      })
    );
    sandPile.position.set(-10.5, 0.5, 2.5);
    sandPile.castShadow = true;
    sandPile.receiveShadow = true;
    const brickStack = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.1, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xbe6247, roughness: 0.9 })
    );
    brickStack.position.set(-10.5, 0.55, 5.2);
    stockpilesGroup.add(sandPile, brickStack);
    constructionSiteGroup.add(stockpilesGroup);

    const jcbTrackMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1c, roughness: 0.85 });
    const jcbYellowMat = new THREE.MeshStandardMaterial({ color: 0xeba816, roughness: 0.42, metalness: 0.15 });
    const jcbSteelMat = new THREE.MeshStandardMaterial({ color: 0xc2c8ce, metalness: 0.8, roughness: 0.25 });
    const jcbCabGlass = new THREE.MeshPhysicalMaterial({ color: 0x2a3640, transparent: true, opacity: 0.78, roughness: 0.15 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x181816, roughness: 0.9 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x2c2c29, roughness: 0.5 });

    // Detailed Articulated JCB Excavator
    const excavatorGroup = new THREE.Group();
    [-0.92, 0.92].forEach((tz) => {
      const track = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.56, 0.52), jcbTrackMat);
      track.position.set(0, 0.28, tz);
      track.castShadow = true;
      excavatorGroup.add(track);
    });
    const underCarriage = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 1.5), jcbTrackMat);
    underCarriage.position.set(0, 0.4, 0);
    excavatorGroup.add(underCarriage);

    const exTurret = new THREE.Group();
    exTurret.position.y = 0.75;
    const exBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 1.85), jcbYellowMat);
    exBody.position.set(-0.2, 0.48, 0);
    exBody.castShadow = true;
    const exCounterWeight = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.9, 1.85), jcbTrackMat);
    exCounterWeight.position.set(-1.35, 0.48, 0);
    const exCab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 1.1), jcbCabGlass);
    exCab.position.set(0.15, 1.45, 0.35);
    const exCabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 1.18), jcbYellowMat);
    exCabRoof.position.set(0.15, 2.1, 0.35);
    exTurret.add(exBody, exCounterWeight, exCab, exCabRoof);

    const exBoomPivot = new THREE.Group();
    exBoomPivot.position.set(0.85, 0.85, -0.35);
    const exBoom = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.34, 0.28), jcbYellowMat);
    exBoom.position.set(1.2, 0.95, 0);
    exBoom.rotation.z = 0.68;
    exBoom.castShadow = true;
    const exPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.65, 8), jcbSteelMat);
    exPiston.position.set(0.85, 0.55, 0);
    exPiston.rotation.z = 0.82;
    exBoomPivot.add(exBoom, exPiston);

    const exDipperPivot = new THREE.Group();
    exDipperPivot.position.set(2.15, 1.85, 0);
    const exDipper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.15, 0.24), jcbYellowMat);
    exDipper.position.set(0.35, -0.95, 0);
    exDipper.rotation.z = 0.35;
    exDipper.castShadow = true;
    const exBucket = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.62, 0.72), jcbTrackMat);
    exBucket.position.set(0.75, -1.95, 0);
    exBucket.rotation.z = -0.3;
    exDipperPivot.add(exDipper, exBucket);

    exBoomPivot.add(exDipperPivot);
    exTurret.add(exBoomPivot);
    excavatorGroup.add(exTurret);
    excavatorGroup.position.set(-9.4, 0, -2.2);
    excavatorGroup.rotation.y = 0.25;
    constructionSiteGroup.add(excavatorGroup);

    // Concrete Mixer Truck
    const mixerGroup = new THREE.Group();
    const mxChassis = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.42, 1.85),
      new THREE.MeshStandardMaterial({ color: 0x222220, roughness: 0.8 })
    );
    mxChassis.position.y = 0.46;
    const mxCab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.65, 1.8), orangeMat);
    mxCab.position.set(1.55, 1.35, 0);
    mxCab.castShadow = true;
    const mxWindshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 1.5), jcbCabGlass);
    mxWindshield.position.set(2.26, 1.55, 0);
    const mxSideWindows = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.62, 1.84), jcbCabGlass);
    mxSideWindows.position.set(1.62, 1.55, 0);

    const mxDrumGroup = new THREE.Group();
    mxDrumGroup.position.set(-0.45, 1.55, 0);
    mxDrumGroup.rotation.z = -0.22;

    const mxDrumSpin = new THREE.Group();
    const mxDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.02, 2.45, 20), yellowMat);
    mxDrum.rotation.z = Math.PI / 2;
    mxDrum.castShadow = true;
    const mxStripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.99, 0.32, 20),
      new THREE.MeshStandardMaterial({ color: 0xfaf8f4, roughness: 0.45 })
    );
    mxStripe.rotation.z = Math.PI / 2;
    mxStripe.position.x = 0.25;
    mxDrumSpin.add(mxDrum, mxStripe);

    const ribMat = new THREE.MeshStandardMaterial({ color: 0xd4932a, roughness: 0.45 });
    for (let r = 0; r < 3; r += 1) {
      const ang = (r / 3) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.07, 0.08), ribMat);
      rib.position.set(0, Math.cos(ang) * 0.88, Math.sin(ang) * 0.88);
      rib.rotation.x = ang;
      mxDrumSpin.add(rib);
    }
    mxDrumGroup.add(mxDrumSpin);

    const mxHopper = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.75), orangeMat);
    mxHopper.position.set(-2.05, 2.05, 0);
    const mxChute = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.36), rebarMat);
    mxChute.position.set(-2.4, 1.25, 0);
    mxChute.rotation.z = 0.52;
    [
      [-1.5, -0.92],
      [-1.5, 0.92],
      [1.4, -0.92],
      [1.4, 0.92],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 12), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.42, wz);
      mixerGroup.add(wheel);
    });
    mixerGroup.add(mxChassis, mxCab, mxWindshield, mxSideWindows, mxDrumGroup, mxHopper, mxChute);
    mixerGroup.position.set(-9.2, 0, 7.8);
    mixerGroup.rotation.y = -2.45;
    constructionSiteGroup.add(mixerGroup);

    // Dump / Tipper Truck on Front-Right Compound
    const dumpTruckGroup = new THREE.Group();
    const dtChassis = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.42, 1.9), jcbTrackMat);
    dtChassis.position.y = 0.46;
    const dtCab = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 1.65, 1.85),
      new THREE.MeshStandardMaterial({ color: 0xe6e1d8, roughness: 0.48 })
    );
    dtCab.position.set(1.58, 1.38, 0);
    dtCab.castShadow = true;
    const dtCabTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.22, 1.88), orangeMat);
    dtCabTrim.position.set(1.58, 0.92, 0);
    const dtGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 1.55), jcbCabGlass);
    dtGlass.position.set(2.29, 1.62, 0);
    const dtSideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.6, 1.88), jcbCabGlass);
    dtSideGlass.position.set(1.62, 1.62, 0);

    const dtBedPivot = new THREE.Group();
    dtBedPivot.position.set(-2.05, 0.72, 0);
    const dtBed = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.12, 1.92), yellowMat);
    dtBed.position.set(1.38, 0.58, 0);
    dtBed.castShadow = true;
    const dtSandLoad = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 0.42, 1.65),
      new THREE.MeshStandardMaterial({
        color: 0xdcc39b,
        map: sandColorTex,
        bumpMap: sandBumpTex,
        bumpScale: 0.1,
        roughness: 0.95,
      })
    );
    dtSandLoad.position.set(1.38, 1.12, 0);
    dtBedPivot.add(dtBed, dtSandLoad);

    [
      [-1.55, -0.95],
      [-1.55, 0.95],
      [-0.55, -0.95],
      [-0.55, 0.95],
      [1.45, -0.95],
      [1.45, 0.95],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 12), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.42, wz);
      dumpTruckGroup.add(wheel);
    });
    dumpTruckGroup.add(dtChassis, dtCab, dtCabTrim, dtGlass, dtSideGlass, dtBedPivot);
    dumpTruckGroup.position.set(11.8, 0, 7.6);
    dumpTruckGroup.rotation.y = 2.45;
    constructionSiteGroup.add(dumpTruckGroup);

    // Front Wheel Loader on Right Compound
    const loaderGroup = new THREE.Group();
    const ldBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.05, 1.48), jcbYellowMat);
    ldBody.position.set(-0.2, 0.92, 0);
    ldBody.castShadow = true;
    const ldCab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.25), jcbCabGlass);
    ldCab.position.set(0.12, 1.92, 0);
    const ldRoof = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 1.32), jcbYellowMat);
    ldRoof.position.set(0.12, 2.52, 0);
    const ldCounter = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.88, 1.48), jcbTrackMat);
    ldCounter.position.set(-1.35, 0.88, 0);

    const ldArmPivot = new THREE.Group();
    ldArmPivot.position.set(0.65, 1.15, 0);
    [-0.58, 0.58].forEach((az) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.2, 0.14), jcbYellowMat);
      arm.position.set(0.75, -0.15, az);
      arm.rotation.z = -0.35;
      arm.castShadow = true;
      ldArmPivot.add(arm);
    });
    const ldBucket = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.58, 1.65), jcbTrackMat);
    ldBucket.position.set(1.65, -0.58, 0);
    ldBucket.rotation.z = 0.22;
    ldBucket.castShadow = true;
    ldArmPivot.add(ldBucket);

    [
      [-0.85, -0.85],
      [-0.85, 0.85],
      [0.85, -0.85],
      [0.85, 0.85],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.36, 12), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.46, wz);
      loaderGroup.add(wheel);
    });
    loaderGroup.add(ldBody, ldCab, ldRoof, ldCounter, ldArmPivot);
    loaderGroup.position.set(12.0, 0, -0.2);
    loaderGroup.rotation.y = 2.78;
    constructionSiteGroup.add(loaderGroup);

    // Back Compound Yard Machines
    const yardMachinesGroup = new THREE.Group();

    const genGroup = new THREE.Group();
    const genSkid = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 1.35), jcbTrackMat);
    genSkid.position.y = 0.11;
    const genBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.55, 1.35, 1.22),
      new THREE.MeshStandardMaterial({ color: 0x3b484f, roughness: 0.6 })
    );
    genBody.position.y = 0.88;
    genBody.castShadow = true;
    const genTrim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.26), orangeMat);
    genTrim.position.y = 1.54;
    const genExhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 8), darkMetal);
    genExhaust.position.set(-0.95, 1.9, 0);
    genGroup.add(genSkid, genBody, genTrim, genExhaust);
    genGroup.position.set(3.8, 0, -9.6);
    yardMachinesGroup.add(genGroup);

    const tankGroup = new THREE.Group();
    const tankBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 2.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 })
    );
    tankBody.rotation.z = Math.PI / 2;
    tankBody.position.y = 1.22;
    tankBody.castShadow = true;
    [-0.8, 0.8].forEach((lx) => {
      const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 1.25), darkMetal);
      cradle.position.set(lx, 0.45, 0);
      tankGroup.add(cradle);
    });
    tankGroup.position.set(-0.8, 0, -9.6);
    yardMachinesGroup.add(tankGroup);

    const rebarYardGroup = new THREE.Group();
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 1.1), darkMetal);
    bench.position.y = 0.42;
    bench.castShadow = true;
    const benderMotor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.38, 0.75), orangeMat);
    benderMotor.position.set(0.85, 1.02, 0);
    const rebarStack = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 0.65), rebarMat);
    rebarStack.position.set(0, 0.14, 1.15);
    rebarYardGroup.add(bench, benderMotor, rebarStack);
    rebarYardGroup.position.set(-5.6, 0, -9.4);
    yardMachinesGroup.add(rebarYardGroup);

    [
      [7.3, 4.4],
      [10.1, 4.4],
      [9.4, 7.2],
    ].forEach(([cx, cz]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.58, 8), orangeMat);
      cone.position.set(cx, 0.29, cz);
      yardMachinesGroup.add(cone);
    });
    constructionSiteGroup.add(yardMachinesGroup);

    // Lattice Tower Crane
    const craneGroup = new THREE.Group();
    const craneMastGroup = new THREE.Group();
    const mastH = 33.5;
    const cornerOffsets = [
      [-0.45, -0.45],
      [0.45, -0.45],
      [0.45, 0.45],
      [-0.45, 0.45],
    ];
    cornerOffsets.forEach(([cx, cz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, mastH, 0.1), yellowMat);
      leg.position.set(cx, mastH / 2, cz);
      leg.castShadow = true;
      craneMastGroup.add(leg);
    });
    const braceMat = new THREE.LineBasicMaterial({ color: 0xd4932a });
    const bayGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, 1.6, 0.9));
    for (let y = 0; y < mastH - 1.2; y += 1.6) {
      const bay = new THREE.LineSegments(bayGeo, braceMat);
      bay.position.y = y + 0.8;
      craneMastGroup.add(bay);
    }
    craneGroup.add(craneMastGroup);

    const craneArmGroup = new THREE.Group();
    craneArmGroup.position.y = mastH;
    const jib = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.75, 0.85), yellowMat);
    jib.position.set(-6.5, 0, 0);
    jib.castShadow = true;
    const counterJib = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.3, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x454440 })
    );
    counterJib.position.set(3.2, -0.1, 0);
    const trolley = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.85), orangeMat);
    trolley.position.set(-10.5, -0.5, 0);
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 12.0, 6),
      new THREE.MeshStandardMaterial({ color: 0x1a1a18 })
    );
    cable.position.set(-10.5, -6.5, 0);
    const craneBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.42, 1.2, 12), orangeMat);
    craneBucket.position.set(-10.5, -12.6, 0);
    const craneBeam = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.3, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x4c525a, metalness: 0.7, roughness: 0.35 })
    );
    craneBeam.position.set(-10.5, -12.4, 0);
    craneArmGroup.add(jib, counterJib, trolley, cable, craneBucket, craneBeam);
    craneGroup.add(craneArmGroup);
    craneGroup.position.set(10.8, 0, -4.5);
    constructionSiteGroup.add(craneGroup);

    // Working Twin-Mast Construction Lift
    const hoistGroup = new THREE.Group();
    const hoistPad = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.16, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x9b958a, roughness: 0.9 })
    );
    hoistPad.position.y = 0.08;
    hoistPad.receiveShadow = true;
    hoistGroup.add(hoistPad);

    const hoistHeight = 27.0;
    const hoistShaftX = -0.35;
    [-0.52, 0.52].forEach((mz) => {
      const mastCol = new THREE.Mesh(new THREE.BoxGeometry(0.18, hoistHeight, 0.18), yellowMat);
      mastCol.position.set(hoistShaftX, hoistHeight / 2, mz);
      mastCol.castShadow = true;
      hoistGroup.add(mastCol);
    });
    const hoistBayGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.24, 1.5, 1.04));
    for (let hy = 0; hy < hoistHeight - 1.0; hy += 1.5) {
      const bay = new THREE.LineSegments(hoistBayGeo, braceMat);
      bay.position.set(hoistShaftX, hy + 0.75, 0);
      hoistGroup.add(bay);
    }

    const hoistLandingGroup = [];
    for (let lf = 1; lf <= 7; lf += 1) {
      const ly = 0.32 + lf * 3.2;
      const strut = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.85), jcbSteelMat);
      strut.position.set(-1.0, ly, 0);
      hoistGroup.add(strut);
      hoistLandingGroup.push({ mesh: strut, floorIdx: lf - 1 });
    }

    [
      [1.15, -1.05],
      [1.15, 1.05],
      [-0.45, -1.05],
      [-0.45, 1.05],
    ].forEach(([fx, fz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.65, 0.08), orangeMat);
      post.position.set(fx, 0.9, fz);
      hoistGroup.add(post);
    });
    const fenceRailF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.15), orangeMat);
    fenceRailF.position.set(1.15, 1.55, 0);
    const fenceRailN = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.06), orangeMat);
    fenceRailN.position.set(0.35, 1.55, -1.05);
    const fenceRailS = fenceRailN.clone();
    fenceRailS.position.z = 1.05;
    hoistGroup.add(fenceRailF, fenceRailN, fenceRailS);

    const hoistTopUnit = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.65, 1.35), darkMetal);
    hoistTopUnit.position.set(0.25, hoistHeight + 0.2, 0);
    const hoistPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 12), orangeMat);
    hoistPulley.rotation.x = Math.PI / 2;
    hoistPulley.position.set(0.55, hoistHeight + 0.55, 0);
    hoistGroup.add(hoistTopUnit, hoistPulley);

    const hoistCable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.0, 6),
      darkMetal
    );
    hoistCable.position.set(0.55, hoistHeight / 2, 0);
    hoistGroup.add(hoistCable);

    const hoistCageGroup = new THREE.Group();
    hoistCageGroup.position.set(0.55, 1.2, 0);

    const cageFloor = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 1.45), orangeMat);
    cageFloor.position.y = 0.07;
    cageFloor.castShadow = true;
    const cageRoof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.12, 1.48), orangeMat);
    cageRoof.position.y = 2.08;
    const cageScreen = new THREE.Mesh(
      new THREE.BoxGeometry(1.46, 1.88, 1.36),
      new THREE.MeshStandardMaterial({
        color: 0x3b4248,
        transparent: true,
        opacity: 0.34,
        roughness: 0.6,
      })
    );
    cageScreen.position.y = 1.08;

    [
      [-0.72, -0.68],
      [0.72, -0.68],
      [0.72, 0.68],
      [-0.72, 0.68],
    ].forEach(([cx, cz]) => {
      const cPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.02, 0.08), yellowMat);
      cPost.position.set(cx, 1.08, cz);
      hoistCageGroup.add(cPost);
    });

    const liftCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.58, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x9b7952, roughness: 0.85 })
    );
    liftCrate.position.set(-0.32, 0.43, -0.25);
    const liftOperator = createWorker(0.32, 0.14, 0.25, 0xe8590c, 0xfacc15);
    const liftBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 1.5,
    });
    const liftBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 10), liftBeaconMat);
    liftBeacon.position.set(0, 2.24, 0);

    hoistCageGroup.add(cageFloor, cageRoof, cageScreen, liftCrate, liftOperator, liftBeacon);
    hoistGroup.add(hoistCageGroup);
    hoistGroup.position.set(8.6, 0, 2.2);
    constructionSiteGroup.add(hoistGroup);

    // Crew Workers
    const workersGroup = new THREE.Group();
    const w1 = createWorker(-3.2, 0.55, 2.2, 0xe8590c, 0xfacc15);
    const w2 = createWorker(2.8, 0.55, -2.0, 0xf97316, 0xfaf8f4);
    const w3 = createWorker(0.5, 0.55, 2.8, 0xe8590c, 0xfacc15);
    const w4 = createWorker(9.9, 0.0, 3.6, 0xf97316, 0xfacc15);
    const w5 = createWorker(-5.2, 0.0, -8.3, 0xe8590c, 0xfaf8f4);
    workersGroup.add(w1, w2, w3, w4, w5);
    constructionSiteGroup.add(workersGroup);

    // 5. 8-Story Building Floors, Scaffolding, MEP, Finishes & Interior Glow
    const floors = [];
    const plasterTex = createPlasterTexture();
    const rccMat = new THREE.MeshStandardMaterial({
      color: 0xcac4b9,
      roughness: 0.85,
      emissive: new THREE.Color('#B08D57'),
      emissiveIntensity: 0,
    });
    const brickMat = new THREE.MeshStandardMaterial({
      color: 0xbe6247,
      roughness: 0.88,
      transparent: true,
      opacity: 1,
    });
    const greyPlasterMat = new THREE.MeshStandardMaterial({
      color: 0x9b948a,
      roughness: 0.82,
      transparent: true,
      opacity: 1,
    });
    const creamPlasterMat = new THREE.MeshStandardMaterial({
      color: 0xe4ddd0,
      map: plasterTex,
      roughness: 0.72,
      transparent: true,
      opacity: 1,
    });
    const louverMat = new THREE.MeshStandardMaterial({
      color: 0xa36e49,
      roughness: 0.58,
      transparent: true,
      opacity: 1,
    });
    const mullionMat = new THREE.MeshStandardMaterial({
      color: 0x2c2925,
      metalness: 0.4,
      roughness: 0.45,
      transparent: true,
      opacity: 1,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbcd4dc,
      transparent: true,
      opacity: 0.46,
      roughness: 0.1,
      metalness: 0.85,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xb08d57,
      metalness: 0.6,
      roughness: 0.35,
    });
    const interiorWarmMat = new THREE.MeshStandardMaterial({
      color: 0x3a342c,
      emissive: new THREE.Color('#F7C873'),
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0.9,
    });
    const interiorDarkMat = new THREE.MeshStandardMaterial({
      color: 0x252624,
      transparent: true,
      opacity: 0.85,
    });
    const scaffoldNetMat = new THREE.MeshStandardMaterial({
      color: 0x2c593b,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      roughness: 0.9,
    });
    const scaffoldPoleMat = new THREE.MeshStandardMaterial({ color: 0x8e959c, metalness: 0.5 });

    const applianceWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf0eee9,
      roughness: 0.38,
      metalness: 0.1,
    });
    const applianceSteelMat = new THREE.MeshStandardMaterial({
      color: 0x8f969e,
      roughness: 0.28,
      metalness: 0.72,
    });
    const counterTopMat = new THREE.MeshStandardMaterial({
      color: 0x262523,
      roughness: 0.32,
      metalness: 0.2,
    });
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x6a5b4e, roughness: 0.85 });
    const bedSheetMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.82 });
    const acVentMat = new THREE.MeshStandardMaterial({ color: 0x232528, roughness: 0.6 });
    const ceilingLightMat = new THREE.MeshStandardMaterial({
      color: 0xfff5d6,
      emissive: new THREE.Color('#ffcf78'),
      emissiveIntensity: 1.4,
    });
    const tvScreenMat = new THREE.MeshStandardMaterial({
      color: 0x1a2634,
      emissive: new THREE.Color('#6db4e8'),
      emissiveIntensity: 0.75,
    });

    const colGeo = new THREE.BoxGeometry(0.48, floorH, 0.48);
    const stairStepGeo = new THREE.BoxGeometry(1.4, 0.24, 0.52);
    const acBodyGeo = new THREE.BoxGeometry(1.05, 0.3, 0.24);
    const acVentGeo = new THREE.BoxGeometry(0.92, 0.06, 0.05);
    const acOutdoorGeo = new THREE.BoxGeometry(0.84, 0.62, 0.34);
    const acFanGrilleGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12);
    const fridgeGeo = new THREE.BoxGeometry(0.76, 1.78, 0.72);
    const fridgeSeamGeo = new THREE.BoxGeometry(0.78, 0.03, 0.04);
    const kitchenBaseGeo = new THREE.BoxGeometry(2.2, 0.86, 0.68);
    const kitchenTopGeo = new THREE.BoxGeometry(2.26, 0.06, 0.74);
    const chimneyGeo = new THREE.BoxGeometry(0.85, 0.48, 0.48);
    const washerGeo = new THREE.BoxGeometry(0.62, 0.85, 0.6);
    const washerDoorGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.04, 12);
    const sofaBaseGeo = new THREE.BoxGeometry(0.92, 0.42, 2.2);
    const sofaBackGeo = new THREE.BoxGeometry(0.22, 0.78, 2.2);
    const coffeeTableGeo = new THREE.BoxGeometry(0.62, 0.36, 1.15);
    const bedGeo = new THREE.BoxGeometry(1.9, 0.46, 2.1);
    const bedHeadGeo = new THREE.BoxGeometry(0.14, 0.96, 2.1);
    const wardrobeGeo = new THREE.BoxGeometry(0.6, 2.1, 1.65);

    for (let f = 0; f < numFloors; f += 1) {
      const floorGroup = new THREE.Group();
      floorGroup.position.y = 0.32 + f * floorH;
      const isStepped = f >= 6;
      const fW = isStepped ? 12.4 : 14.0;
      const hasCantilever = f % 2 === 1;
      const slabD = hasCantilever ? 11.65 : 10.65;

      const colGroup = new THREE.Group();
      const rebarColGroup = new THREE.Group();
      gridX.forEach((x) => {
        if (isStepped && Math.abs(x) > 5.5) return;
        gridZ.forEach((z) => {
          const col = new THREE.Mesh(colGeo, rccMat);
          col.position.set(x, floorH / 2, z);
          col.castShadow = true;
          col.receiveShadow = true;
          colGroup.add(col);

          const cage = createRebarCage(0.32, floorH + 0.65, 0.32, rebarMat, stirrupMat, 4);
          cage.position.set(x, 0, z);
          rebarColGroup.add(cage);
        });
      });
      floorGroup.add(colGroup, rebarColGroup);

      const stairGroup = new THREE.Group();
      for (let s = 0; s < 6; s += 1) {
        const step = new THREE.Mesh(stairStepGeo, rccMat);
        step.position.set(-0.6, 0.28 + s * 0.48, -1.6 + s * 0.48);
        stairGroup.add(step);
      }
      floorGroup.add(stairGroup);

      const slab = new THREE.Mesh(new THREE.BoxGeometry(fW + 0.65, 0.26, slabD), rccMat);
      slab.position.set(0, floorH, hasCantilever ? 0.35 : 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(fW + 0.68, 0.07, 0.08), brassMat);
      brassTrim.position.set(0, floorH - 0.08, (hasCantilever ? 0.35 : 0) + slabD / 2 + 0.02);
      floorGroup.add(slab, brassTrim);

      const brickGroup = new THREE.Group();
      const backBrickWall = new THREE.Mesh(new THREE.BoxGeometry(fW - 0.2, floorH - 0.26, 0.24), brickMat);
      backBrickWall.position.set(0, floorH / 2, -4.55);
      const coreBrick = new THREE.Mesh(new THREE.BoxGeometry(0.24, floorH - 0.26, 4.8), brickMat);
      coreBrick.position.set(-2.1, floorH / 2, -0.5);
      brickGroup.add(backBrickWall, coreBrick);
      if (f > 0) {
        const parapetBrick = new THREE.Mesh(new THREE.BoxGeometry(fW + 0.35, 0.85, 0.2), brickMat);
        parapetBrick.position.set(0, 0.42, hasCantilever ? 5.95 : 5.05);
        brickGroup.add(parapetBrick);
      }
      floorGroup.add(brickGroup);

      const scaffoldGroup = new THREE.Group();
      const netF = new THREE.Mesh(new THREE.PlaneGeometry(fW + 1.5, floorH), scaffoldNetMat);
      netF.position.set(0, floorH / 2, 6.2);
      const netR = new THREE.Mesh(new THREE.PlaneGeometry(11.6, floorH), scaffoldNetMat);
      netR.rotation.y = Math.PI / 2;
      netR.position.set(fW / 2 + 0.75, floorH / 2, 0.4);
      scaffoldGroup.add(netF, netR);
      for (let px = -fW / 2 - 0.7; px <= fW / 2 + 0.7; px += 2.6) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, floorH + 0.2, 6), scaffoldPoleMat);
        pole.position.set(px, floorH / 2, 6.24);
        scaffoldGroup.add(pole);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(fW + 1.5, 0.07, 0.07), orangeMat);
      rail.position.set(0, floorH * 0.52, 6.26);
      scaffoldGroup.add(rail);
      floorGroup.add(scaffoldGroup);

      const greyFinishGroup = new THREE.Group();
      const sideGreyL = new THREE.Mesh(new THREE.BoxGeometry(0.3, floorH - 0.14, 9.6), greyPlasterMat);
      sideGreyL.position.set(-fW / 2, floorH / 2, 0);
      greyFinishGroup.add(sideGreyL);
      floorGroup.add(greyFinishGroup);

      const finishGroup = new THREE.Group();
      const sideCreamL = new THREE.Mesh(new THREE.BoxGeometry(0.32, floorH - 0.12, 9.65), creamPlasterMat);
      sideCreamL.position.set(-fW / 2, floorH / 2, 0);
      const sideCreamR = new THREE.Mesh(new THREE.BoxGeometry(0.32, floorH - 0.12, 9.65), creamPlasterMat);
      sideCreamR.position.set(fW / 2, floorH / 2, 0);

      const backCreamWall = new THREE.Mesh(new THREE.BoxGeometry(fW + 0.32, floorH - 0.12, 0.32), creamPlasterMat);
      backCreamWall.position.set(0, floorH / 2, -4.67);
      backCreamWall.castShadow = true;
      backCreamWall.receiveShadow = true;
      finishGroup.add(sideCreamL, sideCreamR, backCreamWall);

      [-fW * 0.25, fW * 0.25].forEach((wx) => {
        const backWinFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.45, 0.12), mullionMat);
        backWinFrame.position.set(wx, floorH * 0.54, -4.83);
        const backWinGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 0.06), glassMat);
        backWinGlass.position.set(wx, floorH * 0.54, -4.85);
        finishGroup.add(backWinFrame, backWinGlass);
      });

      if (f === 0) {
        const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.34, floorH - 0.14, 0.26), creamPlasterMat);
        frontWallL.position.set(-fW * 0.33, floorH / 2, 4.35);
        const frontWallR = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.34, floorH - 0.14, 0.26), creamPlasterMat);
        frontWallR.position.set(fW * 0.33, floorH / 2, 4.35);

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.75, 0.16), mullionMat);
        doorFrame.position.set(0, 1.38, 4.36);
        const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.55, 0.08), glassMat);
        doorGlass.position.set(0, 1.34, 4.38);
        const doorCenterMullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.14), mullionMat);
        doorCenterMullion.position.set(0, 1.34, 4.4);
        [-0.22, 0.22].forEach((hx) => {
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 8), brassMat);
          handle.position.set(hx, 1.15, 4.48);
          finishGroup.add(handle);
        });

        [-fW * 0.33, fW * 0.33].forEach((wx) => {
          const lobbyWin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.95, 0.08), glassMat);
          lobbyWin.position.set(wx, 1.5, 4.5);
          finishGroup.add(lobbyWin);
        });

        const receptionDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 0.72), louverMat);
        receptionDesk.position.set(1.6, 0.53, 1.4);
        const receptionTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.08, 0.8), brassMat);
        receptionTop.position.set(1.6, 1.08, 1.4);

        finishGroup.add(
          frontWallL,
          frontWallR,
          doorFrame,
          doorGlass,
          doorCenterMullion,
          receptionDesk,
          receptionTop
        );
      } else {
        const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.66, floorH - 0.34, 0.08), glassMat);
        glassPanel.position.set(fW * 0.14, floorH / 2, 4.35);
        const leftGlassPanel = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.32, floorH - 0.34, 0.08), glassMat);
        leftGlassPanel.position.set(-fW * 0.34, floorH / 2, 4.35);
        finishGroup.add(glassPanel, leftGlassPanel);

        [-fW * 0.18, fW * 0.05, fW * 0.28, fW * 0.46].forEach((mx) => {
          const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, floorH - 0.25, 0.14), mullionMat);
          mullion.position.set(mx, floorH / 2, 4.36);
          finishGroup.add(mullion);
        });
        const horizMullion = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.66, 0.07, 0.14), mullionMat);
        horizMullion.position.set(fW * 0.14, floorH * 0.56, 4.36);
        finishGroup.add(horizMullion);

        for (let lx = -fW / 2 + 0.55; lx <= -fW * 0.15; lx += 0.95) {
          const louver = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.86, 0.38), louverMat);
          louver.position.set(lx, floorH / 2, 4.75);
          finishGroup.add(louver);
        }

        const balZ = hasCantilever ? 5.98 : 5.08;
        const balGlass = new THREE.Mesh(new THREE.BoxGeometry(fW + 0.4, 0.92, 0.06), glassMat);
        balGlass.position.set(0, 0.52, balZ);
        const balRail = new THREE.Mesh(new THREE.BoxGeometry(fW + 0.44, 0.06, 0.1), brassMat);
        balRail.position.set(0, 0.98, balZ);
        finishGroup.add(balGlass, balRail);
      }

      const warmRoom = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.42, floorH - 0.4, 3.8), interiorWarmMat);
      warmRoom.position.set(fW * 0.2, floorH / 2 - 0.05, 1.5);
      const darkRoom = new THREE.Mesh(new THREE.BoxGeometry(fW * 0.34, floorH - 0.4, 3.8), interiorDarkMat);
      darkRoom.position.set(-fW * 0.22, floorH / 2 - 0.05, 1.5);

      const fanGroup = new THREE.Group();
      fanGroup.position.set(1.8, floorH - 0.32, 0.4);
      const fanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 6), mullionMat);
      fanRod.position.y = -0.15;
      const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 10), brassMat);
      fanHub.position.y = -0.36;
      const fanBlades = new THREE.Group();
      fanBlades.position.y = -0.36;
      [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.18), creamPlasterMat);
        blade.position.set(Math.cos(ang) * 0.55, 0, Math.sin(ang) * 0.55);
        blade.rotation.y = -ang;
        fanBlades.add(blade);
      });
      fanGroup.add(fanRod, fanHub, fanBlades);

      const ceilingLight = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12),
        ceilingLightMat
      );
      ceilingLight.position.set(-1.1, floorH - 0.16, 0.2);

      const tvGroup = new THREE.Group();
      const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 1.75), mullionMat);
      tvFrame.position.set(-1.92, 1.65, -0.4);
      const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.92, 1.6), tvScreenMat);
      tvScreen.position.set(-1.87, 1.65, -0.4);
      const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 2.0), louverMat);
      tvConsole.position.set(-1.75, 0.25, -0.4);
      tvGroup.add(tvFrame, tvScreen, tvConsole);

      finishGroup.add(warmRoom, darkRoom, fanGroup, ceilingLight, tvGroup);

      if (f >= 1) {
        const acLiving = new THREE.Mesh(acBodyGeo, applianceWhiteMat);
        acLiving.position.set(-1.86, 2.58, 1.5);
        acLiving.rotation.y = Math.PI / 2;
        const acLivingVent = new THREE.Mesh(acVentGeo, acVentMat);
        acLivingVent.position.set(-1.74, 2.48, 1.5);
        acLivingVent.rotation.y = Math.PI / 2;

        const acBed = new THREE.Mesh(acBodyGeo, applianceWhiteMat);
        acBed.position.set(-4.2, 2.58, -4.36);
        const acBedVent = new THREE.Mesh(acVentGeo, acVentMat);
        acBedVent.position.set(-4.2, 2.48, -4.24);

        const acOutdoor = new THREE.Mesh(acOutdoorGeo, applianceWhiteMat);
        acOutdoor.position.set(fW / 2 - 0.9, 0.45, 4.92);
        const acFan = new THREE.Mesh(acFanGrilleGeo, acVentMat);
        acFan.rotation.x = Math.PI / 2;
        acFan.position.set(fW / 2 - 0.9, 0.45, 5.1);

        const fridge = new THREE.Mesh(fridgeGeo, applianceSteelMat);
        fridge.position.set(fW * 0.34, 0.92, -3.72);
        const fridgeSeam = new THREE.Mesh(fridgeSeamGeo, acVentMat);
        fridgeSeam.position.set(fW * 0.34, 1.28, -3.35);

        const kitchenBase = new THREE.Mesh(kitchenBaseGeo, louverMat);
        kitchenBase.position.set(fW * 0.14, 0.45, -4.1);
        const kitchenTop = new THREE.Mesh(kitchenTopGeo, counterTopMat);
        kitchenTop.position.set(fW * 0.14, 0.91, -4.1);
        const chimney = new THREE.Mesh(chimneyGeo, applianceSteelMat);
        chimney.position.set(fW * 0.14, 2.15, -4.15);

        const washer = new THREE.Mesh(washerGeo, applianceWhiteMat);
        washer.position.set(-fW * 0.36, 0.45, -4.05);
        const washerDoor = new THREE.Mesh(washerDoorGeo, acVentMat);
        washerDoor.rotation.x = Math.PI / 2;
        washerDoor.position.set(-fW * 0.36, 0.46, -3.74);

        const sofaBase = new THREE.Mesh(sofaBaseGeo, sofaMat);
        sofaBase.position.set(0.45, 0.24, -0.4);
        const sofaBack = new THREE.Mesh(sofaBackGeo, sofaMat);
        sofaBack.position.set(0.85, 0.52, -0.4);
        const coffeeTable = new THREE.Mesh(coffeeTableGeo, louverMat);
        coffeeTable.position.set(-0.55, 0.2, -0.4);

        const bed = new THREE.Mesh(bedGeo, bedSheetMat);
        bed.position.set(-4.15, 0.26, 1.35);
        const bedHead = new THREE.Mesh(bedHeadGeo, louverMat);
        bedHead.position.set(-5.05, 0.52, 1.35);
        const wardrobe = new THREE.Mesh(wardrobeGeo, louverMat);
        wardrobe.position.set(-fW / 2 + 0.65, 1.08, -1.35);

        finishGroup.add(
          acLiving,
          acLivingVent,
          acBed,
          acBedVent,
          acOutdoor,
          acFan,
          fridge,
          fridgeSeam,
          kitchenBase,
          kitchenTop,
          chimney,
          washer,
          washerDoor,
          sofaBase,
          sofaBack,
          coffeeTable,
          bed,
          bedHead,
          wardrobe
        );
      }

      floorGroup.add(finishGroup);
      scene.add(floorGroup);
      floors.push({
        floorGroup,
        colGroup,
        rebarColGroup,
        stairGroup,
        slab,
        brickGroup,
        scaffoldGroup,
        greyFinishGroup,
        finishGroup,
        fanBlades,
      });
    }

    // Vertical Blue MEP Plumbing Risers
    const mepGroup = new THREE.Group();
    const pipeMat = new THREE.MeshStandardMaterial({
      color: 0x2b8be6,
      roughness: 0.35,
      emissive: new THREE.Color('#1e6cb8'),
      emissiveIntensity: 0,
    });
    [
      [-2.1, -0.5],
      [2.1, -1.2],
      [4.4, 1.5],
    ].forEach(([px, pz]) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, totalH, 10), pipeMat);
      pipe.position.set(px, totalH / 2 + 0.32, pz);
      mepGroup.add(pipe);
    });
    scene.add(mepGroup);

    // 6. Entrance Canopy, Pillars, Steps & Roof Terrace
    const paverMat = new THREE.MeshStandardMaterial({ color: 0xaba295, roughness: 0.88 });
    const entranceGroup = new THREE.Group();
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.2, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x3c3a36, roughness: 0.5 })
    );
    canopy.position.set(0, 3.35, 5.75);
    const canopyFascia = new THREE.Mesh(new THREE.BoxGeometry(5.64, 0.08, 0.08), brassMat);
    canopyFascia.position.set(0, 3.35, 7.0);
    [-2.4, 2.4].forEach((px) => {
      const entPillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.1, 0.42), creamPlasterMat);
      entPillar.position.set(px, 1.82, 6.45);
      entPillar.castShadow = true;
      const entBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.52), brassMat);
      entBase.position.set(px, 0.34, 6.45);
      entranceGroup.add(entPillar, entBase);
    });
    for (let st = 0; st < 3; st += 1) {
      const entStep = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.11, 0.55 + st * 0.45), paverMat);
      entStep.position.set(0, 0.26 - st * 0.08, 5.15 + st * 0.45);
      entStep.receiveShadow = true;
      entranceGroup.add(entStep);
    }
    entranceGroup.add(canopy, canopyFascia);
    scene.add(entranceGroup);

    const roofY = totalH + 0.32;
    const roofGroup = new THREE.Group();
    roofGroup.position.y = roofY;
    const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 3.2), creamPlasterMat);
    bulkhead.position.set(-1.2, 1.5, -1.0);
    const waterTank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 2.6), creamPlasterMat);
    waterTank.position.set(-1.2, 3.65, -1.0);
    const solarPanel = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.12, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x20385e, metalness: 0.65, roughness: 0.25 })
    );
    solarPanel.position.set(3.2, 0.65, -1.5);
    solarPanel.rotation.x = 0.28;
    for (let pb = 0; pb < 4; pb += 1) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 4.4), louverMat);
      beam.position.set(-4.6 + pb * 0.75, 2.4, 2.2);
      roofGroup.add(beam);
    }
    const roofGlass = new THREE.Mesh(new THREE.BoxGeometry(12.4, 1.0, 0.06), glassMat);
    roofGlass.position.set(0, 0.5, 5.0);
    const roofRail = new THREE.Mesh(new THREE.BoxGeometry(12.45, 0.07, 0.1), brassMat);
    roofRail.position.set(0, 1.02, 5.0);
    roofGroup.add(bulkhead, waterTank, solarPanel, roofGlass, roofRail);
    scene.add(roofGroup);

    // 7. After Completion: Finished Compound Paving, Lawns, Driveway, Open Gate & Trees
    const handoverGroup = new THREE.Group();

    // Replaces interior sand with clean architectural courtyard stone paving inside compound walls
    const courtyardPaving = new THREE.Mesh(
      new THREE.BoxGeometry(31.6, 0.07, 26.6),
      new THREE.MeshStandardMaterial({ color: 0xb9b0a2, roughness: 0.88 })
    );
    courtyardPaving.position.set(0, 0.035, 0);
    courtyardPaving.receiveShadow = true;
    handoverGroup.add(courtyardPaving);

    const driveway = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.1, 9.6), paverMat);
    driveway.position.set(0, 0.06, 9.6);
    driveway.receiveShadow = true;
    handoverGroup.add(driveway);

    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x4b6b3c, roughness: 0.92 });
    const lawnL = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.09, 8.0), lawnMat);
    lawnL.position.set(-10.1, 0.055, 8.8);
    lawnL.receiveShadow = true;
    const lawnR = lawnL.clone();
    lawnR.position.x = 10.1;
    const lawnSideL = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.09, 17.2), lawnMat);
    lawnSideL.position.set(-12.1, 0.055, -4.2);
    lawnSideL.receiveShadow = true;
    const lawnSideR = lawnSideL.clone();
    lawnSideR.position.x = 12.1;
    handoverGroup.add(lawnL, lawnR, lawnSideL, lawnSideR);

    const compWallMat = new THREE.MeshStandardMaterial({ color: 0xccc5b9, roughness: 0.85 });
    const cWallBack = new THREE.Mesh(new THREE.BoxGeometry(32, 2.0, 0.35), compWallMat);
    cWallBack.position.set(0, 1.0, -13.5);
    const cWallL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.0, 27), compWallMat);
    cWallL.position.set(-16, 1.0, 0);
    const cWallR = cWallL.clone();
    cWallR.position.x = 16;
    const cWallFrontL = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.0, 0.35), compWallMat);
    cWallFrontL.position.set(-10.2, 1.0, 13.5);
    const cWallFrontR = cWallFrontL.clone();
    cWallFrontR.position.x = 10.2;
    handoverGroup.add(cWallBack, cWallL, cWallR, cWallFrontL, cWallFrontR);

    [-4.4, 4.4].forEach((gx) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.6, 0.75), compWallMat);
      pillar.position.set(gx, 1.3, 13.5);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.85), brassMat);
      cap.position.set(gx, 2.65, 13.5);
      handoverGroup.add(pillar, cap);
    });
    const gateWoodMat = new THREE.MeshStandardMaterial({ color: 0x7a4e32, roughness: 0.7 });
    const gateL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.12), gateWoodMat);
    gateL.position.set(-4.2, 0.95, 11.6);
    gateL.rotation.y = Math.PI / 2 - 0.08;
    const gateR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.12), gateWoodMat);
    gateR.position.set(4.2, 0.95, 11.6);
    gateR.rotation.y = -Math.PI / 2 + 0.08;
    handoverGroup.add(gateL, gateR);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c8,
      emissive: new THREE.Color('#ffbd69'),
      emissiveIntensity: 1.6,
    });
    // Flank driveway instead of blocking center entrance view
    [-13.5, -6.2, 6.2, 13.5].forEach((sx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8), darkMetal);
      post.position.set(sx, 2.6, 14.4);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.3), darkMetal);
      head.position.set(sx, 5.2, 14.7);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), bulbMat);
      lamp.position.set(sx, 5.1, 14.85);
      handoverGroup.add(post, head, lamp);
    });
    [
      [-3.8, 7.2],
      [3.8, 7.2],
      [-3.8, 11.4],
      [3.8, 11.4],
    ].forEach(([bx, bz]) => {
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.75, 8), darkMetal);
      bol.position.set(bx, 0.37, bz);
      const bolBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), bulbMat);
      bolBulb.position.set(bx, 0.78, bz);
      handoverGroup.add(bol, bolBulb);
    });

    const swayingTrees = [];
    const treeTrunk = new THREE.MeshStandardMaterial({ color: 0x593d2b, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3b6637, roughness: 0.85 });
    [
      [-11.8, 9.2, 1.1],
      [11.8, 9.2, 1.15],
      [-12.8, -5.0, 1.25],
      [12.8, -6.5, 1.2],
      [-13.2, 3.5, 0.95],
      [13.2, 4.0, 1.0],
    ].forEach(([tx, tz, sc]) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.24 * sc, 2.2 * sc, 8), treeTrunk);
      trunk.position.y = 1.1 * sc;
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25 * sc, 1), foliageMat);
      crown.position.y = 2.8 * sc;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(tx, 0, tz);
      handoverGroup.add(tree);
      swayingTrees.push(tree);
    });

    [
      [-9.8, 12.2, 0.14],
      [9.8, 12.2, -0.14],
      [-13.5, -10.5, 0.12],
      [13.8, -10.8, -0.12],
    ].forEach(([px, pz, tilt]) => {
      const palm = new THREE.Group();
      const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 6.8, 8), treeTrunk);
      pTrunk.position.y = 3.4;
      pTrunk.rotation.z = tilt;
      palm.add(pTrunk);
      for (let f = 0; f < 6; f += 1) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.55), foliageMat);
        const ang = (f / 6) * Math.PI * 2;
        frond.position.set(
          -tilt * 3.5 + Math.cos(ang) * 1.1,
          6.6,
          Math.sin(ang) * 1.1
        );
        frond.rotation.y = -ang;
        frond.rotation.z = -0.25;
        palm.add(frond);
      }
      palm.position.set(px, 0, pz);
      handoverGroup.add(palm);
      swayingTrees.push(palm);
    });

    scene.add(handoverGroup);

    const domEl = renderer.domElement;
    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      orbitOffsetRef.current.dragging = true;
      orbitOffsetRef.current.pointerId = e.pointerId;
      orbitOffsetRef.current.lastX = e.clientX;
      orbitOffsetRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (e.pointerType !== 'touch') {
        mouseParallaxRef.current.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        mouseParallaxRef.current.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      }

      if (!orbitOffsetRef.current.dragging) return;
      if (orbitOffsetRef.current.pointerId !== null && e.pointerId !== orbitOffsetRef.current.pointerId) return;

      const dx = e.clientX - orbitOffsetRef.current.lastX;
      const dy = e.clientY - orbitOffsetRef.current.lastY;
      orbitOffsetRef.current.lastX = e.clientX;
      orbitOffsetRef.current.lastY = e.clientY;
      orbitOffsetRef.current.yaw -= dx * 0.0065;
      orbitOffsetRef.current.pitch = THREE.MathUtils.clamp(
        orbitOffsetRef.current.pitch + dy * 0.0045,
        -0.65,
        0.48
      );
      if (!orbitOffsetRef.current.orbited) {
        orbitOffsetRef.current.orbited = true;
        if (onOrbitChange) onOrbitChange(true);
      }
    };

    const stopDragging = () => {
      orbitOffsetRef.current.dragging = false;
      orbitOffsetRef.current.pointerId = null;
    };

    const onDblClick = () => {
      orbitOffsetRef.current.yaw = 0;
      orbitOffsetRef.current.pitch = 0;
      orbitOffsetRef.current.orbited = false;
      if (onOrbitChange) onOrbitChange(false);
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);
    window.addEventListener('blur', stopDragging);
    domEl.addEventListener('dblclick', onDblClick);

    let animId = 0;
    let isSceneVisible = true;
    let isDesktop = window.innerWidth >= 900;
    const clock = new THREE.Clock();

    const targetLook = new THREE.Vector3();
    const relVec = new THREE.Vector3();
    const finalPos = new THREE.Vector3();
    const fwdFlat = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const spherical = new THREE.Spherical();

    const initialRig = sampleOrbitRig(dampedProgressRef.current);
    const camPosVec = initialRig.pos.clone();
    const camLookVec = initialRig.look.clone();
    if (isDesktop) {
      fwdFlat.set(camLookVec.x - camPosVec.x, 0, camLookVec.z - camPosVec.z).normalize();
      camRight.crossVectors(fwdFlat, worldUp).normalize();
      camLookVec.addScaledVector(camRight, 3.2);
      camPosVec.addScaledVector(camRight, 1.3);
    }

    const animate = () => {
      if (!isSceneVisible) {
        animId = 0;
        return;
      }
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const targetP = progressRef.current;
      const xray = xrayRef.current;

      dampedProgressRef.current = damp(dampedProgressRef.current, targetP, 6.5, dt);
      const p = dampedProgressRef.current;

      const sky = sampleSky(p);
      skyMat.uniforms.uHorizonColor.value.copy(sky.horizon);
      skyMat.uniforms.uTopColor.value.copy(sky.zenith);
      skyMat.uniforms.uSunColor.value.copy(sky.sun);
      fog.color.copy(sky.horizon);
      scene.background.copy(sky.horizon);
      hemiLight.color.copy(sky.hemiSky);
      hemiLight.intensity = sky.hemiInt;
      sunLight.color.copy(sky.sun);
      sunLight.intensity = sky.sunInt;

      const az = THREE.MathUtils.lerp(0.32, 2.32, p);
      const el = THREE.MathUtils.lerp(52, 13.5, p);
      const sunDist = 64;
      sunLight.position.set(Math.cos(az) * sunDist, el, Math.sin(az) * sunDist);
      skyMat.uniforms.uSunDir.value.copy(sunLight.position).normalize();

      // Construction sand pad & plot sign visible before completion
      clearedPad.visible = p < 0.88;
      plotSign.visible = p < 0.82;

      // Stage 1: Survey & Ghost
      stage1Group.visible = p < 0.88;
      ghostGroup.visible = p < 0.78 && !xray;
      ghostMat.opacity = p < 0.22 ? 0.3 : 0.1;

      // Stage 2: Foundation progressive concrete pour over rebar mat
      stage2Group.visible = p >= 0.08;
      pccBed.visible = p >= 0.12;
      rebarGridGroup.visible = p >= 0.14 && p < 0.44;
      shutterGroup.visible = p >= 0.14 && p < 0.42;
      const pourProg = smoothstep(0.18, 0.34, p);
      foundSlab.visible = pourProg > 0.01;
      foundSlab.scale.x = Math.max(0.02, pourProg);
      foundSlab.position.x = -7.2 * (1 - pourProg);
      plinthBeamsGroup.visible = p >= 0.28;
      basementGroup.visible = p >= 0.16;
      starterCagesGroup.visible = (p >= 0.22 && p < 0.48) || xray;
      moundGroup.visible = p >= 0.16 && p < 0.48;

      // Construction Compound Equipment Windows
      siteOffice.visible = p >= 0.18 && p < 0.89;
      stockpilesGroup.visible = p >= 0.18 && p < 0.89;
      yardMachinesGroup.visible = p >= 0.18 && p < 0.89;

      const excVisible = p >= 0.14 && p < 0.44;
      excavatorGroup.visible = excVisible;
      if (excVisible) {
        const leave = smoothstep(0.37, 0.44, p);
        excavatorGroup.position.x = THREE.MathUtils.lerp(-9.4, -24, leave);
        exTurret.rotation.y = Math.sin(elapsed * 0.9) * 0.28 * (1 - leave);
        exBoomPivot.rotation.z = Math.sin(elapsed * 1.4) * 0.12 * (1 - leave);
        exDipperPivot.rotation.z = Math.cos(elapsed * 1.4) * 0.22 * (1 - leave);
      }

      const mixerVisible = p >= 0.18 && p < 0.75;
      mixerGroup.visible = mixerVisible;
      if (mixerVisible) {
        mxDrumSpin.rotation.x = elapsed * 2.2;
      }

      const dumpVisible = p >= 0.15 && p < 0.78;
      dumpTruckGroup.visible = dumpVisible;
      if (dumpVisible) {
        const tipCycle = Math.max(0, Math.sin(elapsed * 0.65));
        dtBedPivot.rotation.z = tipCycle * 0.34;
      }

      const loaderVisible = p >= 0.18 && p < 0.84;
      loaderGroup.visible = loaderVisible;
      if (loaderVisible) {
        ldArmPivot.rotation.z = Math.sin(elapsed * 1.1) * 0.22 + 0.18;
      }

      const craneVisible = p >= 0.18 && p <= 0.94;
      craneGroup.visible = craneVisible;
      if (craneVisible) {
        const craneRetract = smoothstep(0.86, 0.94, p);
        craneMastGroup.scale.y = Math.max(0.04, 1 - craneRetract * 0.96);
        craneArmGroup.position.y = mastH * (1 - craneRetract * 0.96);
        craneArmGroup.scale.setScalar(Math.max(0.05, 1 - craneRetract * 0.95));
        const baseSwing = Math.sin(elapsed * 0.32) * 0.24;
        craneArmGroup.rotation.y = THREE.MathUtils.lerp(baseSwing, Math.PI, craneRetract);
        craneBucket.visible = p >= 0.19 && p <= 0.44;
        craneBeam.visible = p > 0.44 && p <= 0.73;
      }

      const hoistVisible = p >= 0.30 && p <= 0.86;
      hoistGroup.visible = hoistVisible;
      if (hoistVisible) {
        const maxLiftY = Math.max(3.2, Math.min(22.4, (p - 0.28) * 38));
        const u = (elapsed * 0.15) % 1;
        let liftFactor = 0;
        if (u < 0.14) liftFactor = 0;
        else if (u < 0.48) liftFactor = smoothstep(0.14, 0.48, u);
        else if (u < 0.64) liftFactor = 1;
        else liftFactor = 1 - smoothstep(0.64, 0.98, u);

        const cageY = 0.2 + liftFactor * maxLiftY;
        hoistCageGroup.position.y = cageY;

        const cableTop = hoistHeight + 0.4;
        const cableBottom = cageY + 2.12;
        const cableLen = Math.max(0.2, cableTop - cableBottom);
        hoistCable.scale.y = cableLen;
        hoistCable.position.y = cableBottom + cableLen / 2;

        hoistPulley.rotation.z = (u >= 0.14 && u < 0.48 ? 1 : u >= 0.64 ? -1 : 0) * elapsed * 4.5;
        liftBeaconMat.emissiveIntensity = 0.8 + Math.sin(elapsed * 6.0) * 0.7;

        hoistLandingGroup.forEach(({ mesh, floorIdx }) => {
          const fStart = 0.28 + floorIdx * 0.042;
          mesh.visible = p >= fStart + 0.03;
        });
      }

      workersGroup.visible = p >= 0.23 && p <= 0.85;
      w1.position.y = 0.55 + Math.abs(Math.sin(elapsed * 2.2)) * 0.05;
      w2.position.y = 0.55 + Math.abs(Math.cos(elapsed * 2.0)) * 0.05;
      w4.position.y = Math.abs(Math.sin(elapsed * 1.8)) * 0.04;
      w5.position.y = Math.abs(Math.cos(elapsed * 2.4)) * 0.04;

      // 8 Floors Progressive Rise
      floors.forEach((fl, idx) => {
        const fStart = 0.28 + idx * 0.042;
        const fEnd = fStart + 0.06;
        const fp = smoothstep(fStart, fEnd, p);

        fl.floorGroup.visible = fp > 0.01;
        fl.colGroup.scale.y = Math.max(0.01, Math.min(1, fp * 1.35));
        fl.rebarColGroup.scale.y = Math.max(0.05, Math.min(1, fp * 1.6));
        fl.slab.visible = fp > 0.52;
        fl.stairGroup.visible = fp > 0.35;
        fl.rebarColGroup.visible = (fp > 0.01 && fp < 0.75) || xray;

        const brickP = smoothstep(fStart + 0.05, fStart + 0.14, p);
        fl.brickGroup.visible = brickP > 0.02 && p < 0.78;
        fl.brickGroup.scale.y = Math.max(0.04, brickP);

        fl.scaffoldGroup.visible = p >= fStart + 0.04 && p < 0.76 && !xray;

        const greyP = smoothstep(0.56 + idx * 0.018, 0.68 + idx * 0.018, p);
        fl.greyFinishGroup.visible = greyP > 0.02 && p < 0.76;

        const finP = smoothstep(0.66 + idx * 0.018, 0.82 + idx * 0.018, p);
        fl.finishGroup.visible = finP > 0.02;
        fl.finishGroup.scale.y = Math.max(0.08, finP);
        if (fl.fanBlades) {
          fl.fanBlades.rotation.y = elapsed * 6.5;
        }
      });

      const mepP = smoothstep(0.58, 0.74, p);
      mepGroup.visible = mepP > 0.02 && (p < 0.82 || xray);
      mepGroup.scale.y = Math.max(0.02, mepP);

      const entP = smoothstep(0.70, 0.84, p);
      entranceGroup.visible = entP > 0.02;
      entranceGroup.scale.y = Math.max(0.02, entP);

      const roofP = smoothstep(0.76, 0.90, p);
      roofGroup.visible = roofP > 0.02;
      roofGroup.scale.y = Math.max(0.02, roofP);

      const landP = smoothstep(0.84, 0.95, p);
      handoverGroup.visible = landP > 0.02;
      handoverGroup.position.y = (1 - landP) * -0.45;
      swayingTrees.forEach((tr, i) => {
        tr.rotation.z = Math.sin(elapsed * 1.2 + i) * 0.018;
      });

      const glowRamp = smoothstep(0.82, 1.0, p);
      interiorWarmMat.emissiveIntensity = glowRamp * 1.55;

      brickMat.opacity = damp(brickMat.opacity, xray ? 0.1 : 1.0, 8, dt);
      creamPlasterMat.opacity = damp(creamPlasterMat.opacity, xray ? 0.1 : 1.0, 8, dt);
      creamPlasterMat.depthWrite = !xray;
      greyPlasterMat.opacity = damp(greyPlasterMat.opacity, xray ? 0.1 : 1.0, 8, dt);
      louverMat.opacity = damp(louverMat.opacity, xray ? 0.14 : 1.0, 8, dt);
      mullionMat.opacity = damp(mullionMat.opacity, xray ? 0.18 : 1.0, 8, dt);
      glassMat.opacity = damp(glassMat.opacity, xray ? 0.08 : 0.46, 8, dt);
      interiorWarmMat.opacity = damp(interiorWarmMat.opacity, xray ? 0.08 : 0.9, 8, dt);
      interiorDarkMat.opacity = damp(interiorDarkMat.opacity, xray ? 0.06 : 0.85, 8, dt);
      rccMat.emissiveIntensity = damp(rccMat.emissiveIntensity, xray ? 0.2 : 0, 8, dt);
      pipeMat.emissiveIntensity = damp(pipeMat.emissiveIntensity, xray ? 0.38 : 0, 8, dt);

      const rig = sampleOrbitRig(p);
      targetLook.copy(rig.look);

      relVec.copy(rig.pos).sub(targetLook);
      spherical.setFromVector3(relVec);
      spherical.theta += orbitOffsetRef.current.yaw;
      spherical.phi = THREE.MathUtils.clamp(
        spherical.phi + orbitOffsetRef.current.pitch,
        MIN_PHI,
        MAX_PHI
      );
      if (p > 0.89 && !orbitOffsetRef.current.dragging) {
        spherical.theta += Math.sin(elapsed * 0.32) * 0.02;
      }
      relVec.setFromSpherical(spherical);
      finalPos.copy(targetLook).add(relVec);

      fwdFlat.set(targetLook.x - finalPos.x, 0, targetLook.z - finalPos.z).normalize();
      camRight.crossVectors(fwdFlat, worldUp).normalize();

      if (isDesktop) {
        targetLook.addScaledVector(camRight, 3.2);
        finalPos.addScaledVector(camRight, 1.3);
        if (!orbitOffsetRef.current.dragging) {
          finalPos.addScaledVector(camRight, mouseParallaxRef.current.x * 1.15);
          finalPos.y += -mouseParallaxRef.current.y * 0.68;
        }
      }

      finalPos.y = Math.max(MIN_CAMERA_Y, finalPos.y);
      targetLook.y = Math.max(MIN_LOOK_Y, targetLook.y);

      camPosVec.lerp(finalPos, 1 - Math.exp(-5.8 * dt));
      camPosVec.y = Math.max(MIN_CAMERA_Y, camPosVec.y);
      camLookVec.lerp(targetLook, 1 - Math.exp(-5.8 * dt));
      camera.position.copy(camPosVec);
      camera.lookAt(camLookVec);

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isSceneVisible = entry.isIntersecting;
        if (isSceneVisible && !animId) {
          clock.getDelta();
          animate();
        }
      },
      { rootMargin: '180px 0px' }
    );
    observer.observe(container);

    animate();

    const handleResize = () => {
      if (!container) return;
      isDesktop = window.innerWidth >= 900;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDragging);
      window.removeEventListener('pointercancel', stopDragging);
      window.removeEventListener('blur', stopDragging);
      domEl.removeEventListener('dblclick', onDblClick);

      const disposedGeos = new Set();
      const disposedMats = new Set();
      scene.traverse((obj) => {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        }
      });

      sandColorTex.dispose();
      sandBumpTex.dispose();
      plasterTex.dispose();
      plotSignTex.dispose();
      envTex.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onOrbitChange, progressRef]);

  return <div ref={mountRef} className="three-canvas-mount" aria-label="Interactive 3D Construction Model" />;
}