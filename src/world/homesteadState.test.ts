import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialHomesteadState,
  detectZone,
  queueActivity,
  stepHomestead,
  computeGardenHealth,
  resolveCollision,
  applyActivityEffects,
} from './homesteadState';

test('zone detection distinguishes adjacent house, connecting path, and garden', () => {
  assert.equal(detectZone(-5.5, -1.5), 'house');
  assert.equal(detectZone(0.3, 1.5), 'path');
  assert.equal(detectZone(6.5, 0.5), 'garden');
  assert.equal(detectZone(0, 15), 'meadow');
});

test('watering and fertilizing increase soil moisture, nutrients, and crop growth stage', () => {
  let state = createInitialHomesteadState();
  const before = computeGardenHealth(state.plots);

  state = applyActivityEffects(state, 'water');
  const afterWater = computeGardenHealth(state.plots);
  assert.ok(afterWater.avgMoisture > before.avgMoisture);
  assert.ok(afterWater.avgGrowth > before.avgGrowth);
  assert.equal(state.waterCount, 1);

  state = applyActivityEffects(state, 'fertilize');
  const afterFert = computeGardenHealth(state.plots);
  assert.ok(afterFert.avgNutrients > afterWater.avgNutrients);
  assert.ok(afterFert.avgGrowth > afterWater.avgGrowth);
  assert.equal(state.fertilizeCount, 1);

  // Repeated care brings plots to blooming stage
  state = applyActivityEffects(state, 'fertilize');
  const finalHealth = computeGardenHealth(state.plots);
  assert.ok(finalHealth.bloomingCount > 0);
});

test('house activities study, cook, and sleep update vitals accurately', () => {
  let state = createInitialHomesteadState();
  state = { ...state, energy: 50, focus: 40, mood: 50 };

  const afterStudy = applyActivityEffects(state, 'study');
  assert.equal(afterStudy.focus, 58);
  assert.equal(afterStudy.energy, 42);

  const afterSleep = applyActivityEffects(afterStudy, 'sleep');
  assert.equal(afterSleep.energy, 74);
  assert.equal(afterSleep.mood, 60);

  const afterCook = applyActivityEffects(afterSleep, 'cook');
  assert.equal(afterCook.mood, 78);
  assert.equal(afterCook.energy, 88);
});

test('queuing an activity walks the character to the station and completes it', () => {
  let state = createInitialHomesteadState();
  state = queueActivity(state, 'water');
  assert.equal(state.pendingActivity, 'water');

  // Simulate walking + activity execution
  for (let i = 0; i < 240; i++) {
    state = stepHomestead(state, 0.05);
  }

  assert.equal(state.activeActivity, null);
  assert.equal(state.pendingActivity, null);
  assert.equal(state.waterCount, 1);
  assert.equal(state.zone, 'garden');
});

test('collision clamping blocks walking through the house north wall and world boundary', () => {
  const wallHit = resolveCollision(-6.0, -5.2, -6.0, -4.4);
  assert.equal(wallHit.z, -4.4);

  const edgeHit = resolveCollision(99, 0, 19, 0);
  assert.equal(edgeHit.x, 20);
});

test('watering and fertilizing stand at a garden bed edge facing straight toward the plants', () => {
  for (const act of ['water', 'fertilize'] as const) {
    let state = createInitialHomesteadState();
    state = queueActivity(state, act);
    assert.notEqual(state.selectedPlotId, null);
    const plot = state.plots[state.selectedPlotId!];

    // Step until activity starts
    for (let i = 0; i < 120 && state.activeActivity !== act; i++) {
      state = stepHomestead(state, 0.05);
    }
    assert.equal(state.activeActivity, act);

    // Character stands right at the edge of the targeted plot and faces directly into it
    const toPlotX = plot.x - state.playerX;
    const toPlotZ = plot.z - state.playerZ;
    const dist = Math.hypot(toPlotX, toPlotZ);
    assert.ok(dist > 0.9 && dist < 1.5, `Expected edge distance ~1.25, got ${dist}`);
    const dot = (Math.sin(state.playerYaw) * toPlotX + Math.cos(state.playerYaw) * toPlotZ) / dist;
    assert.ok(dot > 0.99, `Expected avatar to face directly into plants, dot=${dot}`);
  }
});

