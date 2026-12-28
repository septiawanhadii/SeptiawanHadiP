import * as THREE from 'three';
import type { ActivityId, CropType, GardenPlotState } from './homesteadState';
import type { WorldTextures } from './textures';

export interface InteractableMarker {
  id: string;
  kind: 'activity' | 'panel' | 'plot';
  activityId?: ActivityId;
  panelId?: 'profile' | 'showcase' | 'journey';
  plotId?: number;
  labelId: string;
  labelEn: string;
  anchorPos: THREE.Vector3;
  proxy: THREE.Mesh;
}

export interface PlotVisual {
  id: number;
  crop: CropType;
  soilMat: THREE.MeshStandardMaterial;
  plantGroup: THREE.Group;
  bloomGroup: THREE.Group;
}

export interface AvatarRig {
  root: THREE.Group;
  contactShadow: THREE.Mesh;
  bodyPivot: THREE.Group;
  backpack: THREE.Mesh;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
  wateringCan: THREE.Group;
  wateringCanSpoutTip: THREE.Object3D;
  fertilizerBag: THREE.Group;
  fertilizerScoop: THREE.Group;
  spatula: THREE.Group;
}

export interface ParticlePool {
  mesh: THREE.InstancedMesh;
  spawn: (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    scale: number,
    colorHex: number,
    gravity: number
  ) => void;
  update: (dt: number) => void;
}

export interface LandmarkVisual {
  panelId: 'profile' | 'showcase' | 'journey';
  group: THREE.Group;
  swayPart: THREE.Object3D | null;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  phase: number;
  baseY: number;
}

export interface BuiltWorld {
  groundMesh: THREE.Mesh;
  roofGroup: THREE.Group;
  roofBaseY: number;
  roofMaterials: THREE.MeshStandardMaterial[];
  stoveFlame: THREE.Mesh;
  deskLampLight: THREE.PointLight;
  bedLampLight: THREE.PointLight;
  porchLampLight: THREE.PointLight;
  gardenLanternLight: THREE.PointLight;
  lampEmissives: THREE.MeshStandardMaterial[];
  clouds: THREE.Group[];
  swayingFoliage: THREE.Object3D[];
  plotVisuals: PlotVisual[];
  landmarks: LandmarkVisual[];
  avatar: AvatarRig;
  interactables: InteractableMarker[];
  particles: ParticlePool;
  dispose: () => void;
}

export function groundHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  if (dist < 17) return 0;
  const t = Math.min((dist - 17) / 14, 1);
  const smooth = t * t * (3 - 2 * t);
  const hills =
    Math.sin(x * 0.14) * Math.cos(z * 0.13) * 2.1 +
    Math.sin((x + z) * 0.09) * 1.4 +
    1.1;
  return smooth * Math.max(0.2, hills);
}

function makeContactShadow(
  textures: WorldTextures,
  radiusX: number,
  radiusZ = radiusX,
  opacity = 0.42
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: textures.shadowDisc,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.018;
  return mesh;
}

function createTreePrototype(
  kind: 'pine' | 'broadleaf',
  trunkMat: THREE.Material,
  canopyMat: THREE.Material,
  canopyAccentMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'pine') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.5, 7), trunkMat);
    trunk.position.y = 0.75;
    trunk.castShadow = true;
    g.add(trunk);

    const tiers = [
      { r: 1.35, h: 1.9, y: 2.0, mat: canopyMat },
      { r: 1.05, h: 1.65, y: 3.1, mat: canopyAccentMat },
      { r: 0.7, h: 1.35, y: 4.1, mat: canopyMat },
    ];
    for (const tier of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 7), tier.mat);
      cone.position.y = tier.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      g.add(cone);
    }
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.8, 7), trunkMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    g.add(trunk);

    const puffs = [
      { x: 0, y: 2.55, z: 0, r: 1.25, mat: canopyMat },
      { x: 0.7, y: 2.25, z: 0.35, r: 0.85, mat: canopyAccentMat },
      { x: -0.65, y: 2.3, z: -0.3, r: 0.9, mat: canopyAccentMat },
      { x: 0.1, y: 3.15, z: -0.25, r: 0.82, mat: canopyMat },
    ];
    for (const p of puffs) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 1), p.mat);
      puff.position.set(p.x, p.y, p.z);
      puff.castShadow = true;
      puff.receiveShadow = true;
      g.add(puff);
    }
  }
  return g;
}

function makeBeaconRing(colorHex: number, radius = 0.92): {
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
} {
  const ringMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(radius - 0.11, radius, 28), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.04;

  const haloMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const haloMesh = new THREE.Mesh(new THREE.CircleGeometry(radius - 0.06, 28), haloMat);
  haloMesh.rotation.x = -Math.PI / 2;
  haloMesh.position.y = 0.032;

  return { ringMesh, ringMat, haloMesh, haloMat };
}

// 1. Profil Saya Landmark — Orang-orangan Sawah (Friendly Highland Garden Scarecrow)
function createProfileScarecrow(
  textures: WorldTextures,
  woodMat: THREE.Material,
  darkWoodMat: THREE.Material,
  stoneMat: THREE.Material
): { group: THREE.Group; swayPart: THREE.Object3D } {
  const group = new THREE.Group();
  group.add(makeContactShadow(textures, 0.72, 0.72, 0.48));

  // Stacked base mound (stone ring + small golden hay bundle)
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xdfb45a, roughness: 0.94 });
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.2, 8), hayMat);
  mound.position.y = 0.1;
  mound.receiveShadow = true;
  group.add(mound);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), stoneMat);
    rock.scale.set(1.25, 0.7, 1.0);
    rock.position.set(Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55);
    rock.castShadow = true;
    group.add(rock);
  }

  // Main wooden vertical stake anchored solidly in the mound
  const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 2.05, 7), darkWoodMat);
  stake.position.y = 1.02;
  stake.castShadow = true;
  group.add(stake);

  // Swaying upper scarecrow body rig
  const swayPart = new THREE.Group();
  swayPart.position.y = 1.1;

  // Horizontal crossbar arms
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.65, 6), woodMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = 0.48;
  crossbar.castShadow = true;
  swayPart.add(crossbar);

  // Forest-green plaid flannel tunic
  const plaidMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.scarecrowPlaidMap,
    roughness: 0.88,
  });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.78, 8), plaidMat);
  torso.position.y = 0.25;
  torso.castShadow = true;
  swayPart.add(torso);

  // Flannel sleeves stretching along crossbar
  for (const side of [-1, 1]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.56, 7), plaidMat);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(side * 0.46, 0.48, 0);
    sleeve.castShadow = true;
    swayPart.add(sleeve);

    // Golden straw tufts poking out of each sleeve
    for (let t = 0; t < 3; t++) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 5), hayMat);
      tuft.rotation.z = side === -1 ? Math.PI / 2 + (t - 1) * 0.28 : -Math.PI / 2 + (t - 1) * 0.28;
      tuft.position.set(side * 0.82, 0.48 + (t - 1) * 0.05, (t - 1) * 0.03);
      swayPart.add(tuft);
    }
  }

  // Straw skirt hem poking beneath tunic
  for (let h = 0; h < 6; h++) {
    const a = (h / 6) * Math.PI * 2;
    const hem = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 5), hayMat);
    hem.rotation.x = Math.PI;
    hem.position.set(Math.cos(a) * 0.24, -0.18, Math.sin(a) * 0.24);
    swayPart.add(hem);
  }

  // Rope belt
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x9b7444, roughness: 0.92 });
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 6, 14), ropeMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.06;
  swayPart.add(belt);

  // Terracotta neckerchief scarf + dangling tail
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xc86d3b, roughness: 0.84 });
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 7, 14), scarfMat);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.y = 0.65;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.05), scarfMat);
  scarfTail.position.set(0.16, 0.46, 0.28);
  scarfTail.rotation.z = 0.28;
  swayPart.add(scarfCollar, scarfTail);

  // Stitched burlap head with friendly face
  const burlapMat = new THREE.MeshStandardMaterial({ color: 0xd9be8c, roughness: 0.92 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), burlapMat);
  head.scale.set(1.0, 1.08, 0.98);
  head.position.y = 0.94;
  head.castShadow = true;
  swayPart.add(head);

  const buttonMat = new THREE.MeshStandardMaterial({ color: 0x1b261e, roughness: 0.4 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 7), buttonMat);
  eyeL.position.set(-0.09, 0.98, 0.23);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.04, 0.1, 5),
    new THREE.MeshStandardMaterial({ color: 0xc86d3b, roughness: 0.75 })
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.92, 0.26);
  const smile = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.02), buttonMat);
  smile.position.set(0, 0.84, 0.24);
  swayPart.add(eyeL, eyeR, nose, smile);

  // Wide-brimmed woven straw sun hat + emerald hatband ribbon (unmistakable silhouette!)
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.055, 16), hayMat);
  hatBrim.position.y = 1.15;
  hatBrim.rotation.z = -0.07;
  hatBrim.castShadow = true;
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.36, 12), hayMat);
  hatCrown.position.y = 1.32;
  hatCrown.rotation.z = -0.07;
  hatCrown.castShadow = true;
  const hatBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.285, 0.075, 12),
    new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.72 })
  );
  hatBand.position.y = 1.21;
  hatBand.rotation.z = -0.07;
  swayPart.add(hatBrim, hatCrown, hatBand);

  // Mini hanging wood badge on front of scarecrow crossbar
  const tagBoard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.19, 0.04), woodMat);
  tagBoard.position.set(-0.52, 0.28, 0.08);
  const tagFace = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.13, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.45 })
  );
  tagFace.position.set(-0.52, 0.28, 0.105);
  swayPart.add(tagBoard, tagFace);

  group.add(swayPart);
  return { group, swayPart };
}

// 2. Showcase Karya Landmark — Papan Galeri & Kuda-kuda Karya (Studio Portfolio Easel)
function createShowcaseEasel(
  textures: WorldTextures,
  woodMat: THREE.Material,
  darkWoodMat: THREE.Material,
  roofMat: THREE.Material,
  stoneMat: THREE.Material,
  brassMat: THREE.Material,
  lampEmissives: THREE.MeshStandardMaterial[]
): THREE.Group {
  const group = new THREE.Group();
  group.add(makeContactShadow(textures, 0.85, 0.65, 0.46));

  // Stone plinth base
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.12, 8), stoneMat);
  plinth.position.y = 0.06;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Two angled A-frame teak legs + rear kickstand leg
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.05, 0.11), darkWoodMat);
    leg.position.set(side * 0.52, 1.06, 0.05);
    leg.rotation.x = -0.14;
    leg.castShadow = true;
    group.add(leg);
  }
  const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.85, 0.1), darkWoodMat);
  backLeg.position.set(0, 0.94, -0.45);
  backLeg.rotation.x = 0.42;
  backLeg.castShadow = true;
  group.add(backLeg);

  // Framed wooden gallery board displaying procedural portfolio cards texture
  const boardPivot = new THREE.Group();
  boardPivot.position.set(0, 1.38, 0.08);
  boardPivot.rotation.x = -0.12;

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 1.32, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xc86d3b, roughness: 0.58 })
  );
  frame.castShadow = true;
  boardPivot.add(frame);

  const canvasMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.showcaseBoardMap,
    roughness: 0.65,
  });
  const canvasPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.14), canvasMat);
  canvasPlane.position.z = 0.056;
  boardPivot.add(canvasPlane);

  // Back wooden backing plate so it looks finished from behind too
  const backPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.14), woodMat);
  backPlate.position.z = -0.054;
  backPlate.rotation.y = Math.PI;
  boardPivot.add(backPlate);

  // Display tray holding colorful mini swatch tiles
  const tray = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.09, 0.24), darkWoodMat);
  tray.position.set(0, -0.68, 0.1);
  tray.castShadow = true;
  boardPivot.add(tray);

  const swatchColors = [0x2d6a4f, 0x3a6ea5, 0xf4b942];
  swatchColors.forEach((hex, idx) => {
    const sw = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.05),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.42 })
    );
    sw.position.set(-0.42 + idx * 0.26, -0.56, 0.16);
    sw.rotation.z = (idx - 1) * 0.12;
    boardPivot.add(sw);
  });

  group.add(boardPivot);

  // Mini terracotta rain canopy hood (ties cleanly to the cottage roof!)
  const hoodL = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.09, 0.56), roofMat);
  hoodL.position.set(0, 2.24, -0.18);
  hoodL.rotation.x = -0.4;
  hoodL.castShadow = true;
  const hoodR = hoodL.clone();
  hoodR.position.z = 0.28;
  hoodR.rotation.x = 0.4;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 0.14), darkWoodMat);
  ridge.position.set(0, 2.34, 0.05);
  group.add(hoodL, hoodR, ridge);

  // Warm brass gallery lamp overhanging the board
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.38), brassMat);
  arm.position.set(0, 2.12, 0.28);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: 0xffb84c,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  lampEmissives.push(bulbMat);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), bulbMat);
  bulb.position.set(0, 2.02, 0.42);
  group.add(arm, bulb);

  return group;
}

// 3. Jejak Saya Landmark — Tonggak Penunjuk Arah (Highland Milestone Trail Post)
function createJourneyMilestone(
  textures: WorldTextures,
  woodMat: THREE.Material,
  darkWoodMat: THREE.Material,
  stoneMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  group.add(makeContactShadow(textures, 0.62, 0.62, 0.44));

  // Stacked stone cairn base
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
    stone.scale.set(1.2, 0.72, 1.0);
    stone.position.set(Math.cos(a) * 0.28, 0.1, Math.sin(a) * 0.28);
    stone.castShadow = true;
    group.add(stone);
  }

  // Carved timber milestone post + brass finial
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 2.05, 8), darkWoodMat);
  post.position.y = 1.025;
  post.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 8), brassMat);
  cap.position.y = 2.15;
  group.add(post, cap);

  // Three staggered directional wooden arrow signs (Slate Blue, Emerald, Terracotta)
  const makeArrow = (y: number, rotY: number, colorHex: number, dir: 1 | -1) => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.46, -0.14);
    shape.lineTo(0.32, -0.14);
    shape.lineTo(0.56, 0);
    shape.lineTo(0.32, 0.14);
    shape.lineTo(-0.46, 0.14);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 });
    geo.translate(0, 0, -0.03);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(dir * 0.14, y, 0.04);
    mesh.rotation.y = dir === 1 ? rotY : Math.PI + rotY;
    mesh.castShadow = true;
    return mesh;
  };

  group.add(makeArrow(1.74, 0.22, 0x3a6ea5, 1));
  group.add(makeArrow(1.38, -0.34, 0x2d6a4f, -1));
  group.add(makeArrow(1.02, 0.1, 0xc86d3b, 1));

  // Decorative wood collar under top sign
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.08, 8), woodMat);
  collar.position.y = 1.92;
  group.add(collar);

  return group;
}

function createCropCluster(crop: CropType): {
  plantGroup: THREE.Group;
  bloomGroup: THREE.Group;
} {
  const plantGroup = new THREE.Group();
  const bloomGroup = new THREE.Group();

  const leafMat = new THREE.MeshStandardMaterial({
    color: crop === 'lettuce' ? 0x62a847 : crop === 'lavender' ? 0x5c8c58 : 0x3b7d3c,
    roughness: 0.82,
  });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3c6b31, roughness: 0.85 });

  const bloomColorMap: Record<CropType, number> = {
    tomato: 0xd93829,
    strawberry: 0xe63946,
    lettuce: 0x99cc66,
    sunflower: 0xf4b942,
    lavender: 0x8b6cc1,
    chili: 0xe84824,
  };
  const bloomMat = new THREE.MeshStandardMaterial({
    color: bloomColorMap[crop],
    roughness: 0.35,
  });

  const spots = [
    [-0.52, -0.32],
    [0.0, -0.3],
    [0.52, -0.32],
    [-0.5, 0.32],
    [0.02, 0.3],
    [0.5, 0.32],
  ];

  for (const [sx, sz] of spots) {
    // Base stem & foliage cluster
    if (crop === 'sunflower') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.9, 6), stemMat);
      stem.position.set(sx, 0.45, sz);
      stem.castShadow = true;
      plantGroup.add(stem);

      const leafL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 5), leafMat);
      leafL.scale.set(1.5, 0.35, 0.9);
      leafL.position.set(sx - 0.14, 0.36, sz);
      plantGroup.add(leafL);

      const leafR = leafL.clone();
      leafR.position.set(sx + 0.14, 0.5, sz);
      plantGroup.add(leafR);

      const flowerHead = new THREE.Group();
      flowerHead.position.set(sx, 0.95, sz);
      const petals = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 10), bloomMat);
      petals.rotation.x = Math.PI / 2.6;
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.9 })
      );
      center.position.set(0, 0.02, 0.03);
      flowerHead.add(petals, center);
      bloomGroup.add(flowerHead);
    } else if (crop === 'lavender') {
      for (let k = -1; k <= 1; k++) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.55, 5), stemMat);
        stalk.position.set(sx + k * 0.07, 0.27, sz + (k === 0 ? 0.04 : -0.03));
        stalk.rotation.z = k * 0.14;
        plantGroup.add(stalk);

        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 6), bloomMat);
        spike.position.set(sx + k * 0.1, 0.62, sz + (k === 0 ? 0.04 : -0.03));
        spike.rotation.z = k * 0.14;
        bloomGroup.add(spike);
      }
      const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), leafMat);
      tuft.scale.set(1.1, 0.7, 1.1);
      tuft.position.set(sx, 0.14, sz);
      plantGroup.add(tuft);
    } else if (crop === 'lettuce') {
      const outer = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), leafMat);
      outer.scale.set(1.15, 0.65, 1.15);
      outer.position.set(sx, 0.14, sz);
      outer.castShadow = true;
      plantGroup.add(outer);

      const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), bloomMat);
      heart.scale.set(1.0, 0.72, 1.0);
      heart.position.set(sx, 0.22, sz);
      bloomGroup.add(heart);
    } else {
      // Tomato, strawberry, chili — leafy bush + wooden stake (for tomato) + vibrant fruits
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), leafMat);
      bush.scale.set(1.1, crop === 'tomato' ? 1.45 : 0.85, 1.1);
      bush.position.set(sx, crop === 'tomato' ? 0.28 : 0.18, sz);
      bush.castShadow = true;
      plantGroup.add(bush);

      if (crop === 'tomato') {
        const stake = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.78, 5),
          new THREE.MeshStandardMaterial({ color: 0x8b6743, roughness: 0.9 })
        );
        stake.position.set(sx + 0.08, 0.39, sz - 0.04);
        plantGroup.add(stake);
      }

      const fruitCount = crop === 'chili' ? 3 : 2;
      for (let f = 0; f < fruitCount; f++) {
        const ang = f * 2.2 + sx;
        const fruit =
          crop === 'chili'
            ? new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 5), bloomMat)
            : new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), bloomMat);
        if (crop === 'chili') fruit.rotation.x = Math.PI;
        fruit.position.set(
          sx + Math.cos(ang) * 0.14,
          crop === 'tomato' ? 0.36 + f * 0.1 : 0.2 + f * 0.05,
          sz + Math.sin(ang) * 0.14
        );
        bloomGroup.add(fruit);
      }
    }
  }

  return { plantGroup, bloomGroup };
}

function createAvatar(textures: WorldTextures): AvatarRig {
  const root = new THREE.Group();
  const contactShadow = makeContactShadow(textures, 0.55, 0.55, 0.44);
  root.add(contactShadow);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xefc6a2, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x221f1d, roughness: 0.85 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.78 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2f3b35, roughness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.65 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0xc86d3b, roughness: 0.82 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xc58b4e, roughness: 0.28, metalness: 0.78 });

  // Articulated Legs: hip pivot at y = 0.66, knee pivot at y = -0.28 for realistic sitting & walking
  const makeLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.14, 0.66, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.082, 0.3, 8), pantsMat);
    thigh.position.y = -0.15;
    thigh.castShadow = true;
    leg.add(thigh);

    const shin = new THREE.Group();
    shin.position.set(0, -0.28, 0);
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.072, 0.26, 8), pantsMat);
    calf.position.y = -0.13;
    calf.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.24), bootMat);
    boot.position.set(0, -0.31, 0.04);
    boot.castShadow = true;
    shin.add(calf, boot);
    leg.add(shin);

    return { leg, shin };
  };

  const leftLegParts = makeLeg(-1);
  const rightLegParts = makeLeg(1);
  const leftLeg = leftLegParts.leg;
  const rightLeg = rightLegParts.leg;
  const leftShin = leftLegParts.shin;
  const rightShin = rightLegParts.shin;
  bodyPivot.add(leftLeg, rightLeg);

  // Torso (layered jacket + inner collar + canvas backpack)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.3), jacketMat);
  torso.position.y = 0.96;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const shirtStrip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.315), shirtMat);
  shirtStrip.position.set(0, 0.97, 0.005);
  bodyPivot.add(shirtStrip);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.18), packMat);
  backpack.position.set(0, 0.98, -0.22);
  backpack.castShadow = true;
  bodyPivot.add(backpack);

  // Arms (pivoted at shoulder y = 1.20)
  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.31, 1.2, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.44, 8), jacketMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), skinMat);
    hand.position.y = -0.46;
    arm.add(sleeve, hand);
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyPivot.add(leftArm, rightArm);

  // Activity props attached to hands (toggled by active activity)
  // 1. Copper Watering Can (right hand, with exact spout tip marker for water stream)
  const wateringCan = new THREE.Group();
  wateringCan.position.set(0, -0.46, 0.18);
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.24, 10), metalMat);
  canBody.castShadow = true;
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.3, 7), metalMat);
  spout.position.set(0, 0.04, 0.2);
  spout.rotation.x = Math.PI / 3;
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.025, 0.06, 8), metalMat);
  rose.position.set(0, 0.11, 0.34);
  rose.rotation.x = Math.PI / 3;
  const wateringCanSpoutTip = new THREE.Object3D();
  wateringCanSpoutTip.position.set(0, 0.13, 0.39);
  wateringCan.add(canBody, spout, rose, wateringCanSpoutTip);
  wateringCan.visible = false;
  rightArm.add(wateringCan);

  // 2. Organic Fertilizer Pouch (cradled in left hand) + Compost Scoop (right hand)
  const fertilizerBag = new THREE.Group();
  fertilizerBag.position.set(0.04, -0.44, 0.16);
  const pouch = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.14, 0),
    new THREE.MeshStandardMaterial({ color: 0xb08a58, roughness: 0.92 })
  );
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.1, 0.06, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3d22, roughness: 0.9 })
  );
  rim.position.y = 0.1;
  fertilizerBag.add(pouch, rim);
  fertilizerBag.visible = false;
  leftArm.add(fertilizerBag);

  const fertilizerScoop = new THREE.Group();
  fertilizerScoop.position.set(0, -0.46, 0.14);
  const scoopHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.022, 0.16, 6),
    new THREE.MeshStandardMaterial({ color: 0x8f6237, roughness: 0.82 })
  );
  scoopHandle.rotation.x = Math.PI / 2;
  const scoopCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.055, 0.09, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92 })
  );
  scoopCup.rotation.x = Math.PI / 2.2;
  scoopCup.position.set(0, -0.01, 0.12);
  fertilizerScoop.add(scoopHandle, scoopCup);
  fertilizerScoop.visible = false;
  rightArm.add(fertilizerScoop);

  // 3. Wooden Cooking Spatula
  const spatula = new THREE.Group();
  spatula.position.set(0, -0.46, 0.14);
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6),
    new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.8 })
  );
  handle.rotation.x = Math.PI / 2;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.02, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xb88652, roughness: 0.78 })
  );
  blade.position.z = 0.18;
  spatula.add(handle, blade);
  spatula.visible = false;
  rightArm.add(spatula);

  // Head + Hair + Glasses
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.255, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairCap.position.y = 0.02;
  hairCap.rotation.x = -0.18;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.12), hairMat);
  fringe.position.set(0, 0.14, 0.17);
  headGroup.add(fringe);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1b1e1c, roughness: 0.3, metalness: 0.6 });
  const leftLens = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12), frameMat);
  leftLens.position.set(-0.08, 0.02, 0.22);
  const rightLens = leftLens.clone();
  rightLens.position.x = 0.08;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.015), frameMat);
  bridge.position.set(0, 0.02, 0.225);
  headGroup.add(leftLens, rightLens, bridge);

  bodyPivot.add(headGroup);

  return {
    root,
    contactShadow,
    bodyPivot,
    backpack,
    leftLeg,
    rightLeg,
    leftShin,
    rightShin,
    leftArm,
    rightArm,
    headGroup,
    wateringCan,
    wateringCanSpoutTip,
    fertilizerBag,
    fertilizerScoop,
    spatula,
  };
}

function createParticlePool(scene: THREE.Scene, maxCount = 220): ParticlePool {
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    metalness: 0.1,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, maxCount);
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  scene.add(mesh);

  const active = new Uint8Array(maxCount);
  const pos = new Float32Array(maxCount * 3);
  const vel = new Float32Array(maxCount * 3);
  const life = new Float32Array(maxCount);
  const maxLife = new Float32Array(maxCount);
  const baseScale = new Float32Array(maxCount);
  const grav = new Float32Array(maxCount);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let cursor = 0;

  // Hide all initially
  dummy.scale.set(0, 0, 0);
  dummy.updateMatrix();
  for (let i = 0; i < maxCount; i++) {
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, color.setHex(0xffffff));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const spawn: ParticlePool['spawn'] = (x, y, z, vx, vy, vz, l, sc, hex, g) => {
    const idx = cursor;
    cursor = (cursor + 1) % maxCount;
    active[idx] = 1;
    pos[idx * 3] = x;
    pos[idx * 3 + 1] = y;
    pos[idx * 3 + 2] = z;
    vel[idx * 3] = vx;
    vel[idx * 3 + 1] = vy;
    vel[idx * 3 + 2] = vz;
    life[idx] = l;
    maxLife[idx] = l;
    baseScale[idx] = sc;
    grav[idx] = g;
    mesh.setColorAt(idx, color.setHex(hex));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  const update = (dt: number) => {
    let anyChanged = false;
    for (let i = 0; i < maxCount; i++) {
      if (!active[i]) continue;
      anyChanged = true;
      life[i] -= dt;
      if (life[i] <= 0) {
        active[i] = 0;
        dummy.position.set(0, -50, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const p3 = i * 3;
      vel[p3 + 1] += grav[i] * dt;
      pos[p3] += vel[p3] * dt;
      pos[p3 + 1] += vel[p3 + 1] * dt;
      pos[p3 + 2] += vel[p3 + 2] * dt;
      if (pos[p3 + 1] < 0.04) {
        pos[p3 + 1] = 0.04;
        vel[p3 + 1] *= -0.18;
        vel[p3] *= 0.5;
        vel[p3 + 2] *= 0.5;
      }
      const ratio = life[i] / maxLife[i];
      const s = baseScale[i] * Math.sin(ratio * Math.PI);
      dummy.position.set(pos[p3], pos[p3 + 1], pos[p3 + 2]);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(ratio * 4, ratio * 3, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    if (anyChanged) {
      mesh.instanceMatrix.needsUpdate = true;
    }
  };

  return { mesh, spawn, update };
}

export function buildHomesteadWorld(
  scene: THREE.Scene,
  textures: WorldTextures,
  initialPlots: GardenPlotState[],
  isSoftwareGl: boolean
): BuiltWorld {
  const interactables: InteractableMarker[] = [];
  const swayingFoliage: THREE.Object3D[] = [];
  const clouds: THREE.Group[] = [];
  const lampEmissives: THREE.MeshStandardMaterial[] = [];

  // Shared PBR Materials
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.grassMap,
    bumpMap: textures.grassBump,
    bumpScale: 0.06,
    roughness: 0.92,
    metalness: 0.0,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.woodMap,
    bumpMap: textures.woodBump,
    bumpScale: 0.04,
    roughness: 0.76,
    metalness: 0.02,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3e26,
    roughness: 0.78,
    metalness: 0.04,
  });
  const plasterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.plasterMap,
    roughness: 0.88,
    metalness: 0.0,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stoneMap,
    roughness: 0.86,
    metalness: 0.04,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.roofMap,
    roughness: 0.72,
    metalness: 0.05,
    transparent: true,
    opacity: 1,
  });
  const roofTrimMat = new THREE.MeshStandardMaterial({
    color: 0x4d331f,
    roughness: 0.76,
    transparent: true,
    opacity: 1,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8eef5,
    roughness: 0.12,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.65,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.72,
    depthWrite: false,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd1a254,
    roughness: 0.28,
    metalness: 0.82,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    roughness: 0.22,
    metalness: 0.05,
  });

  // =========================================================================
  // 1. SCULPTED HIGHLAND TERRAIN (Flat playable homestead + rolling hills)
  // =========================================================================
  const terrainGeo = new THREE.PlaneGeometry(116, 116, 48, 48);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, groundHeightAt(x, z));
  }
  terrainGeo.computeVertexNormals();
  const groundMesh = new THREE.Mesh(terrainGeo, grassMat);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // =========================================================================
  // 2. CONNECTING STONE COURTYARD & STEPPING PATH (Bridging House <-> Garden)
  // =========================================================================
  const pathGroup = new THREE.Group();
  const paverPoints: Array<[number, number, number, number]> = [
    // Courtyard right outside house east steps leading directly into garden pergola
    [-0.9, 1.1, 1.1, 0.85],
    [0.25, 1.25, 1.15, 0.9],
    [1.4, 0.85, 1.1, 0.85],
    [2.55, 0.1, 1.15, 0.85],
    [3.85, 0.05, 1.05, 0.8],
    [5.25, 0.05, 1.1, 0.8],
    [6.65, 0.05, 1.1, 0.8],
    [8.05, 0.05, 1.05, 0.8],
    // Southern welcome path
    [0.2, 2.55, 1.2, 0.9],
    [0.1, 3.9, 1.1, 0.85],
    [-0.2, 5.2, 1.05, 0.8],
    [-0.7, 6.5, 1.0, 0.78],
  ];

  for (const [px, pz, sx, sz] of paverPoints) {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.62, 0.07, 7),
      stoneMat
    );
    stone.scale.set(sx, 1, sz);
    stone.position.set(px, 0.035, pz);
    stone.rotation.y = (px + pz) * 0.4;
    stone.receiveShadow = true;
    pathGroup.add(stone);
  }
  scene.add(pathGroup);

  // =========================================================================
  // 3. RUMAH (Architectural Highland Cottage — West/Left Zone, x: -10..-1.6)
  // =========================================================================
  const houseGroup = new THREE.Group();
  scene.add(houseGroup);

  // Stone foundation plinth + raised teak deck floor
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.26, 8.2), stoneMat);
  foundation.position.set(-5.8, 0.13, -1.6);
  foundation.receiveShadow = true;
  foundation.castShadow = true;
  houseGroup.add(foundation);

  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.08, 7.7), woodMat);
  floorDeck.position.set(-5.8, 0.28, -1.6);
  floorDeck.receiveShadow = true;
  houseGroup.add(floorDeck);

  // East Porch Steps descending directly toward the Garden stepping path
  for (let s = 0; s < 2; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 2.4), stoneMat);
    step.position.set(-1.12 + s * 0.42, 0.18 - s * 0.1, 0.75);
    step.receiveShadow = true;
    step.castShadow = true;
    houseGroup.add(step);
  }

  // Solid Back (North) & West Plaster Walls + East Partial Wall (open doorway to Garden!)
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.2, 0.28), plasterMat);
  northWall.position.set(-5.8, 1.9, -5.35);
  northWall.castShadow = true;
  northWall.receiveShadow = true;
  houseGroup.add(northWall);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 7.8), plasterMat);
  westWall.position.set(-10.0, 1.9, -1.6);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  houseGroup.add(westWall);

  // East wall north wing (beside bedroom, leaving wide doorway at z = -0.5..2.2 facing garden)
  const eastNorthWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.2, 4.7), plasterMat);
  eastNorthWall.position.set(-1.62, 1.9, -3.15);
  eastNorthWall.castShadow = true;
  eastNorthWall.receiveShadow = true;
  houseGroup.add(eastNorthWall);

  // Framing Window on East wall looking straight onto the Garden!
  const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.45, 2.1), darkWoodMat);
  windowFrame.position.set(-1.62, 2.0, -3.1);
  houseGroup.add(windowFrame);
  const windowGlass = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.25, 1.88), glassMat);
  windowGlass.position.set(-1.62, 2.0, -3.1);
  houseGroup.add(windowGlass);

  // Timber Structural Columns (corners & porch frame)
  const pillarCoords: Array<[number, number]> = [
    [-9.95, -5.35],
    [-5.8, -5.35],
    [-1.65, -5.35],
    [-9.95, 2.15],
    [-5.8, 2.15],
    [-1.65, 2.15],
    [-1.65, -0.75],
  ];
  for (const [cx, cz] of pillarCoords) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.32, 0.26), darkWoodMat);
    col.position.set(cx, 1.94, cz);
    col.castShadow = true;
    col.receiveShadow = true;
    houseGroup.add(col);
  }

  // Top perimeter timber tie beams
  const topBeamS = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.22, 0.24), darkWoodMat);
  topBeamS.position.set(-5.8, 3.55, 2.15);
  topBeamS.castShadow = true;
  houseGroup.add(topBeamS);

  const topBeamE = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 7.8), darkWoodMat);
  topBeamE.position.set(-1.65, 3.55, -1.6);
  houseGroup.add(topBeamE);

  // Subtle low interior room divider (half-wall separating Study/Kitchen from Bedroom)
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.25, 3.6), plasterMat);
  divider.position.set(-5.8, 0.94, -3.45);
  divider.castShadow = true;
  divider.receiveShadow = true;
  houseGroup.add(divider);
  const dividerCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 3.66), darkWoodMat);
  dividerCap.position.set(-5.8, 1.59, -3.45);
  houseGroup.add(dividerCap);

  // Pitched Terracotta Roof Group (lifts/fades cleanly when viewing indoor activities!)
  const roofGroup = new THREE.Group();
  const roofBaseY = 3.62;
  roofGroup.position.set(-5.8, roofBaseY, -1.6);

  // Two pitched roof slopes
  const slopeGeo = new THREE.BoxGeometry(9.9, 0.2, 5.2);
  const northSlope = new THREE.Mesh(slopeGeo, roofMat);
  northSlope.position.set(0, 1.05, -2.15);
  northSlope.rotation.x = -0.44;
  northSlope.castShadow = true;
  northSlope.receiveShadow = true;
  roofGroup.add(northSlope);

  const southSlope = new THREE.Mesh(slopeGeo, roofMat);
  southSlope.position.set(0, 1.05, 2.15);
  southSlope.rotation.x = 0.44;
  southSlope.castShadow = true;
  southSlope.receiveShadow = true;
  roofGroup.add(southSlope);

  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.26, 0.34), roofTrimMat);
  ridgeBeam.position.set(0, 2.12, 0);
  ridgeBeam.castShadow = true;
  roofGroup.add(ridgeBeam);

  // Gable end triangles (West & East)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-4.15, 0);
  gableShape.lineTo(4.15, 0);
  gableShape.lineTo(0, 1.98);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);

  const westGable = new THREE.Mesh(gableGeo, roofTrimMat);
  westGable.position.set(-4.35, 0.04, 0);
  roofGroup.add(westGable);

  const eastGable = new THREE.Mesh(gableGeo, roofTrimMat);
  eastGable.position.set(4.12, 0.04, 0);
  roofGroup.add(eastGable);

  // Brick/Stone Chimney (landmark silhouette!)
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.1, 0.88), stoneMat);
  chimney.position.set(-2.3, 1.9, -1.5);
  chimney.castShadow = true;
  roofGroup.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.16, 1.04), roofTrimMat);
  chimneyCap.position.set(-2.3, 2.98, -1.5);
  roofGroup.add(chimneyCap);

  houseGroup.add(roofGroup);

  // --- INTERIOR STATION A: MEJA BELAJAR (Study Zone, x: -8.3, z: -4.2) ---
  const studyGroup = new THREE.Group();
  studyGroup.position.set(-8.3, 0.32, -4.2);

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 1.05), woodMat);
  deskTop.position.y = 0.78;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  studyGroup.add(deskTop);

  for (const lx of [-0.95, 0.95]) {
    for (const lz of [-0.42, 0.42]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), darkWoodMat);
      leg.position.set(lx, 0.39, lz);
      leg.castShadow = true;
      studyGroup.add(leg);
    }
  }

  // Laptop + Glowing Code Screen
  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.03, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x383e42, roughness: 0.32, metalness: 0.7 })
  );
  laptopBase.position.set(-0.1, 0.845, 0.05);
  const laptopLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.38, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x262b2e, roughness: 0.35, metalness: 0.65 })
  );
  laptopLid.position.set(-0.1, 1.02, -0.14);
  laptopLid.rotation.x = -0.16;
  const screenGlowMat = new THREE.MeshStandardMaterial({
    color: 0x16382b,
    emissive: 0x3fa376,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const laptopScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), screenGlowMat);
  laptopScreen.position.set(-0.1, 1.02, -0.125);
  laptopScreen.rotation.x = -0.16;
  studyGroup.add(laptopBase, laptopLid, laptopScreen);

  // Brass Desk Lamp
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 10), brassMat);
  lampBase.position.set(0.72, 0.85, -0.2);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8), brassMat);
  lampStem.position.set(0.72, 1.06, -0.2);
  const deskLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: 0xffc66d,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  lampEmissives.push(deskLampBulbMat);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.16, 10), brassMat);
  lampShade.position.set(0.66, 1.24, -0.16);
  lampShade.rotation.z = 0.25;
  const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), deskLampBulbMat);
  lampGlow.position.set(0.65, 1.18, -0.15);
  studyGroup.add(lampBase, lampStem, lampShade, lampGlow);

  // Book stack + coffee mug
  const bookColors = [0x2d6a4f, 0xc86d3b, 0x3b5978];
  bookColors.forEach((hex, i) => {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.06, 0.24),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.82 })
    );
    bk.position.set(-0.74, 0.86 + i * 0.062, -0.12);
    bk.rotation.y = (i - 1) * 0.12;
    studyGroup.add(bk);
  });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.11, 8), ceramicMat);
  mug.position.set(0.38, 0.885, 0.2);
  studyGroup.add(mug);

  // Study Chair (positioned naturally close to desk so seated hands reach laptop keyboard)
  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.08, 0.54),
    new THREE.MeshStandardMaterial({ color: 0x4b5d52, roughness: 0.85 })
  );
  chairSeat.position.set(-0.08, 0.48, 0.82);
  chairSeat.castShadow = true;
  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.56, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x4b5d52, roughness: 0.85 })
  );
  chairBack.position.set(-0.08, 0.78, 1.07);
  const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 8), darkWoodMat);
  chairStem.position.set(-0.08, 0.24, 0.82);
  const chairFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.05, 8), darkWoodMat);
  chairFoot.position.set(-0.08, 0.03, 0.82);
  studyGroup.add(chairSeat, chairBack, chairStem, chairFoot);

  // Wall Bookshelf flush against North Wall
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.3), darkWoodMat);
  shelf.position.set(0, 1.85, -0.84);
  studyGroup.add(shelf);
  for (let b = 0; b < 6; b++) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.26 + (b % 3) * 0.05, 0.2),
      new THREE.MeshStandardMaterial({
        color: [0x2d6a4f, 0xd4a373, 0xc86d3b, 0x457b9d, 0x6b705c, 0x9c6644][b],
        roughness: 0.85,
      })
    );
    book.position.set(-0.68 + b * 0.16, 2.02, -0.82);
    studyGroup.add(book);
  }
  houseGroup.add(studyGroup);

  const deskLampLight = new THREE.PointLight(0xffcf82, 0.9, 6.5, 2);
  deskLampLight.position.set(-7.6, 1.75, -4.3);
  scene.add(deskLampLight);

  // --- INTERIOR STATION B: KAMAR TIDUR (Bedroom Zone, x: -3.7, z: -3.85) ---
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-3.7, 0.32, -3.85);

  // Woven Jute Rug (offset +0.024 Y above floorboards to avoid Z-fighting)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.024, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.95 })
  );
  rug.position.set(0, 0.015, 0.35);
  rug.receiveShadow = true;
  bedGroup.add(rug);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.32, 2.2), woodMat);
  bedFrame.position.set(0, 0.22, 0);
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.05, 0.14), darkWoodMat);
  headboard.position.set(0, 0.62, -1.08);
  headboard.castShadow = true;
  bedGroup.add(headboard);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.26, 2.04),
    new THREE.MeshStandardMaterial({ color: 0xf7f4ec, roughness: 0.92 })
  );
  mattress.position.set(0, 0.48, 0.02);
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  const duvet = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.16, 1.38),
    new THREE.MeshStandardMaterial({ color: 0x5f856c, roughness: 0.9 })
  );
  duvet.position.set(0, 0.58, 0.36);
  duvet.castShadow = true;
  bedGroup.add(duvet);

  const pillowL = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.16, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xefe7d8, roughness: 0.9 })
  );
  pillowL.position.set(-0.46, 0.66, -0.68);
  const pillowR = pillowL.clone();
  pillowR.position.x = 0.46;
  const throwPillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.32),
    new THREE.MeshStandardMaterial({ color: 0xc86d3b, roughness: 0.88 })
  );
  throwPillow.position.set(0, 0.68, -0.45);
  bedGroup.add(pillowL, pillowR, throwPillow);

  // Nightstand + Warm Globe Lamp
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.56), darkWoodMat);
  nightstand.position.set(-1.42, 0.26, -0.78);
  nightstand.castShadow = true;
  const bedLampMat = new THREE.MeshStandardMaterial({
    color: 0xffe9be,
    emissive: 0xffb85c,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  lampEmissives.push(bedLampMat);
  const bedGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), bedLampMat);
  bedGlobe.position.set(-1.42, 0.68, -0.78);
  bedGroup.add(nightstand, bedGlobe);

  houseGroup.add(bedGroup);

  const bedLampLight = new THREE.PointLight(0xffb968, 0.8, 6.0, 2);
  bedLampLight.position.set(-5.1, 1.3, -4.6);
  scene.add(bedLampLight);

  // --- INTERIOR STATION C: DAPUR (Kitchen Zone, x: -8.2, z: 1.3) ---
  const kitchenGroup = new THREE.Group();
  kitchenGroup.position.set(-8.2, 0.32, 1.3);

  const counterBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.86, 0.92),
    new THREE.MeshStandardMaterial({ color: 0xede6d9, roughness: 0.84 })
  );
  counterBody.position.y = 0.43;
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  kitchenGroup.add(counterBody);

  const butcherBlock = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.1, 0.98), woodMat);
  butcherBlock.position.y = 0.9;
  butcherBlock.castShadow = true;
  butcherBlock.receiveShadow = true;
  kitchenGroup.add(butcherBlock);

  // Stove Plate + Flame Ring + Copper Stew Pot
  const stovePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.04, 0.64),
    new THREE.MeshStandardMaterial({ color: 0x2a2f2c, roughness: 0.35, metalness: 0.7 })
  );
  stovePlate.position.set(0.55, 0.97, 0);
  kitchenGroup.add(stovePlate);

  const stoveFlame = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.03, 6, 14),
    new THREE.MeshStandardMaterial({
      color: 0xff8c2b,
      emissive: 0xff6a00,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    })
  );
  stoveFlame.rotation.x = Math.PI / 2;
  stoveFlame.position.set(0.55, 1.0, 0);
  stoveFlame.visible = false;
  kitchenGroup.add(stoveFlame);

  const potMat = new THREE.MeshStandardMaterial({
    color: 0xc97442,
    roughness: 0.26,
    metalness: 0.78,
  });
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 12), potMat);
  potBody.position.set(0.55, 1.12, 0);
  potBody.castShadow = true;
  const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 12), potMat);
  potLid.position.set(0.55, 1.24, 0);
  kitchenGroup.add(potBody, potLid);

  // Cutting board + fresh veggies from the adjacent garden!
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), darkWoodMat);
  board.position.set(-0.22, 0.97, 0.04);
  const veggie1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.35 })
  );
  veggie1.position.set(-0.3, 1.04, 0.02);
  const veggie2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.18, 7),
    new THREE.MeshStandardMaterial({ color: 0xe87a24, roughness: 0.55 })
  );
  veggie2.rotation.z = Math.PI / 2.2;
  veggie2.position.set(-0.14, 1.02, 0.06);
  kitchenGroup.add(board, veggie1, veggie2);

  // Sink + curved faucet
  const sinkBasin = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.05, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xadb5bd, roughness: 0.25, metalness: 0.8 })
  );
  sinkBasin.position.set(-0.92, 0.94, -0.02);
  const faucet = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 12, Math.PI), brassMat);
  faucet.position.set(-0.92, 1.12, -0.2);
  kitchenGroup.add(sinkBasin, faucet);

  // Kitchen spice shelf on West wall
  const spiceShelf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 1.6), darkWoodMat);
  spiceShelf.position.set(-1.58, 1.8, 0);
  kitchenGroup.add(spiceShelf);
  for (let j = 0; j < 4; j++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8), ceramicMat);
    jar.position.set(-1.56, 1.92, -0.52 + j * 0.35);
    kitchenGroup.add(jar);
  }
  houseGroup.add(kitchenGroup);

  // Porch Warm Lantern (right by the doorway facing the Garden)
  const porchLanternMat = new THREE.MeshStandardMaterial({
    color: 0xffefbe,
    emissive: 0xffb44c,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  lampEmissives.push(porchLanternMat);
  const porchLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.24, 6), porchLanternMat);
  porchLantern.position.set(-1.42, 2.75, -0.55);
  houseGroup.add(porchLantern);
  const porchLampLight = new THREE.PointLight(0xffb85c, 1.0, 8.0, 2);
  porchLampLight.position.set(-1.1, 2.6, -0.55);
  scene.add(porchLampLight);

  // --- Interactive Portfolio Landmarks (distinct 3D silhouettes + glowing ground beacon rings!) ---
  const landmarks: LandmarkVisual[] = [];

  // 1. Profil Saya — Orang-orangan Sawah (Garden Scarecrow beside front porch & stepping-stone path)
  const profilePos = new THREE.Vector3(-2.15, 0, 3.8);
  const { group: profileLandmark, swayPart: scarecrowSway } = createProfileScarecrow(
    textures,
    woodMat,
    darkWoodMat,
    stoneMat
  );
  profileLandmark.position.copy(profilePos);
  profileLandmark.rotation.y = 0.36;
  const profileBeacon = makeBeaconRing(0x2d6a4f, 0.96);
  profileLandmark.add(profileBeacon.haloMesh, profileBeacon.ringMesh);
  scene.add(profileLandmark);
  landmarks.push({
    panelId: 'profile',
    group: profileLandmark,
    swayPart: scarecrowSway,
    ringMesh: profileBeacon.ringMesh,
    ringMat: profileBeacon.ringMat,
    haloMesh: profileBeacon.haloMesh,
    haloMat: profileBeacon.haloMat,
    phase: 0.0,
    baseY: profilePos.y,
  });

  // =========================================================================
  // 4. KEBUN (Adjacent Highland Garden — East/Right Zone, x: 2.2..11.4)
  // =========================================================================
  const gardenGroup = new THREE.Group();
  scene.add(gardenGroup);

  // Timber Garden Entrance Pergola / Archway facing the House Porch!
  const pergola = new THREE.Group();
  pergola.position.set(2.35, 0, 0.05);
  for (const pz of [-1.25, 1.25]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.85, 0.22), darkWoodMat);
    p.position.set(0, 1.425, pz);
    p.castShadow = true;
    pergola.add(p);
  }
  const topArch = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 3.15), woodMat);
  topArch.position.set(0, 2.85, 0);
  topArch.castShadow = true;
  pergola.add(topArch);
  for (let slat = -3; slat <= 3; slat++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.1), darkWoodMat);
    beam.position.set(0, 2.98, slat * 0.44);
    pergola.add(beam);
  }
  // Climbing vines over pergola
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b7d3c, roughness: 0.85 });
  for (let v = 0; v < 7; v++) {
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), vineMat);
    leaf.position.set((v % 2 === 0 ? 0.22 : -0.22), 2.96, -1.25 + v * 0.42);
    pergola.add(leaf);
  }
  const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), porchLanternMat);
  lanternBulb.position.set(0, 2.55, 0);
  pergola.add(lanternBulb);
  gardenGroup.add(pergola);

  const gardenLanternLight = new THREE.PointLight(0xffca7a, 0.9, 8.5, 2);
  gardenLanternLight.position.set(2.35, 2.45, 0.05);
  scene.add(gardenLanternLight);

  // Low rustic timber border fencing around the Garden perimeter
  const fencePosts: Array<[number, number]> = [
    [2.35, -4.6], [4.7, -4.6], [7.1, -4.6], [9.5, -4.6], [11.6, -4.6],
    [11.6, -2.2], [11.6, 0.2], [11.6, 2.5], [11.6, 4.7],
    [9.5, 4.7], [7.1, 4.7], [4.7, 4.7], [2.35, 4.7],
  ];
  for (let i = 0; i < fencePosts.length; i++) {
    const [fx, fz] = fencePosts[i];
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.16), darkWoodMat);
    post.position.set(fx, 0.425, fz);
    post.castShadow = true;
    gardenGroup.add(post);

    if (i < fencePosts.length - 1) {
      const [nx, nz] = fencePosts[i + 1];
      const len = Math.hypot(nx - fx, nz - fz);
      const midX = (fx + nx) / 2;
      const midZ = (fz + nz) / 2;
      const angle = Math.atan2(nx - fx, nz - fz);
      for (const ry of [0.32, 0.64]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, len), woodMat);
        rail.position.set(midX, ry, midZ);
        rail.rotation.y = angle;
        rail.castShadow = true;
        gardenGroup.add(rail);
      }
    }
  }

  // 6 Raised Cedar Garden Beds with Dynamic Multi-Stage Crops
  const plotVisuals: PlotVisual[] = [];
  for (const plot of initialPlots) {
    const bed = new THREE.Group();
    bed.position.set(plot.x, 0, plot.z);

    // Timber raised frame (4 sides + 4 corner posts)
    const frameF = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.42, 0.14), woodMat);
    frameF.position.set(0, 0.21, 0.72);
    frameF.castShadow = true;
    frameF.receiveShadow = true;
    const frameB = frameF.clone();
    frameB.position.z = -0.72;
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 1.56), woodMat);
    frameL.position.set(-0.98, 0.21, 0);
    frameL.castShadow = true;
    const frameR = frameL.clone();
    frameR.position.x = 0.98;
    bed.add(frameF, frameB, frameL, frameR);

    for (const cx of [-0.98, 0.98]) {
      for (const cz of [-0.72, 0.72]) {
        const corner = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.18), darkWoodMat);
        corner.position.set(cx, 0.24, cz);
        bed.add(corner);
      }
    }

    // Dynamic Soil Surface (darkens when watered!)
    const soilMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.soilMap,
      bumpMap: textures.soilBump,
      bumpScale: 0.05,
      roughness: 0.92,
      metalness: 0.0,
    });
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.34, 1.34), soilMat);
    soil.position.set(0, 0.21, 0);
    soil.receiveShadow = true;
    bed.add(soil);

    // Procedural Crop Cluster
    const { plantGroup, bloomGroup } = createCropCluster(plot.crop);
    plantGroup.position.y = 0.38;
    bloomGroup.position.y = 0.38;
    bed.add(plantGroup, bloomGroup);
    swayingFoliage.push(plantGroup, bloomGroup);

    gardenGroup.add(bed);
    plotVisuals.push({
      id: plot.id,
      crop: plot.crop,
      soilMat,
      plantGroup,
      bloomGroup,
    });

    // Click proxy for individual raised garden bed
    const plotProxy = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.1, 1.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    plotProxy.position.set(plot.x, 0.55, plot.z);
    scene.add(plotProxy);
    interactables.push({
      id: `plot-${plot.id}`,
      kind: 'plot',
      plotId: plot.id,
      labelId: plot.labelId,
      labelEn: plot.labelEn,
      anchorPos: new THREE.Vector3(plot.x, 1.35, plot.z),
      proxy: plotProxy,
    });
  }

  // Garden Watering Well (North-East Garden Corner, x: 10.55, z: -3.7)
  const wellGroup = new THREE.Group();
  wellGroup.position.set(10.55, 0, -3.7);
  const wellRing = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.85, 10), stoneMat);
  wellRing.position.y = 0.425;
  wellRing.castShadow = true;
  wellRing.receiveShadow = true;
  const wellWater = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b9ab2, roughness: 0.15, metalness: 0.25 })
  );
  wellWater.rotation.x = -Math.PI / 2;
  wellWater.position.y = 0.72;
  const postA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.12), darkWoodMat);
  postA.position.set(-0.62, 1.45, 0);
  const postB = postA.clone();
  postB.position.x = 0.62;
  const wellRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.85), roofMat);
  wellRoofL.position.set(0, 2.22, -0.32);
  wellRoofL.rotation.x = -0.45;
  const wellRoofR = wellRoofL.clone();
  wellRoofR.position.z = 0.32;
  wellRoofR.rotation.x = 0.45;
  wellGroup.add(wellRing, wellWater, postA, postB, wellRoofL, wellRoofR);
  gardenGroup.add(wellGroup);

  // Garden Compost & Organic Fertilizer Corner (South-East Garden Corner, x: 10.55, z: 3.4)
  const compostGroup = new THREE.Group();
  compostGroup.position.set(10.55, 0, 3.4);
  const bin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 1.15), darkWoodMat);
  bin.position.y = 0.425;
  bin.castShadow = true;
  const compostMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0x4b331f, roughness: 0.95 })
  );
  compostMound.scale.set(1.1, 0.45, 0.95);
  compostMound.position.y = 0.82;
  const sack1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0xc29e6d, roughness: 0.9 })
  );
  sack1.position.set(-0.98, 0.325, 0.2);
  sack1.castShadow = true;
  const sack2 = sack1.clone();
  sack2.position.set(-1.12, 0.28, -0.25);
  sack2.scale.set(0.85, 0.85, 0.85);
  compostGroup.add(bin, compostMound, sack1, sack2);
  gardenGroup.add(compostGroup);

  // 2. Showcase Karya — Studio Portfolio Gallery Easel (open lawn between House & Garden)
  const showcasePos = new THREE.Vector3(0.42, 0, -2.55);
  const showcaseLandmark = createShowcaseEasel(
    textures,
    woodMat,
    darkWoodMat,
    roofMat,
    stoneMat,
    brassMat,
    lampEmissives
  );
  showcaseLandmark.position.copy(showcasePos);
  showcaseLandmark.rotation.y = 0.14;
  const showcaseBeacon = makeBeaconRing(0xc86d3b, 1.15);
  showcaseLandmark.add(showcaseBeacon.haloMesh, showcaseBeacon.ringMesh);
  scene.add(showcaseLandmark);
  landmarks.push({
    panelId: 'showcase',
    group: showcaseLandmark,
    swayPart: null,
    ringMesh: showcaseBeacon.ringMesh,
    ringMat: showcaseBeacon.ringMat,
    haloMesh: showcaseBeacon.haloMesh,
    haloMat: showcaseBeacon.haloMat,
    phase: 1.9,
    baseY: showcasePos.y,
  });

  // 3. Jejak Saya — Highland Milestone Trail Post (beside garden entrance path)
  const journeyPos = new THREE.Vector3(2.0, 0, 3.55);
  const journeyLandmark = createJourneyMilestone(
    textures,
    woodMat,
    darkWoodMat,
    stoneMat,
    brassMat
  );
  journeyLandmark.position.copy(journeyPos);
  journeyLandmark.rotation.y = -0.22;
  const journeyBeacon = makeBeaconRing(0x3a6ea5, 0.88);
  journeyLandmark.add(journeyBeacon.haloMesh, journeyBeacon.ringMesh);
  scene.add(journeyLandmark);
  landmarks.push({
    panelId: 'journey',
    group: journeyLandmark,
    swayPart: null,
    ringMesh: journeyBeacon.ringMesh,
    ringMat: journeyBeacon.ringMat,
    haloMesh: journeyBeacon.haloMesh,
    haloMat: journeyBeacon.haloMat,
    phase: 3.7,
    baseY: journeyPos.y,
  });

  // =========================================================================
  // 5. COZY MEADOW POND & NATURAL PERIMETER GROVE (Zero floating box!)
  // =========================================================================
  const pondGroup = new THREE.Group();
  pondGroup.position.set(-10.5, 0.04, 9.8);
  const pondWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.6, 0.06, 18),
    new THREE.MeshStandardMaterial({
      color: 0x4f9da6,
      roughness: 0.14,
      metalness: 0.22,
    })
  );
  pondWater.scale.set(1.15, 1, 0.82);
  pondGroup.add(pondWater);

  // Stones & lily pads around pond
  for (let r = 0; r < 14; r++) {
    const a = (r / 14) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (r % 3) * 0.1, 0), stoneMat);
    rock.scale.set(1.2, 0.65, 1.0);
    rock.position.set(Math.cos(a) * 3.15, 0.12, Math.sin(a) * 2.28);
    rock.castShadow = true;
    pondGroup.add(rock);
  }
  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x4a8f49, roughness: 0.6 });
  for (const [lx, lz] of [[-0.8, 0.4], [0.9, -0.5], [0.2, 0.8]]) {
    const lily = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 10), lilyMat);
    lily.position.set(lx, 0.055, lz);
    pondGroup.add(lily);
  }
  scene.add(pondGroup);

  // Perimeter Highland Trees (composite 3-5 part trees placed around outer meadow)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.9 });
  const pineCanopyMat = new THREE.MeshStandardMaterial({ color: 0x2e6440, roughness: 0.84 });
  const pineAccentMat = new THREE.MeshStandardMaterial({ color: 0x3b784e, roughness: 0.84 });
  const leafCanopyMat = new THREE.MeshStandardMaterial({ color: 0x4d8b46, roughness: 0.82 });
  const leafAccentMat = new THREE.MeshStandardMaterial({ color: 0x6ca352, roughness: 0.82 });

  const treeSpecs: Array<[number, number, 'pine' | 'broadleaf', number]> = [
    [-16.5, -12.5, 'pine', 1.15],
    [-12.0, -14.8, 'broadleaf', 1.05],
    [-6.2, -13.5, 'pine', 1.25],
    [0.5, -14.2, 'broadleaf', 1.1],
    [7.2, -13.6, 'pine', 1.2],
    [13.8, -11.5, 'pine', 1.05],
    [17.2, -6.2, 'broadleaf', 1.15],
    [18.0, 1.5, 'pine', 1.25],
    [16.8, 8.8, 'broadleaf', 1.0],
    [11.2, 13.5, 'pine', 1.15],
    [4.6, 14.5, 'broadleaf', 0.95],
    [-4.2, 14.2, 'pine', 1.1],
    [-16.2, 5.2, 'broadleaf', 1.15],
    [-17.4, -3.5, 'pine', 1.22],
    [-15.0, -9.2, 'broadleaf', 0.92],
    [15.6, -1.8, 'pine', 0.96],
  ];

  for (const [tx, tz, kind, sc] of treeSpecs) {
    const tree = createTreePrototype(
      kind,
      trunkMat,
      kind === 'pine' ? pineCanopyMat : leafCanopyMat,
      kind === 'pine' ? pineAccentMat : leafAccentMat
    );
    const gy = groundHeightAt(tx, tz);
    tree.position.set(tx, gy, tz);
    tree.scale.setScalar(sc);
    tree.rotation.y = (tx * 0.7 + tz * 0.3) % (Math.PI * 2);
    scene.add(tree);
    swayingFoliage.push(tree);
  }

  // Instanced Grass Tufts & Wildflowers (> 60 instances using InstancedMesh!)
  const tuftGeo = new THREE.ConeGeometry(0.12, 0.36, 4);
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
  const tuftCount = 96;
  const tuftMesh = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const tuftPalette = [0x5d9448, 0x70a856, 0x85b864, 0xf2d479, 0xeb9b78];
  let placed = 0;
  for (let i = 0; i < 240 && placed < tuftCount; i++) {
    const angle = i * 2.39996;
    const radius = 10.5 + (i % 15) * 1.15;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    // Skip house/garden interior
    if (x > -11 && x < 12 && z > -6 && z < 6) continue;
    const y = groundHeightAt(x, z);
    const sc = 0.85 + (i % 5) * 0.08;
    dummy.position.set(x, y + 0.15 * sc, z);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.y = angle;
    dummy.updateMatrix();
    tuftMesh.setMatrixAt(placed, dummy.matrix);
    tuftMesh.setColorAt(placed, cTmp.setHex(tuftPalette[i % tuftPalette.length]));
    placed++;
  }
  tuftMesh.count = placed;
  tuftMesh.instanceMatrix.needsUpdate = true;
  if (tuftMesh.instanceColor) tuftMesh.instanceColor.needsUpdate = true;
  tuftMesh.computeBoundingSphere();
  scene.add(tuftMesh);

  // Stylized Drifting Highland Clouds
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf5, roughness: 0.95 });
  const cloudCoords: Array<[number, number, number, number]> = [
    [-18, 15.5, -16, 1.1],
    [8, 17.0, -20, 1.3],
    [22, 14.5, -6, 0.95],
    [-6, 16.5, 18, 1.15],
  ];
  for (const [cx, cy, cz, sc] of cloudCoords) {
    const cg = new THREE.Group();
    const parts: Array<[number, number, number, number]> = [
      [0, 0, 0, 1.4],
      [1.2, -0.15, 0.2, 1.05],
      [-1.15, -0.2, -0.15, 1.0],
      [0.4, 0.35, -0.2, 0.95],
    ];
    for (const [px, py, pz, pr] of parts) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 1), cloudMat);
      puff.scale.set(1.2, 0.68, 0.95);
      puff.position.set(px, py, pz);
      cg.add(puff);
    }
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(sc);
    scene.add(cg);
    clouds.push(cg);
  }

  // =========================================================================
  // 6. PLAYABLE CHARACTER AVATAR & POOLED PARTICLES
  // =========================================================================
  const avatar = createAvatar(textures);
  avatar.root.position.set(0.3, 0, 2.6);
  scene.add(avatar.root);

  const particles = createParticlePool(scene, 220);

  // =========================================================================
  // 7. INTERACTIVE RAYCAST PROXIES (5 Activity Stations + 3 Portfolio Signposts)
  // =========================================================================
  const addActivityProxy = (
    activityId: ActivityId,
    labelId: string,
    labelEn: string,
    pos: THREE.Vector3,
    size: [number, number, number],
    anchorY: number
  ) => {
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.position.copy(pos);
    scene.add(proxy);
    interactables.push({
      id: `act-${activityId}`,
      kind: 'activity',
      activityId,
      labelId,
      labelEn,
      anchorPos: new THREE.Vector3(pos.x, anchorY, pos.z),
      proxy,
    });
  };

  addActivityProxy('study', 'Meja Belajar', 'Study Desk', new THREE.Vector3(-8.3, 1.1, -4.1), [2.3, 1.8, 1.6], 2.25);
  addActivityProxy('sleep', 'Kamar Tidur', 'Bedroom', new THREE.Vector3(-3.7, 0.9, -3.8), [2.3, 1.4, 2.3], 2.15);
  addActivityProxy('cook', 'Dapur Masak', 'Kitchen', new THREE.Vector3(-8.2, 1.1, 1.3), [2.6, 1.7, 1.4], 2.25);
  addActivityProxy('water', 'Sumur · Siram', 'Well · Water', new THREE.Vector3(10.55, 1.2, -3.7), [1.9, 2.3, 1.9], 2.65);
  addActivityProxy('fertilize', 'Kompos · Pupuk', 'Compost · Fertilize', new THREE.Vector3(10.55, 0.8, 3.4), [2.2, 1.5, 1.9], 1.85);

  const addPanelProxy = (
    panelId: 'profile' | 'showcase' | 'journey',
    labelId: string,
    labelEn: string,
    pos: THREE.Vector3,
    boxSize: [number, number, number],
    anchorY: number
  ) => {
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(boxSize[0], boxSize[1], boxSize[2]),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.position.set(pos.x, boxSize[1] * 0.5, pos.z);
    scene.add(proxy);
    interactables.push({
      id: `panel-${panelId}`,
      kind: 'panel',
      panelId,
      labelId,
      labelEn,
      anchorPos: new THREE.Vector3(pos.x, anchorY, pos.z),
      proxy,
    });
  };

  addPanelProxy('profile', 'Profil Saya', 'My Profile', profilePos, [1.85, 2.6, 1.35], 3.38);
  addPanelProxy('showcase', 'Showcase Karya', 'Work Showcase', showcasePos, [2.05, 2.55, 1.45], 3.28);
  addPanelProxy('journey', 'Jejak Saya', 'My Journey', journeyPos, [1.55, 2.4, 1.35], 2.98);

  return {
    groundMesh,
    roofGroup,
    roofBaseY,
    roofMaterials: [roofMat, roofTrimMat],
    stoveFlame,
    deskLampLight,
    bedLampLight,
    porchLampLight,
    gardenLanternLight,
    lampEmissives,
    clouds,
    swayingFoliage,
    plotVisuals,
    landmarks,
    avatar,
    interactables,
    particles,
    dispose: () => {
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else if (m.material) {
            m.material.dispose();
          }
        }
      });
    },
  };
}
