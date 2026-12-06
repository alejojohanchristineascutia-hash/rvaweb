const STEP = 0.75;
const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

class Frontier {
  entries = [];

  add(node) {
    let index = this.entries.length;
    this.entries.push(node);
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.entries[parent].priority <= node.priority) break;
      this.entries[index] = this.entries[parent];
      index = parent;
    }
    this.entries[index] = node;
  }

  take() {
    const first = this.entries[0];
    const last = this.entries.pop();
    if (!this.entries.length) return first;
    let index = 0;
    while (index * 2 + 1 < this.entries.length) {
      let child = index * 2 + 1;
      if (this.entries[child + 1]?.priority < this.entries[child].priority) child++;
      if (this.entries[child].priority >= last.priority) break;
      this.entries[index] = this.entries[child];
      index = child;
    }
    this.entries[index] = last;
    return first;
  }
}

function stepBetween(from, x, z, probe) {
  let point = from;
  // Match the controller's X-then-Z movement and check intermediate positions.
  for (const fraction of [0.5, 1]) {
    const stepX = from.x + (x - from.x) * fraction;
    const stepZ = from.z + (z - from.z) * fraction;
    const alongX = probe(stepX, point.z, point.surface, point.z);
    if (!alongX) return;
    const alongZ = probe(stepX, stepZ, alongX.surface, point.z);
    if (!alongZ) return;
    point = { ...alongZ, x: stepX, z: stepZ };
  }
  return point;
}

export function findWalkingRoute(start, door, probe) {
  const estimate = (x, z) => Math.hypot(door.x - x, door.z - z);
  const frontier = new Frontier();
  const nodes = new Map();
  const first = { ...start, col: 0, row: 0, cost: 0, priority: estimate(start.x, start.z) };
  const key = ({ col, row, surface }) => `${col}/${row}/${surface}`;
  nodes.set(key(first), first);
  frontier.add(first);
  while (frontier.entries.length) {
    const node = frontier.take();
    if (nodes.get(key(node)) !== node) continue;
    if (node.wing?.index === door.index) {
      const route = [];
      for (let point = node; point; point = point.previous) route.push(point);
      return route.reverse();
    }
    for (const [dx, dz] of DIRECTIONS) {
      const col = node.col + dx;
      const row = node.row + dz;
      const x = start.x + col * STEP;
      const z = start.z + row * STEP;
      if (Math.abs(x) > 80 || Math.abs(z) > 58) continue;
      const step = stepBetween(node, x, z, probe);
      if (!step) continue;
      const cost = node.cost + Math.hypot(dx * STEP, dz * STEP, step.y - node.y);
      const candidate = { ...step, col, row, cost, priority: cost + estimate(x, z), previous: node };
      const id = key(candidate);
      if (nodes.has(id) && nodes.get(id).cost <= cost) continue;
      nodes.set(id, candidate);
      frontier.add(candidate);
    }
  }
  return [];
}

export function bindMovementPad(pad, onMove) {
  let pointerId;
  const move = (event) => {
    if (event.pointerId !== pointerId) return;
    const bounds = pad.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    const distance = Math.hypot(x, y);
    const scale = distance < 3 ? 0 : 1 / Math.max(bounds.width * .34, distance);
    const right = x * scale;
    const forward = -y * scale;
    const travel = bounds.width * .26;
    pad.style.setProperty("--stick-x", `${right * travel}px`);
    pad.style.setProperty("--stick-y", `${-forward * travel}px`);
    onMove(right, forward);
  };
  const reset = () => {
    pointerId = undefined;
    pad.style.removeProperty("--stick-x");
    pad.style.removeProperty("--stick-y");
    onMove(0, 0);
  };
  pad.addEventListener("pointerdown", (event) => {
    if (pointerId !== undefined || event.button !== 0) return;
    event.preventDefault();
    pointerId = event.pointerId;
    pad.setPointerCapture(pointerId);
    move(event);
  });
  pad.addEventListener("pointermove", move);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    pad.addEventListener(type, (event) => {
      if (event.pointerId === pointerId) reset();
    });
  }
  return reset;
}
