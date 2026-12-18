// SPDX-License-Identifier: Apache-2.0
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { examples } from "../examples/index.mjs";
import { documentFor } from "../tools/document.mjs";

function build(name, options) {
  const output = documentFor(examples.get(name)(options));
  // Check the same bytes a reader obtains after parsing the JSON file.
  const { sha256, ...content } = JSON.parse(JSON.stringify(output));
  assert.equal(sha256, createHash("sha256").update(JSON.stringify(content)).digest("hex"));
  assert.equal(content.history.cursor, 0);
  assert.equal(content.history.states.length, 1);
  assert.equal(content.units, "um");
  assert.equal(
    content.schema,
    name === "pick-and-place" ? "pathfinder3d/assembly@2" : "pathfinder3d/design@1",
  );
  return content.history.states[0];
}

function checkParts({ bodies, loops = [] }) {
  const byId = new Map(bodies.map((part) => [part.id, part]));
  assert.equal(byId.size, bodies.length);
  const featureIds = new Set();
  for (const part of bodies) {
    const ancestors = new Set([part.id]);
    for (let parent = part.parent; parent !== null; parent = byId.get(parent).parent) {
      assert.ok(byId.has(parent), part.name + " needs a parent");
      assert.ok(!ancestors.has(parent), part.name + " has a cyclic parent chain");
      ancestors.add(parent);
    }
    if (part.joint.couple) assert.ok(byId.has(part.joint.couple.body));
    assert.equal(part.features[0].op, "base");
    for (const f of part.features) {
      assert.ok(!featureIds.has(f.id));
      featureIds.add(f.id);
      if (f.mount) assert.ok(byId.has(f.mount));
    }
  }
  for (const { a, b } of loops) {
    assert.ok(byId.has(a) && byId.has(b));
    assert.notEqual(a, b);
  }
  return byId;
}

function checkMotion(motion, parts) {
  const { tracks, drives, points, targets, waypoints, grips, trace, duration } = motion;
  for (const ref of [...drives, ...points, ...targets, trace]) {
    assert.ok(parts.has(ref.body));
    if (ref.base) assert.ok(parts.has(ref.base));
  }
  for (const { body, keys } of tracks) {
    const { name, joint } = parts.get(body);
    assert.equal(keys[0].t, 0, name);
    assert.equal(keys.at(-1).t, duration, name);
    let last = -1;
    for (const { t, value } of keys) {
      assert.ok(t > last, name + " keyframes must be strictly ordered");
      assert.ok(value >= joint.min && value <= joint.max, name + " exceeds travel");
      last = t;
    }
  }
  for (const { t, on } of waypoints) {
    assert.ok(t >= 0 && t <= duration);
    if (on) assert.ok(targets.some((target) => target.id === on.target));
  }
  for (const { object, pads, from, to } of grips) {
    assert.ok(parts.has(object));
    assert.ok(from >= 0 && to > from && to <= duration);
    for (const pad of pads) assert.ok(points.some((point) => point.id === pad));
  }
}

const designs = {
  "profiled-link": { parts: 1, features: 3 },
  "linear-stage": { parts: 9, features: 34 },
  "six-axis-robot": { parts: 27, features: 75, tracks: 9, duration: 17000 },
  "humanoid-hand": { parts: 35, features: 81, tracks: 19, duration: 17000 },
  excavator: { parts: 15, features: 57, loops: 4, tracks: 4, duration: 29000 },
  hexapod: { parts: 57, features: 258, loops: 2, tracks: 24, duration: 4000 },
};

for (const [name, expected] of Object.entries(designs)) {
  test(name + " has reproducible geometry and valid references", () => {
    const state = build(name);
    assert.deepEqual(state, build(name));
    const parts = checkParts(state);
    assert.equal(parts.size, expected.parts);
    assert.equal(state.bodies.flatMap((p) => p.features).length, expected.features);
    assert.equal(state.loops?.length, expected.loops);
    assert.equal(state.motion?.duration, expected.duration);
    assert.equal(state.motion?.tracks.length, expected.tracks);
    if (state.motion) checkMotion(state.motion, parts);
  });
}

test("the arm begins with a loose link and two bore references", () => {
  const arm = build("pick-and-place");
  assert.deepEqual(arm, build("pick-and-place"));
  assert.equal(arm.assembly.joint, null);
  assert.notEqual(arm.sketch.nearBore, arm.sketch.farBore);
  assert.equal(arm.pad.depth, 4000);
  assert.equal(arm.sketch.spacing, 60000);
  assert.equal(build("pick-and-place", { spacingMm: 68 }).sketch.spacing, 68000);
});

test("dimensions, loads and contact forces use the file units", () => {
  const [plate, ...bores] = build("profiled-link", { thicknessMm: 5, boreMm: 6.4 }).bodies[0].features;
  assert.equal(plate.params.height, 5000);
  for (const bore of bores) {
    assert.equal(bore.params.height, 7000);
    assert.equal(bore.params.diameter, 6400);
  }
  const stage = build("linear-stage", { carriageMm: -12 });
  assert.equal(stage.bodies.find((p) => p.joint.kind === "slide").joint.value, -12000);
  assert.equal(build("six-axis-robot", { payloadGrams: 125 }).motion.payload, 125);
  const hand = build("humanoid-hand", { padForceN: 6 });
  assert.equal(hand.motion.grips[0].force, 6000);
  assert.equal(hand.motion.grips[0].pads.length, 6);
  assert.equal(build("humanoid-hand").motion.grips[0].force, 8000);
});

test("slowing a cycle preserves poses and moves all time references", () => {
  for (const name of ["excavator", "hexapod"]) {
    const first = build(name).motion;
    const slow = build(name, { cycleSeconds: (first.duration * 2) / 1000 }).motion;
    first.duration *= 2;
    for (const track of first.tracks) for (const key of track.keys) key.t *= 2;
    for (const waypoint of first.waypoints) waypoint.t *= 2;
    for (const grip of first.grips) {
      grip.from *= 2;
      grip.to *= 2;
    }
    assert.deepEqual(slow, first);
  }
});

test("invalid dimensions, names, references and key times fail early", () => {
  assert.throws(() => build("profiled-link", { boreMm: 12 }), RangeError);
  assert.throws(() => build("linear-stage", { carriageMm: 36 }), RangeError);
  assert.throws(() => build("hexapod", { cycleSeconds: 0 }), RangeError);
  const stage = examples.get("linear-stage")();
  stage.parts[1].parent = "Missing";
  assert.throws(() => documentFor(stage), /Unknown reference/);
  stage.parts[1].name = stage.parts[0].name;
  assert.throws(() => documentFor(stage), /duplicate name/);
  const robot = examples.get("six-axis-robot")();
  robot.motion.tracks[0].keys[1][0] = 0;
  assert.throws(() => documentFor(robot), /key times/);
});
