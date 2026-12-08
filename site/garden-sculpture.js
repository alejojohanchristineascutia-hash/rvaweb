import { cohortYear } from "./museum-config.js";

export const sculptureName = `ID${cohortYear}`;
export const sculptureLocation = { x: 0, z: -51.2 };

// Custom block lettering, with open counters so the garden shows through.
const glyphByCharacter = {
  I: { width: .42, outline: [[0, 0], [.42, 0], [.42, .16], [.30, .16], [.30, .84],
    [.42, .84], [.42, 1], [0, 1], [0, .84], [.12, .84], [.12, .16], [0, .16]] },
  D: { width: .75, outline: [[0, 0], [.45, 0], [.64, .12], [.75, .32], [.75, .68],
    [.64, .88], [.45, 1], [0, 1]], hole: [[.20, .19], [.40, .19], [.55, .33],
    [.55, .67], [.40, .81], [.20, .81]] },
  2: { width: .72, outline: [[0, .76], [.08, .91], [.23, 1], [.51, 1], [.66, .89], [.72, .75],
    [.67, .61], [.55, .47], [.23, .20], [.72, .20], [.72, 0], [0, 0],
    [0, .19], [.43, .59], [.52, .72], [.47, .80], [.26, .80], [.19, .70], [0, .70]] },
  0: { width: .73, outline: [[.16, 0], [.57, 0], [.73, .16], [.73, .84], [.57, 1],
    [.16, 1], [0, .84], [0, .16]], hole: [[.25, .19], [.48, .19], [.53, .24],
    [.53, .76], [.48, .81], [.25, .81], [.20, .76], [.20, .24]] },
  3: { width: .73, outline: [[0, 0], [.55, 0], [.73, .16], [.73, .41], [.64, .50],
    [.73, .59], [.73, .84], [.55, 1], [0, 1], [0, .81], [.48, .81], [.53, .76],
    [.53, .63], [.48, .59], [.13, .59], [.13, .41], [.48, .41], [.53, .36], [.53, .24],
    [.48, .19], [0, .19]] },
};

export function addGardenSculpture(THREE, parent) {
  const sculpture = new THREE.Group();
  sculpture.name = sculptureName;
  sculpture.position.set(sculptureLocation.x, 0, sculptureLocation.z);
  parent.add(sculpture);
  const size = 3.15;
  const gap = .19;
  const glyphs = [...sculptureName].map(character => glyphByCharacter[character]);
  const span = size * (glyphs.reduce((sum, glyph) => sum + glyph.width, 0) + gap * (glyphs.length - 1));
  const brass = new THREE.MeshStandardMaterial({ color: 0xc49a55, roughness: .35, metalness: .32 });
  const enamel = new THREE.MeshStandardMaterial({
    color: 0x82c5bf, roughness: .38, metalness: .12, emissive: 0x2b6667, emissiveIntensity: .47,
  });
  const stone = new THREE.MeshStandardMaterial({ color: 0x293f46, roughness: .7 });
  function tier(width, height, depth, y, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.y = y;
    sculpture.add(mesh);
  }
  tier(span + 1.8, .16, 2.4, .08, stone);
  tier(span + 1.1, .42, 1.76, .37, stone);
  tier(span + 1.14, .055, 1.80, .59, brass);
  let x = -span / 2;
  for (const glyph of glyphs) {
    const points = polygon => polygon.map(([x, y]) => new THREE.Vector2(x * size, y * size));
    const shape = new THREE.Shape(points(glyph.outline));
    if (glyph.hole) shape.holes.push(new THREE.Path(points(glyph.hole)));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: .40, bevelEnabled: true, bevelThickness: .07, bevelSize: .075, bevelSegments: 3,
    });
    const letter = new THREE.Mesh(geometry, [enamel, brass]);
    letter.position.set(x, .68, -.20);
    sculpture.add(letter);
    x += (glyph.width + gap) * size;
  }
  // Small brass inlays read as wind lines across the base.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const start = side * (span / 2 - .3 - i * .22), y = .27 + i * .065;
      const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(start, y, .89),
        new THREE.Vector3(start - side * .55, y + .08, .89),
        new THREE.Vector3(start - side * 1.0, y - .055, .89),
        new THREE.Vector3(start - side * 1.65, y, .89));
      sculpture.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, .013, 6, false), brass));
    }
  }
  return span + 1.8;
}
