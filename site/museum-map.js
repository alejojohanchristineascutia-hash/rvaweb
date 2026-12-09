import { sculptureLocation, sculptureName } from "./garden-sculpture.js";
import { exhibitWall, gardenExhibits } from "./garden-exhibits.js";
import { moonGateLocation } from "./museum-config.js?v=moon-gate";

const ink = {
  paper: "#efdfbb", edge: "#e2c58a", wall: "#694c32",
  tile: "#a98c5c", lawn: "#294b40", water: "#397875", path: "#bda77b",
};

export function drawMuseumMap(canvas, layout, floor, visitor, compact = false) {
  const { hallX, hallZ, atriumX, atriumSouth, stairHalf, stairTop, stairBottom,
    gardenStair, width, wings, columnRows } = layout;
  const galleries = wings.filter(wing => wing.floor === floor);
  const bounds = floor
    ? { x: Math.max(...galleries.map(wing => hallX + wing.depth)) + 4, top: -34, bottom: 20 }
    : { x: 51, top: -58, bottom: 58 };
  const view = canvas.getBoundingClientRect();
  if (!view.width || !view.height) return [];
  const resolution = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(view.width * resolution);
  canvas.height = Math.round(view.height * resolution);
  const ctx = canvas.getContext("2d");
  const scale = compact ? view.width / 43 :
    Math.min((view.width - 14) / (2 * bounds.x), (view.height - 14) / (bounds.bottom - bounds.top));
  const centerX = view.width / 2 - (compact ? visitor.x * scale : 0);
  const centerZ = compact ? visitor.z : (bounds.top + bounds.bottom) / 2;
  const offsetZ = view.height / 2 - centerZ * scale;
  const destinations = [];
  function destination(id, name, x, z, width, height) {
    destinations.push({ id, name, left: centerX + x * scale, top: offsetZ + z * scale,
      width: width * scale, height: height * scale });
  }
  ctx.setTransform(scale * resolution, 0, 0, scale * resolution,
    centerX * resolution, offsetZ * resolution);

  function rect(x, z, w, h, fill, stroke) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, z, w, h);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = .32;
      ctx.strokeRect(x, z, w, h);
    }
  }
  function line(x, z, endX, endZ, color, weight = .28) {
    ctx.beginPath();
    ctx.moveTo(x, z);
    ctx.lineTo(endX, endZ);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function circle(x, z, radius, color, border) {
    ctx.beginPath();
    ctx.arc(x, z, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = .27;
      ctx.stroke();
    }
  }
  function label(text, x, z, maxWidth, color = "#f8edcf", size = 11) {
    if (compact) return;
    const pixels = Math.min(size, Math.max(9, view.width / 46));
    ctx.font = `600 ${pixels / scale}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(text, x, z, maxWidth);
  }
  function tiles(x, z, w, h) {
    rect(x, z, w, h, ink.paper);
    for (let column = 2.3; column < w; column += 2.3) {
      line(x + column, z, x + column, z + h, "#aa8b5c58", .10);
    }
    for (let row = 2.3; row < h; row += 2.3) {
      line(x, z + row, x + w, z + row, "#aa8b5c58", .10);
    }
  }
  function stair(x, half, start, end) {
    rect(x - half, start, half * 2, end - start, "#c7a776", ink.wall);
    for (let tread = start + .65; tread < end; tread += .65) {
      line(x - half, tread, x + half, tread, "#795d3c", .15);
    }
    const middle = (start + end) / 2;
    line(x, middle + 2.2, x, middle - 2.1, "#3c3023", .30);
    line(x, middle - 2.1, x - .9, middle - 1.1, "#3c3023", .30);
    line(x, middle - 2.1, x + .9, middle - 1.1, "#3c3023", .30);
  }

  if (floor === 0) {
    // Campus landmarks follow buildEnvironment's world positions.
    rect(-48, -54, 96, 108, ink.lawn, "#587461");
    rect(-15.55, 16.98, 31.1, 27.4, "#a38c62", "#c1a679");
    rect(-3.6, 17.3, 7.2, 36.7, ink.path);
    rect(-4.2, -47, 8.4, 32, ink.path);
    rect(-17, -26.175, 34, 6.15, ink.path);
    rect(-17.5, -44.4, 35, 6.6, ink.path);
    for (const side of [-1, 1]) {
      rect(side * 12 - 2, -43.4, 4, 22.4, ink.path);
      rect(side * 5.7 - 1.9, -25.35, 3.8, 10.9, ink.path);
      rect(side * 42 - 2.8, -32.5, 5.6, 65, "#77674e");
      for (const [x, z, radius] of [[9.8,20.9,1.6],[17.3,24.3,2],[19.8,41.5,2.2],
        [11.8,44.6,1.6],[23.2,28.8,2],[16.8,-19.8,1.7],[23.2,-27.7,2.2],
        [20.9,-44.1,2],[13.8,-46,1.9],[23.6,-48.7,2.2]]) {
        circle(side * x, z, radius, "#3c6852", "#80a16c");
        circle(side * x - .35, z - .35, radius * .62, "#537e5a");
      }
    }
    rect(-6.75, -36.8, 13.5, 9.4, ink.edge, ink.wall);
    rect(-6.05, -36.1, 12.1, 8, ink.water);
    for (const radius of [.85, 1.45, 2.05]) circle(0, -32.1, radius, ink.water, "#acd1b3");
    rect(13.42, -39.55, 6.16, 5.49, "#506d6a", ink.edge);
    rect(15.39, -34.14, 2.22, .43, ink.path);
    circle(14.65, -32.65, .47, "#dfc890", ink.edge);
    label("Reflecting pool", 0, -38.8, 23);
    rect(21.9, -44, 7.2, 8.8, ink.edge, ink.wall);
    label("Weather Station", 25.5, -33.5, 23);
    label("Front Plaza", 0, 38.5, 28, "#29231a", 13);
    label("Rear Garden", 0, -23.1, 23, "#29231a", 13);
    destination("front-plaza", "Front Plaza", -15.55, 17.3, 31.1, 36.7);
    const { x: moonX, z: moonZ } = moonGateLocation;
    rect(moonX + 1, moonZ + 3.2, 20, 3.6, ink.path);
    rect(moonX - 7, moonZ - 6, 14, 13, ink.path, ink.edge);
    for (const [offset, radius] of [[-3.56, 1.05], [4.13, .6]]) {
      circle(moonX + offset, moonZ, radius, "#efdfbb", ink.edge);
    }
    label("Moon Gate", moonX, moonZ - 3.8, 13, "#29231a", 13);
    destination("moon-gate", "Moon Gate", moonX - 7, moonZ - 6, 14, 13);
    destination("rear-garden", "Rear Garden", -17, -26.175, 34, 6.15);
    destination("pool", "Reflecting pool", -7.5, -40.5, 15, 13.1);
    rect(sculptureLocation.x - 7.5, sculptureLocation.z - 1.15, 15, 2.3, "#427a72", ink.edge);
    label(sculptureName, sculptureLocation.x, sculptureLocation.z + 4.1, 20);
    destination("garden-sculpture", `${sculptureName} sculpture`, sculptureLocation.x - 9, sculptureLocation.z - 2.5, 18, 9);
    label("Garden exhibits", gardenExhibits.x, gardenExhibits.z, 26);
    destination("garden-exhibits", "Garden exhibits", gardenExhibits.x - 13, gardenExhibits.z - 3, 26, 6);
    label("Credits", exhibitWall.creditsX - 2, exhibitWall.z, 13);
    label("Met instruments", exhibitWall.instrumentsX + 2, exhibitWall.z, 17);
    destination("garden-credits", "Contributor wall", exhibitWall.creditsX - 9, exhibitWall.z - 4, 14, 8);
    destination("garden-instruments", "Meteorology showcase", exhibitWall.instrumentsX - 5, exhibitWall.z - 4, 12, 8);
    destination("weather-station", "Weather Station", 21.5, -44.5, 8.5, 11.5);
  } else {
    tiles(6, gardenStair.top, 10, -hallZ - gardenStair.top);
    stair(gardenStair.x, gardenStair.half, gardenStair.bottom, gardenStair.top);
    label("Garden stairs", gardenStair.x + 10.5, -25, 18);
    destination("garden-stairs", "Garden stairs", gardenStair.x - gardenStair.half,
      gardenStair.bottom, 18, gardenStair.top - gardenStair.bottom);
  }

  tiles(-hallX, -hallZ, hallX * 2, hallZ * 2);
  if (floor) {
    rect(-atriumX, stairTop, atriumX * 2, atriumSouth - stairTop, "#294036", "#7c8f74");
    label("Open to lobby", 0, 5.8, 18, "#e9dfbe");
  } else {
    tiles(-7.2, hallZ, 14.4, 5.7);
    for (const x of [-5, -2.5, 2.5, 5]) circle(x, hallZ + 4.25, .51, "#8b6c44", ink.wall);
    label("Entrance", 0, hallZ + 7, 18, "#312819");
  }
  stair(0, stairHalf, stairTop, stairBottom);
  label(floor ? "Second Floor" : "Grand Lobby", 0, 11.2, 24, "#352919", 13);
  const lobbyStart = floor ? atriumSouth : stairBottom;
  destination(floor ? "second-floor" : "lobby", floor ? "Second Floor" : "Grand Lobby",
    -hallX, lobbyStart, hallX * 2, hallZ - lobbyStart);
  destination(floor ? "upper-landing" : "lower-landing", "Grand Staircase",
    -stairHalf, stairTop, stairHalf * 2, stairBottom - stairTop);
  for (const side of [-1, 1]) {
    for (const z of columnRows) {
      if (side > 0 && z === -.25) continue;
      circle(side * (atriumX + .17), z, .57, "#91724a", ink.wall);
    }
    const gateX = side * hallX;
    let unpainted = -hallZ;
    for (const wing of galleries.filter(wing => wing.side === side).sort((a, b) => a.z - b.z)) {
      const front = wing.z - width / 2;
      const back = wing.z + width / 2;
      const endX = gateX + side * wing.depth;
      const left = Math.min(endX, gateX);
      tiles(left, front, wing.depth, width);
      const panel = `#${wing.panel.toString(16).padStart(6, "0")}`;
      rect(left + .7, front + .65, wing.depth - 1.4, width - 1.3, panel);
      for (const z of [front, back]) line(gateX, z, endX, z, ink.wall, .46);
      line(endX, front, endX, back, ink.wall, .46);
      line(gateX, unpainted, gateX, wing.z - 1.65, ink.wall, .48);
      unpainted = wing.z + 1.65;
      label(wing.name, gateX + side * wing.depth / 2, wing.z, wing.depth - 1.5, "#fff4d8", 13);
      destination(wing.index, wing.name, left, front, wing.depth, width);
    }
    line(gateX, unpainted, gateX, hallZ, ink.wall, .48);
  }
  for (const [z, openings] of [[-hallZ, floor ? [[11.05, 14.05]] : [[-7.5, -3.9], [3.9, 7.5]]],
    [hallZ, floor ? [] : [[-3.4, 3.4]]]]) {
    let edge = -hallX;
    for (const [from, to] of openings) {
      line(edge, z, from, z, ink.wall, .48);
      edge = to;
    }
    line(edge, z, hallX, z, ink.wall, .48);
  }

  if (visitor.floor === floor) {
    const x = compact ? visitor.x : Math.max(-bounds.x + 3, Math.min(bounds.x - 3, visitor.x));
    const z = compact ? visitor.z : Math.max(bounds.top + 3, Math.min(bounds.bottom - 3, visitor.z));
    const radius = (compact ? 4 : 7) / scale;
    circle(x, z, radius * 1.45, "#0d382ba8");
    circle(x, z, radius, "#9bf5dc", "#17493e");
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(-visitor.yaw);
    ctx.beginPath();
    ctx.moveTo(0, -radius * .65);
    ctx.lineTo(-radius * .43, radius * .37);
    ctx.lineTo(radius * .43, radius * .37);
    ctx.closePath();
    ctx.fillStyle = "#17493e";
    ctx.fill();
    ctx.restore();
  }
  return destinations;
}
