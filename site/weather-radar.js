const canvasWidth = 440;
const canvasHeight = 290;
const radius = 109;
const centerX = 155;
const centerY = 145;
const range = 60;
const sliceNorth = 12;
const palette = [
  [60, "#ff79ad"], [50, "#f76558"], [40, "#f8bf4d"],
  [30, "#6ad176"], [20, "#22978c"], [10, "#245c9c"]
];
const cells = [
  { east: -19, north: 17, width: 9, depth: 7, peak: 49, top: 7 },
  { east: 5, north: 12, width: 8, depth: 7, peak: 64, top: 12 },
  { east: 25, north: 5, width: 11, depth: 7, peak: 48, top: 8 }
];
export const radarProducts = {
  reflectivity: { title: "LOW-LEVEL REFLECTIVITY", unit: "dBZ", colors: palette,
    description: "See where the storm echoes are strongest. Brighter colors mark stronger returns." },
  velocity: { title: "RADIAL VELOCITY", unit: "m/s", colors: [
    [14, "#ff805f"], [5, "#f3b36c"], [0, "#f2e9c5"], [-5, "#88cdd0"], [-25, "#3976b6"],
  ], description: "See motion toward the radar (blue) or away from it (orange). This shows only motion along the radar beam." },
  rainfall: { title: "ONE-HOUR RAINFALL ESTIMATE", unit: "mm", colors: [
    [60, "#f18ee0"], [35, "#dc7759"], [20, "#efbf5f"], [10, "#68cda0"], [2, "#3a76ad"],
  ], description: "Compare how much rain each area might collect in an hour in this simulated storm." },
};

function reflectivity(east, north, altitude) {
  return Math.max(...cells.map(cell => {
    const horizontal = ((east - cell.east) / cell.width) ** 2 +
      ((north - cell.north) / cell.depth) ** 2;
    return cell.peak - 7 * horizontal - 50 * (altitude / cell.top) ** 2;
  }));
}

function line(ctx, x0, y0, x1, y1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function frame(ctx, title) {
  ctx.fillStyle = "#0a1822";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = "#dcefe8";
  ctx.font = "bold 17px system-ui";
  ctx.fillText(title, 18, 23);
  ctx.font = "13px system-ui";
}

function plot(ctx, left, top, width, height, sample, colors = palette) {
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const value = sample(x + 1, y + 1);
      const band = colors.find(([threshold]) => value >= threshold);
      if (!band) continue;
      ctx.fillStyle = band[1];
      ctx.fillRect(left + x, top + y, 2, 2);
    }
  }
}

function planDisplay(ctx, mode) {
  const product = radarProducts[mode];
  frame(ctx, product.title);
  const km = range / radius;
  plot(ctx, centerX - radius, centerY - radius, radius * 2, radius * 2, (x, y) => {
    const east = (x - radius) * km;
    const north = (radius - y) * km;
    const distance = Math.hypot(east, north);
    if (distance > range) return -Infinity;
    const echo = reflectivity(east, north, 1);
    if (mode === "velocity") return echo >= 10 ? (18 * east - 9 * north) / Math.max(1, distance) : -Infinity;
    if (mode === "rainfall") return Math.min(95, (10 ** (echo / 10) / 200) ** .625);
    return echo;
  }, product.colors);
  ctx.strokeStyle = "#7aa5b57d";
  for (const fraction of [1 / 3, 2 / 3, 1]) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * fraction, 0, 2 * Math.PI);
    ctx.stroke();
  }
  line(ctx, centerX - radius, centerY, centerX + radius, centerY);
  line(ctx, centerX, centerY - radius, centerX, centerY + radius);

  const cutY = centerY - sliceNorth / km;
  const margin = Math.sqrt(radius ** 2 - (centerY - cutY) ** 2);
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = "#e3edfa";
  line(ctx, centerX - margin, cutY, centerX + margin, cutY);
  ctx.setLineDash([]);
  ctx.fillStyle = "#e3edfa";
  ctx.fillText("A", centerX - margin - 16, cutY + 4);
  ctx.fillText("B", centerX + margin + 6, cutY + 4);
  ctx.fillText("N", centerX - 5, centerY - radius + 15);
  ctx.fillText("20 km per ring", 18, 276);

  ctx.fillText(product.unit, 328, 66);
  for (const [i, [threshold, color]] of product.colors.entries()) {
    const y = 78 + i * 21;
    ctx.fillStyle = color;
    ctx.fillRect(329, y, 29, 15);
    ctx.fillStyle = "#e3edfa";
    ctx.fillText(threshold, 366, y + 12);
  }
  ctx.fillText("Simulated storm", 304, 276);
}

function sectionDisplay(ctx) {
  frame(ctx, "A–B VERTICAL CROSS SECTION");
  const left = 56, top = 51, width = 356, height = 174;
  const extent = Math.sqrt(range ** 2 - sliceNorth ** 2);
  plot(ctx, left, top, width, height, (x, y) =>
    reflectivity((2 * x / width - 1) * extent, sliceNorth, 12 * (1 - y / height)));
  ctx.strokeStyle = "#7aa5b57d";
  ctx.fillStyle = "#e3edfa";
  for (let altitude = 0; altitude <= 12; altitude += 3) {
    const y = top + height * (1 - altitude / 12);
    line(ctx, left, y, left + width, y);
    ctx.fillText(altitude, 29, y + 4);
  }
  ctx.strokeRect(left, top, width, height);
  ctx.fillText("km", 18, 39);
  ctx.fillText("A · West", left, 246);
  ctx.fillText("B · East", left + width - 44, 246);
  ctx.fillText("Reflectivity in dBZ", left, 276);
}

export function createWeatherRadar(plan, section) {
  const background = document.createElement("canvas");
  background.width = canvasWidth;
  background.height = canvasHeight;
  sectionDisplay(section.getContext("2d"));
  const ctx = plan.getContext("2d");
  let product;
  let lastFrame;

  function update(seconds, reduced = false) {
    const frameNumber = reduced ? -1 : Math.floor(seconds * 9);
    if (frameNumber === lastFrame) return false;
    lastFrame = frameNumber;
    ctx.drawImage(background, 0, 0);
    if (!reduced) {
      const angle = frameNumber * (2 * Math.PI / 54);
      ctx.fillStyle = "#98e3c629";
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, angle - .20, angle);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c0f1ddbb";
      line(ctx, centerX, centerY, centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle));
    }
    return true;
  }

  function setProduct(mode) {
    if (mode === product || !Object.hasOwn(radarProducts, mode)) return;
    product = mode;
    planDisplay(background.getContext("2d"), mode);
    lastFrame = undefined;
    update(0, true);
  }

  setProduct("reflectivity");
  return { update, setProduct };
}
