export type ZoneId = 'house' | 'garden' | 'path' | 'meadow';
export type ActivityId = 'study' | 'sleep' | 'cook' | 'water' | 'fertilize';
export type TimeOfDay = 'morning' | 'golden' | 'evening';
export type CameraPreset = 'overview' | 'house' | 'garden' | 'follow';
export type CropType = 'tomato' | 'strawberry' | 'lettuce' | 'sunflower' | 'lavender' | 'chili';
export type GrowthStage = 'seedling' | 'sprout' | 'growing' | 'blooming';

export interface GardenPlotState {
  id: number;
  crop: CropType;
  labelId: string;
  labelEn: string;
  x: number;
  z: number;
  moisture: number;   // 0 - 100
  nutrients: number;  // 0 - 100
  growth: number;     // 0 - 100
  stage: GrowthStage;
}

export interface ActivityDefinition {
  id: ActivityId;
  zone: 'house' | 'garden';
  labelId: string;
  labelEn: string;
  actionId: string;
  actionEn: string;
  targetX: number;
  targetZ: number;
  facingYaw: number;
  duration: number;
  cameraPreset: 'house' | 'garden';
}

export interface WorldBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ActivityLogEntry {
  id: number;
  activity: ActivityId;
  textId: string;
  textEn: string;
}

export interface HomesteadState {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  moveTargetX: number | null;
  moveTargetZ: number | null;
  targetFacingYaw: number | null;
  pendingActivity: ActivityId | null;
  activeActivity: ActivityId | null;
  activityTimer: number;
  activityDuration: number;
  selectedPlotId: number | null;
  zone: ZoneId;
  energy: number; // 0 - 100
  focus: number;  // 0 - 100
  mood: number;   // 0 - 100
  waterCount: number;
  fertilizeCount: number;
  houseTasksCompleted: number;
  plots: GardenPlotState[];
  timeOfDay: TimeOfDay;
  lastLog: ActivityLogEntry | null;
  nextLogId: number;
}

export const WORLD_LIMIT = 20;

export const HOUSE_BOUNDS: WorldBox = {
  minX: -10.2,
  maxX: -1.6,
  minZ: -5.4,
  maxZ: 2.2,
};

export const GARDEN_BOUNDS: WorldBox = {
  minX: 2.2,
  maxX: 11.4,
  minZ: -4.8,
  maxZ: 4.8,
};

// Solid collision boxes (house back/west walls, garden raised beds, well, pond)
// Leaves open doorway on the East/South-East side of the house connecting directly to the Garden!
export const SOLID_OBSTACLES: WorldBox[] = [
  // House North wall
  { minX: -10.4, maxX: -1.4, minZ: -5.7, maxZ: -5.05 },
  // House West wall
  { minX: -10.4, maxX: -9.75, minZ: -5.7, maxZ: 2.3 },
  // House East wall north segment (doorway open at z: -0.4 to 1.8)
  { minX: -2.05, maxX: -1.4, minZ: -5.7, maxZ: -0.6 },
  // Bed furniture footprint
  { minX: -5.1, maxX: -2.4, minZ: -4.9, maxZ: -2.9 },
  // Study desk footprint
  { minX: -9.5, maxX: -7.1, minZ: -4.9, maxZ: -3.5 },
  // Kitchen counter footprint
  { minX: -9.5, maxX: -6.8, minZ: 0.7, maxZ: 2.0 },
  // Garden water well
  { minX: 9.7, maxX: 11.4, minZ: -4.6, maxZ: -2.9 },
  // Compost bin
  { minX: 9.8, maxX: 11.4, minZ: 2.6, maxZ: 4.3 },
  // Pond south-west meadow
  { minX: -13.5, maxX: -7.5, minZ: 7.5, maxZ: 12.2 },
];

export const ACTIVITIES: Record<ActivityId, ActivityDefinition> = {
  study: {
    id: 'study',
    zone: 'house',
    labelId: 'Belajar',
    labelEn: 'Study',
    actionId: 'Sedang belajar & riset di meja kerja',
    actionEn: 'Studying & researching at the desk',
    targetX: -8.38,
    targetZ: -2.75,
    facingYaw: Math.PI,
    duration: 2.8,
    cameraPreset: 'house',
  },
  sleep: {
    id: 'sleep',
    zone: 'house',
    labelId: 'Tidur',
    labelEn: 'Sleep',
    actionId: 'Beristirahat di atas kasur kamar tidur',
    actionEn: 'Resting on the bed in the bedroom',
    targetX: -3.7,
    targetZ: -2.55,
    facingYaw: 0,
    duration: 3.0,
    cameraPreset: 'house',
  },
  cook: {
    id: 'cook',
    zone: 'house',
    labelId: 'Masak',
    labelEn: 'Cook',
    actionId: 'Memasak hasil kebun di dapur',
    actionEn: 'Cooking fresh garden produce in the kitchen',
    targetX: -7.65,
    targetZ: 0.42,
    facingYaw: 0,
    duration: 2.6,
    cameraPreset: 'house',
  },
  water: {
    id: 'water',
    zone: 'garden',
    labelId: 'Siram Kebun',
    labelEn: 'Water Garden',
    actionId: 'Menyiram tanaman di bedengan kebun',
    actionEn: 'Watering the garden beds',
    targetX: 6.7,
    targetZ: -1.15,
    facingYaw: Math.PI,
    duration: 2.6,
    cameraPreset: 'garden',
  },
  fertilize: {
    id: 'fertilize',
    zone: 'garden',
    labelId: 'Beri Pupuk',
    labelEn: 'Fertilize',
    actionId: 'Memberi pupuk organik pada tanaman',
    actionEn: 'Applying organic fertilizer to the plants',
    targetX: 9.1,
    targetZ: 1.15,
    facingYaw: 0,
    duration: 2.6,
    cameraPreset: 'garden',
  },
};

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function stageFromGrowth(growth: number): GrowthStage {
  if (growth >= 80) return 'blooming';
  if (growth >= 52) return 'growing';
  if (growth >= 26) return 'sprout';
  return 'seedling';
}

export function detectZone(x: number, z: number): ZoneId {
  if (
    x >= HOUSE_BOUNDS.minX &&
    x <= HOUSE_BOUNDS.maxX &&
    z >= HOUSE_BOUNDS.minZ &&
    z <= HOUSE_BOUNDS.maxZ
  ) {
    return 'house';
  }
  if (
    x >= GARDEN_BOUNDS.minX &&
    x <= GARDEN_BOUNDS.maxX &&
    z >= GARDEN_BOUNDS.minZ &&
    z <= GARDEN_BOUNDS.maxZ
  ) {
    return 'garden';
  }
  if (x >= -2.0 && x <= 2.6 && z >= -1.8 && z <= 4.4) {
    return 'path';
  }
  return 'meadow';
}

export function createInitialPlots(): GardenPlotState[] {
  const configs: Array<{
    crop: CropType;
    labelId: string;
    labelEn: string;
    x: number;
    z: number;
    moisture: number;
    nutrients: number;
    growth: number;
  }> = [
    { crop: 'strawberry', labelId: 'Stroberi Ciwidey', labelEn: 'Ciwidey Strawberry', x: 4.1, z: -2.4, moisture: 48, nutrients: 46, growth: 44 },
    { crop: 'tomato', labelId: 'Tomat Ceri', labelEn: 'Cherry Tomato', x: 6.7, z: -2.4, moisture: 42, nutrients: 40, growth: 38 },
    { crop: 'sunflower', labelId: 'Bunga Matahari', labelEn: 'Sunflower', x: 9.1, z: -2.4, moisture: 55, nutrients: 52, growth: 60 },
    { crop: 'lettuce', labelId: 'Selada Organik', labelEn: 'Organic Lettuce', x: 4.1, z: 2.4, moisture: 46, nutrients: 44, growth: 50 },
    { crop: 'lavender', labelId: 'Lavender', labelEn: 'Lavender', x: 6.7, z: 2.4, moisture: 50, nutrients: 48, growth: 58 },
    { crop: 'chili', labelId: 'Cabai Rawit', labelEn: 'Chili Pepper', x: 9.1, z: 2.4, moisture: 40, nutrients: 38, growth: 35 },
  ];

  return configs.map((c, idx) => ({
    id: idx,
    crop: c.crop,
    labelId: c.labelId,
    labelEn: c.labelEn,
    x: c.x,
    z: c.z,
    moisture: c.moisture,
    nutrients: c.nutrients,
    growth: c.growth,
    stage: stageFromGrowth(c.growth),
  }));
}

export function createInitialHomesteadState(): HomesteadState {
  // Spawn on the open stone courtyard path right between House (left) and Garden (right)
  return {
    playerX: 0.3,
    playerZ: 2.6,
    playerYaw: 0,
    moveTargetX: null,
    moveTargetZ: null,
    targetFacingYaw: null,
    pendingActivity: null,
    activeActivity: null,
    activityTimer: 0,
    activityDuration: 0,
    selectedPlotId: null,
    zone: detectZone(0.3, 2.6),
    energy: 78,
    focus: 66,
    mood: 80,
    waterCount: 0,
    fertilizeCount: 0,
    houseTasksCompleted: 0,
    plots: createInitialPlots(),
    timeOfDay: 'morning',
    lastLog: null,
    nextLogId: 1,
  };
}

export function computeGardenHealth(plots: GardenPlotState[]): {
  avgMoisture: number;
  avgNutrients: number;
  avgGrowth: number;
  bloomingCount: number;
} {
  if (plots.length === 0) {
    return { avgMoisture: 0, avgNutrients: 0, avgGrowth: 0, bloomingCount: 0 };
  }
  let m = 0;
  let n = 0;
  let g = 0;
  let blooming = 0;
  for (const p of plots) {
    m += p.moisture;
    n += p.nutrients;
    g += p.growth;
    if (p.stage === 'blooming') blooming += 1;
  }
  return {
    avgMoisture: Math.round(m / plots.length),
    avgNutrients: Math.round(n / plots.length),
    avgGrowth: Math.round(g / plots.length),
    bloomingCount: blooming,
  };
}

function insideBox(x: number, z: number, box: WorldBox, radius: number): boolean {
  return (
    x + radius > box.minX &&
    x - radius < box.maxX &&
    z + radius > box.minZ &&
    z - radius < box.maxZ
  );
}

export function resolveCollision(
  nextX: number,
  nextZ: number,
  prevX: number,
  prevZ: number,
  radius = 0.45
): { x: number; z: number } {
  let x = clamp(nextX, -WORLD_LIMIT, WORLD_LIMIT);
  let z = clamp(nextZ, -WORLD_LIMIT, WORLD_LIMIT);

  for (const box of SOLID_OBSTACLES) {
    if (insideBox(x, z, box, radius)) {
      const blockedX = insideBox(x, prevZ, box, radius);
      const blockedZ = insideBox(prevX, z, box, radius);
      if (blockedX) x = prevX;
      if (blockedZ) z = prevZ;
      if (!blockedX && !blockedZ) {
        x = prevX;
        z = prevZ;
      }
    }
  }
  return { x, z };
}

export function selectTargetGardenPlot(
  plots: GardenPlotState[],
  activityId: 'water' | 'fertilize',
  preferredPlotId: number | null,
  playerX: number,
  playerZ: number
): GardenPlotState | null {
  if (plots.length === 0) return null;
  if (preferredPlotId !== null) {
    const found = plots.find((p) => p.id === preferredPlotId);
    if (found) return found;
  }
  // Pick the plot most in need of water or fertilizer (tie-broken by proximity)
  let best = plots[0];
  let bestScore = Infinity;
  for (const p of plots) {
    const need = activityId === 'water' ? p.moisture : p.nutrients;
    const dist = Math.hypot(p.x - playerX, p.z - playerZ);
    const score = need + dist * 0.35;
    if (score < bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

export function queueActivity(
  state: HomesteadState,
  activityId: ActivityId,
  plotId: number | null = null
): HomesteadState {
  const def = ACTIVITIES[activityId];
  let targetX = def.targetX;
  let targetZ = def.targetZ;
  let targetFacingYaw = def.facingYaw;
  let resolvedPlotId = plotId;

  if (activityId === 'water' || activityId === 'fertilize') {
    const plot = selectTargetGardenPlot(
      state.plots,
      activityId,
      plotId,
      state.playerX,
      state.playerZ
    );
    if (plot) {
      resolvedPlotId = plot.id;
      // Stand right along the walkway edge of the raised bed, facing directly into the plants
      targetX = plot.x;
      targetZ = plot.z < 0 ? plot.z + 1.25 : plot.z - 1.25;
      targetFacingYaw = Math.atan2(plot.x - targetX, plot.z - targetZ);
    }
  }

  return {
    ...state,
    moveTargetX: targetX,
    moveTargetZ: targetZ,
    targetFacingYaw,
    pendingActivity: activityId,
    activeActivity: null,
    activityTimer: 0,
    activityDuration: def.duration,
    selectedPlotId: resolvedPlotId,
  };
}

export function applyActivityEffects(
  state: HomesteadState,
  activityId: ActivityId
): HomesteadState {
  const nextLogId = state.nextLogId + 1;

  if (activityId === 'water') {
    const plots = state.plots.map((p) => {
      const boost = state.selectedPlotId === null || state.selectedPlotId === p.id ? 34 : 18;
      const growthBoost = state.selectedPlotId === null || state.selectedPlotId === p.id ? 14 : 7;
      const moisture = clamp(p.moisture + boost, 0, 100);
      const growth = clamp(p.growth + growthBoost, 0, 100);
      return { ...p, moisture, growth, stage: stageFromGrowth(growth) };
    });
    return {
      ...state,
      plots,
      energy: clamp(state.energy - 5, 10, 100),
      mood: clamp(state.mood + 6, 0, 100),
      waterCount: state.waterCount + 1,
      nextLogId,
      lastLog: {
        id: state.nextLogId,
        activity: 'water',
        textId: 'Tanaman kebun selesai disiram — tanah lembap & segar.',
        textEn: 'Garden beds watered — soil is moist and fresh.',
      },
    };
  }

  if (activityId === 'fertilize') {
    const plots = state.plots.map((p) => {
      const boost = state.selectedPlotId === null || state.selectedPlotId === p.id ? 36 : 18;
      const growthBoost = state.selectedPlotId === null || state.selectedPlotId === p.id ? 20 : 10;
      const nutrients = clamp(p.nutrients + boost, 0, 100);
      const growth = clamp(p.growth + growthBoost, 0, 100);
      return { ...p, nutrients, growth, stage: stageFromGrowth(growth) };
    });
    return {
      ...state,
      plots,
      energy: clamp(state.energy - 6, 10, 100),
      mood: clamp(state.mood + 8, 0, 100),
      fertilizeCount: state.fertilizeCount + 1,
      nextLogId,
      lastLog: {
        id: state.nextLogId,
        activity: 'fertilize',
        textId: 'Pupuk organik ditaburkan — nutrisi & pertumbuhan tanaman meningkat.',
        textEn: 'Organic fertilizer applied — soil nutrients & crop growth boosted.',
      },
    };
  }

  if (activityId === 'study') {
    return {
      ...state,
      focus: clamp(state.focus + 18, 0, 100),
      energy: clamp(state.energy - 8, 10, 100),
      houseTasksCompleted: state.houseTasksCompleted + 1,
      nextLogId,
      lastLog: {
        id: state.nextLogId,
        activity: 'study',
        textId: 'Sesi belajar & riset di meja kerja selesai — fokus meningkat.',
        textEn: 'Study & research session finished — focus increased.',
      },
    };
  }

  if (activityId === 'sleep') {
    return {
      ...state,
      energy: clamp(state.energy + 32, 0, 100),
      mood: clamp(state.mood + 10, 0, 100),
      focus: clamp(state.focus + 6, 0, 100),
      houseTasksCompleted: state.houseTasksCompleted + 1,
      nextLogId,
      lastLog: {
        id: state.nextLogId,
        activity: 'sleep',
        textId: 'Istirahat di kamar selesai — energi kembali pulih penuh.',
        textEn: 'Rest in bedroom complete — energy restored.',
      },
    };
  }

  // cook
  return {
    ...state,
    mood: clamp(state.mood + 18, 0, 100),
    energy: clamp(state.energy + 14, 0, 100),
    houseTasksCompleted: state.houseTasksCompleted + 1,
    nextLogId,
    lastLog: {
      id: state.nextLogId,
      activity: 'cook',
      textId: 'Masakan hangat dari hasil kebun siap dinikmati!',
      textEn: 'Warm meal made from fresh garden produce is ready!',
    },
  };
}

export function stepHomestead(
  state: HomesteadState,
  dt: number,
  inputX = 0,
  inputZ = 0
): HomesteadState {
  const clampedDt = Math.min(Math.max(dt, 0), 0.05);
  let next = state;

  // Passive gentle soil evaporation & growth when soil is healthy
  const plots = next.plots.map((p) => {
    const moisture = clamp(p.moisture - clampedDt * 0.22, 15, 100);
    const nutrients = clamp(p.nutrients - clampedDt * 0.12, 15, 100);
    const growthDelta = moisture > 55 && nutrients > 55 ? clampedDt * 0.45 : 0;
    const growth = clamp(p.growth + growthDelta, 0, 100);
    return { ...p, moisture, nutrients, growth, stage: stageFromGrowth(growth) };
  });
  next = { ...next, plots };

  const walkSpeed = 6.4;
  const hasManualInput = Math.abs(inputX) > 0.01 || Math.abs(inputZ) > 0.01;

  if (hasManualInput) {
    const len = Math.hypot(inputX, inputZ) || 1;
    const dx = (inputX / len) * walkSpeed * clampedDt;
    const dz = (inputZ / len) * walkSpeed * clampedDt;
    const resolved = resolveCollision(
      next.playerX + dx,
      next.playerZ + dz,
      next.playerX,
      next.playerZ
    );
    const yaw = Math.atan2(dx, dz);
    return {
      ...next,
      playerX: resolved.x,
      playerZ: resolved.z,
      playerYaw: yaw,
      moveTargetX: null,
      moveTargetZ: null,
      pendingActivity: null,
      activeActivity: null,
      activityTimer: 0,
      zone: detectZone(resolved.x, resolved.z),
    };
  }

  // Auto-walk toward queued destination
  if (next.moveTargetX !== null && next.moveTargetZ !== null) {
    const dx = next.moveTargetX - next.playerX;
    const dz = next.moveTargetZ - next.playerZ;
    const dist = Math.hypot(dx, dz);

    if (dist <= 0.25) {
      const arrivedX = next.moveTargetX;
      const arrivedZ = next.moveTargetZ;
      if (next.pendingActivity) {
        const def = ACTIVITIES[next.pendingActivity];
        return {
          ...next,
          playerX: arrivedX,
          playerZ: arrivedZ,
          playerYaw: next.targetFacingYaw ?? def.facingYaw,
          moveTargetX: null,
          moveTargetZ: null,
          targetFacingYaw: null,
          activeActivity: next.pendingActivity,
          pendingActivity: null,
          activityTimer: def.duration,
          activityDuration: def.duration,
          zone: detectZone(arrivedX, arrivedZ),
        };
      }
      return {
        ...next,
        playerX: arrivedX,
        playerZ: arrivedZ,
        moveTargetX: null,
        moveTargetZ: null,
        targetFacingYaw: null,
        zone: detectZone(arrivedX, arrivedZ),
      };
    }

    const step = Math.min(dist, walkSpeed * clampedDt);
    const stepX = (dx / dist) * step;
    const stepZ = (dz / dist) * step;
    // Guided navigation to activity stations smoothly navigates without getting stuck on doorway edges
    const nx = clamp(next.playerX + stepX, -WORLD_LIMIT, WORLD_LIMIT);
    const nz = clamp(next.playerZ + stepZ, -WORLD_LIMIT, WORLD_LIMIT);
    const yaw = Math.atan2(dx, dz);
    return {
      ...next,
      playerX: nx,
      playerZ: nz,
      playerYaw: yaw,
      zone: detectZone(nx, nz),
    };
  }

  // Advance active activity countdown
  if (next.activeActivity) {
    const remaining = next.activityTimer - clampedDt;
    if (remaining <= 0) {
      const completed = applyActivityEffects(next, next.activeActivity);
      return {
        ...completed,
        activeActivity: null,
        activityTimer: 0,
      };
    }
    return {
      ...next,
      activityTimer: remaining,
    };
  }

  return next;
}

export function findNearestActivity(
  x: number,
  z: number,
  maxDist = 3.2
): ActivityId | null {
  let best: ActivityId | null = null;
  let bestDist = maxDist;
  for (const key of Object.keys(ACTIVITIES) as ActivityId[]) {
    const def = ACTIVITIES[key];
    const d = Math.hypot(def.targetX - x, def.targetZ - z);
    if (d < bestDist) {
      bestDist = d;
      best = key;
    }
  }
  return best;
}
