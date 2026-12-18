// SPDX-License-Identifier: Apache-2.0
// Features describe the construction sequence. All coordinates are local to the part.
const feature =
  (op) =>
  (name, shape, params, placement = {}) => ({
    name,
    op,
    shape,
    params,
    ...placement,
  });
export const base = feature("base");
export const join = feature("join");
export const cut = feature("cut");

// Scale all time references together, including contact windows and waypoints.
export function retime(motion, seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) throw new RangeError("Expected a positive cycle time");
  const at = (time) => (time * seconds) / motion.duration;
  return {
    ...motion,
    duration: seconds,
    tracks: motion.tracks.map((track) => ({
      ...track,
      keys: track.keys.map(([t, v]) => [at(t), v]),
    })),
    waypoints: motion.waypoints.map((point) => ({ ...point, t: at(point.t) })),
    grips: motion.grips.map((grip) => ({ ...grip, from: at(grip.from), to: at(grip.to) })),
  };
}
