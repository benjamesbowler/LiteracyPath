// Public world navigation only: no question, response, or progress inputs.
export function campaignRouteBreadcrumbs(start, route, spacing = 1.25, limit = 32) {
  const points = [];
  let previous = start, remaining = spacing;
  for (const next of route) {
    const distance = Math.hypot(next.x - previous.x, next.z - previous.z);
    if (distance > 0) {
      while (remaining <= distance && points.length < limit) {
        const fraction = remaining / distance;
        points.push({ x: previous.x + (next.x - previous.x) * fraction, z: previous.z + (next.z - previous.z) * fraction });
        remaining += spacing;
      }
      remaining -= distance;
    }
    previous = next;
    if (points.length === limit) break;
  }
  return points;
}

export function campaignDiscoveryTargets(layout, state = {}) {
  return layout.discoveries.filter(item => item.kind !== 'carry' || !(state.discoveredIds || []).includes(item.id)).map(item => {
    const delivering = item.kind === 'carry' && state.carrying === item.id;
    return { id: item.id, kind: 'discovery', objectKind: item.itemKind,
      label: delivering ? `Bring ${item.itemTitle} to the entrance` : item.kind === 'carry' ? `Find the ${item.itemTitle}` : item.title,
      action: item.kind === 'operate' ? 'operate' : delivering ? 'place' : 'pickup',
      point: delivering ? item.destination : item.source };
  });
}

// While walking to a selected mission, passing a different Pal must not
// replace the child's chosen activity. Ordinary exploration still uses proximity.
export function campaignHelpMissionId(snapshot) {
  const route = snapshot.navigation;
  if (route?.kind === 'mission') return route.arrived ? route.id : null;
  if (route?.kind === 'discovery' && snapshot.worldInteraction?.id === route.id) return null;
  return snapshot.nearMissionId;
}

// If the HUD covers a beacon, keep a keyboard focus stop near the HUD.
// Pointer taps outside the physical target must still reach the world.
export function campaignMissionMarkerPositions(missions, bounds, blocked) {
  const visible = missions.filter(item => item.visible);
  const roomy = placeMissionTargets(visible, bounds, blocked, 38);
  if (roomy.length === visible.length && roomy.every(item => !item.displaced)) return roomy;

  // A Pal below a second beacon can crowd it against the objective. Give the
  // upper target space first, then try 56px controls with a 2px gap. Never
  // sacrifice a usable tap or change the order of keyboard navigation.
  const topFirst = [...visible].sort((a, b) => a.y - b.y);
  const compact = placeMissionTargets(topFirst, bounds, blocked, 29, true);
  const byId = new Map(compact.map(item => [item.missionId, item]));
  if (compact.length !== visible.length
    || roomy.some(item => !item.displaced && byId.get(item.missionId)?.displaced)
    || compact.filter(item => !item.displaced).length <= roomy.filter(item => !item.displaced).length) return roomy;
  return visible.map(item => ({ ...byId.get(item.missionId), compact: true }));
}

function placeMissionTargets(missions, bounds, blocked, padding, compact = false) {
  const occupied = blocked.filter(box => box.right > box.left && box.bottom > box.top);
  const result = [];
  for (const [index, marker] of missions.entries()) {
    const left = padding, right = bounds.width - padding, top = padding, bottom = bounds.height - padding;
    if (right < left || bottom < top) break;
    // Split the overlap between neighbouring beacons on short screens.
    // Test centres against expanded bounds so fractional projections that
    // touch an edge stay clear after floating-point arithmetic.
    const next = missions[index + 1];
    const lift = compact && next && Math.abs(next.x - marker.x) < 2 * padding
      ? Math.max(0, padding - (next.y - marker.y) / 2) : 0;
    const x = Math.max(left, Math.min(marker.x, right));
    const y = Math.max(top, Math.min(marker.y - lift, bottom));
    const clear = (cx, cy) => !occupied.some(box =>
      cx > box.left - padding && cx < box.right + padding &&
      cy > box.top - padding && cy < box.bottom + padding);
    let best = clear(x, y) ? { x, y } : null;
    if (!best) {
      // The nearest free point lies on an edge or a corner of an obstruction.
      const xs = [x, left, right], ys = [y, top, bottom];
      for (const box of occupied) {
        xs.push(box.left - padding, box.right + padding);
        ys.push(box.top - padding, box.bottom + padding);
      }
      let distance = Infinity;
      for (const cx of xs) for (const cy of ys) {
        if (cx < left || cx > right || cy < top || cy > bottom) continue;
        const squared = (cx - x) ** 2 + (cy - y) ** 2;
        if (squared < distance && clear(cx, cy)) { best = { x: cx, y: cy }; distance = squared; }
      }
    }
    if (!best) continue; // Places still lists the mission on a crowded screen.
    const displaced = Math.hypot(marker.x - best.x, marker.y - best.y) > 26;
    result.push(displaced ? { ...marker, ...best, displaced } : { ...marker, ...best });
    occupied.push({ left: best.x - padding, right: best.x + padding, top: best.y - padding, bottom: best.y + padding });
  }
  return result;
}

// Optional objects yield space to mission targets and actual HUD rectangles.
// Returning the original coordinates prevents a cue from pointing at another prop.
export function campaignUnobscuredDiscoveries(discoveries, missions, bounds, blocked = []) {
  const kept = [];
  for (const cue of discoveries) {
    if (!cue.visible || cue.x < 36 || cue.x > bounds.width - 36 || cue.y < 100 || cue.y > bounds.height - 100) continue;
    if (blocked.some(box => cue.x + 34 > box.left && cue.x - 34 < box.right && cue.y + 34 > box.top && cue.y - 34 < box.bottom)) continue;
    if ([...missions.filter(item => item.visible), ...kept].some(item => Math.hypot(item.x - cue.x, item.y - cue.y) < 82)) continue;
    kept.push(cue);
  }
  return kept;
}
