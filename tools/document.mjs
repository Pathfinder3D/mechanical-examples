// SPDX-License-Identifier: Apache-2.0
// Write the editable files used by the examples. No geometry processing is required.
import { createHash } from "node:crypto";

// Repeatable IDs make output diffs useful. References use names in the source.
function stableId(...path) {
  const bytes = createHash("sha256").update(JSON.stringify(path)).digest();
  bytes[6] = (bytes[6] & 15) | 0x80;
  bytes[8] = (bytes[8] & 63) | 0x80;
  const h = bytes.toString("hex");
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20, 32)].join("-");
}

function referenceList(scope, rows) {
  const ids = new Map();
  for (const { name } of rows) {
    if (!name || ids.has(name)) throw new Error("Missing or duplicate name in " + scope + ": " + name);
    ids.set(name, stableId(scope, name));
  }
  return (name) => {
    if (!ids.has(name)) throw new Error("Unknown reference in " + scope + ": " + name);
    return ids.get(name);
  };
}

// Millimetres, degrees and seconds become integer µm, millidegrees and ms.
function milli(value) {
  if (!Number.isFinite(value)) throw new TypeError("Expected a finite measurement");
  return Math.round(value * 1000);
}

const vector = (values = [0, 0, 0]) => values.map(milli);

function jointOf(part, lookup) {
  const joint = part.joint;
  if (!joint) return { kind: "fixed" };
  const { min, max, value, couple } = joint;
  if (value < min || value > max) throw new RangeError(part.name + " starts outside its joint limits");
  const result = { ...joint, min: milli(min), max: milli(max), value: milli(value) };
  if (couple)
    result.couple = {
      body: lookup(couple.body),
      ratio: milli(couple.ratio),
      offset: milli(couple.offset),
    };
  return result;
}

function featureOf(feature, id, lookup) {
  const params = {};
  for (const [key, value] of Object.entries(feature.params)) {
    params[key] = key === "points" ? value.map(vector) : milli(value);
  }
  const out = { ...feature, id, params, at: vector(feature.at), rot: vector(feature.rot) };
  if (feature.mount) out.mount = lookup(feature.mount);
  if (feature.pattern) out.pattern = { ...feature.pattern, step: vector(feature.pattern.step) };
  return out;
}

function movementOf(motion, designId, body) {
  const pointId = referenceList(designId + "/point", motion.points);
  const targetId = referenceList(designId + "/target", motion.targets);
  const point = (p, id) => ({
    ...p,
    id,
    body: body(p.body),
    at: vector(p.at),
    ...(p.base && { base: body(p.base) }),
  });
  const duration = milli(motion.duration);
  const tracks = motion.tracks.map((track) => {
    let previous = -1;
    const keys = track.keys.map(([seconds, value]) => {
      const t = milli(seconds);
      if (t <= previous || t > duration) throw new Error("Check key times on " + track.body);
      previous = t;
      return { t, value: milli(value) };
    });
    return { ...track, mode: "keys", body: body(track.body), keys };
  });
  const waypoints = motion.waypoints.map(({ name, t, on }) => ({
    id: stableId(designId, "waypoint", name),
    name,
    t: milli(t),
    ...(on && { on: { target: targetId(on.target), at: vector(on.at) } }),
  }));
  const grips = motion.grips.map((g) => ({
    id: stableId(designId, "grip", g.name),
    name: g.name,
    object: body(g.object),
    pads: g.pads.map(pointId),
    from: milli(g.from),
    to: milli(g.to),
    friction: milli(g.friction),
    pad: milli(g.pad),
    force: milli(g.force),
  }));
  const { ground } = motion;
  return {
    duration,
    loop: motion.loop,
    tracks,
    waypoints,
    grips,
    drives: motion.drives.map((d) => ({ ...d, body: body(d.body) })),
    points: motion.points.map((p) => point(p, pointId(p.name))),
    targets: motion.targets.map((p) => point(p, targetId(p.name))),
    trace: { body: body(motion.trace.body), at: vector(motion.trace.at) },
    payload: motion.payload,
    ...(ground && {
      ground: { ...ground, friction: milli(ground.friction), rolling: milli(ground.rolling) },
    }),
  };
}

function spatialDesign(model) {
  const id = stableId(model.name);
  const lookup = referenceList(id + "/part", model.parts);
  const bodies = model.parts.map((part) => {
    const partId = lookup(part.name);
    return {
      ...part,
      id: partId,
      parent: part.parent ? lookup(part.parent) : null,
      joint: jointOf(part, lookup),
      at: vector(part.at),
      rot: vector(part.rot),
      features: part.features.map((f, i) => featureOf(f, stableId(partId, i, f.name), lookup)),
    };
  });
  const design = { id, name: model.name, bodies, nodes: [], members: [] };
  if (model.loops)
    design.loops = model.loops.map((loop) => ({
      id: stableId(id, "loop", loop.name),
      name: loop.name,
      a: lookup(loop.a),
      b: lookup(loop.b),
      at: vector(loop.at),
      to: vector(loop.to),
    }));
  if (model.motion) design.motion = movementOf(model.motion, id, lookup);
  return design;
}

// The planar arm example opens in the assembly editor, which uses a separate format.
function planarAssembly({ name, sketch, thickness, assembly }) {
  const id = stableId(name);
  return {
    id,
    sketch: {
      id: stableId(id, "sketch"),
      nearBore: stableId(id, "near"),
      farBore: stableId(id, "far"),
      origin: vector(sketch.origin),
      direction: sketch.direction,
      spacing: milli(sketch.spacing),
      width: milli(sketch.width),
      bore: milli(sketch.bore),
    },
    pad: { id: stableId(id, "pad"), depth: milli(thickness) },
    assembly: { joint: null, a: vector(assembly.a), b: vector(assembly.b), post: vector(assembly.post) },
  };
}

export function documentFor(model) {
  const planar = Boolean(model.sketch);
  const state = planar ? planarAssembly(model) : spatialDesign(model);
  const metadata = planar
    ? { schema: "pathfinder3d/assembly@2", units: "um" }
    : { schema: "pathfinder3d/design@1", units: "um", angles: "mdeg" };
  const content = { ...metadata, history: { states: [state], cursor: 0 } };
  const sha256 = createHash("sha256").update(JSON.stringify(content)).digest("hex");
  return { ...content, sha256 };
}
