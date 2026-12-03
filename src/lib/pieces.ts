import * as T from "three";
import type { Product } from "./catalog";

// Each builder returns a Group whose origin is the hanging point; the piece hangs down -y.
// Colours are sRGB hex; three's colour management converts them.

type P = T.MeshPhysicalMaterialParameters;
const M = (c: string, o: P = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.4, ...o });
const metal = (c: string, ro = 0.25) => M(c, { metalness: 1, roughness: ro });
const enamel = (c: string) => M(c, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
// Clear or tinted acrylic: real transmission, tinted through its thickness.
const acrylic = (c: string, o: P = {}) =>
  M(c, { transmission: 1, thickness: 0.08, roughness: 0.05, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.03, attenuationColor: new T.Color(c), attenuationDistance: 0.25, ...o });
const resin = (c: string) => M(c, { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02, transmission: 0.35, thickness: 0.12 });

const mesh = (geo: T.BufferGeometry, mat: T.Material, p: number[] = [0, 0, 0], r: number[] = [0, 0, 0]) => {
  const m = new T.Mesh(geo, mat);
  m.position.set(p[0], p[1], p[2]);
  m.rotation.set(r[0], r[1], r[2]);
  return m;
};
const rr = (w: number, h: number, top: number, bot = top) => {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + bot, y); s.lineTo(x + w - bot, y); s.quadraticCurveTo(x + w, y, x + w, y + bot);
  s.lineTo(x + w, y + h - top); s.quadraticCurveTo(x + w, y + h, x + w - top, y + h);
  s.lineTo(x + top, y + h); s.quadraticCurveTo(x, y + h, x, y + h - top);
  s.lineTo(x, y + bot); s.quadraticCurveTo(x, y, x + bot, y);
  return s;
};
const poly = (pts: number[][]) => {
  const s = new T.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
};
const star = (n: number, R: number, r: number) =>
  poly(Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n, d = i % 2 ? r : R; return [d * Math.cos(a), d * Math.sin(a)]; }));
const hole = (s: T.Shape, x: number, y: number, r: number) => {
  const h = new T.Path();
  h.absarc(x, y, r, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
};
// Extrude; centred on its own shape by default, or kept in shape coordinates (z centred) with keep=true.
const ext = (shape: T.Shape, d: number, b = 0.02, keep = false, seg = 6) => {
  const g = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: 48 });
  if (keep) g.translate(0, 0, -d / 2);
  else g.center();
  return g;
};
const tube = (pts: number[][], rad: number, closed = false) =>
  new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2])), closed), closed ? 260 : 64, rad, 20, closed);
const ctex = (w: number, h: number, fn: (x: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  fn(c.getContext("2d")!, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const decal = (w: number, h: number, tex: T.Texture, y: number, z: number, o: T.MeshStandardMaterialParameters = {}) =>
  mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, ...o }), [0, y, z]);
const jump = (m: T.Material, rad = 0.07) => mesh(new T.TorusGeometry(rad, 0.013, 16, 48), m, [0, -rad, 0], [0, Math.PI / 2, 0]);
const loop = (m: T.Material, y: number, r = 0.045) => mesh(new T.TorusGeometry(r, 0.012, 12, 40), m, [0, y, 0]);
const silver = () => metal("#d4d6db", 0.22);
const gold = () => metal("#d9b25f", 0.25);
const BOLD = "800 {s}px 'Arial Black','Helvetica Neue',Arial,sans-serif";
const font = (s: number, f = BOLD) => f.replace("{s}", String(s));

type Built = T.Group & { userData: { bottom?: number } };
const G = () => new T.Group() as Built;

export const builders: Record<string, (p: Product) => Built> = {
  // ---------- hardware ----------
  carabiner(p) {
    const g = G(), m = metal(p.c, 0.35), pts: number[][] = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI - (i / 10) * Math.PI; pts.push([0.19 * Math.cos(a), -0.2 + 0.2 * Math.sin(a), 0]); }
    for (let i = 1; i < 6; i++) pts.push([0.19 + (0.05 * i) / 6, -0.2 - (0.55 * i) / 6, 0]);
    for (let i = 0; i <= 10; i++) { const a = (-i / 10) * Math.PI; pts.push([0.24 * Math.cos(a), -0.75 + 0.24 * Math.sin(a), 0]); }
    for (let i = 1; i < 6; i++) pts.push([-0.24 + (0.05 * i) / 6, -0.75 + (0.55 * i) / 6, 0]);
    g.add(mesh(tube(pts, 0.045, true), m));
    // knurled screw sleeve on the gate side
    const sl = new T.Group();
    sl.position.set(0.207, -0.36, 0);
    sl.rotation.z = 0.09;
    sl.add(mesh(new T.CylinderGeometry(0.06, 0.06, 0.2, 32), metal("#c9ccd3", 0.3)));
    for (let i = 0; i < 6; i++) sl.add(mesh(new T.TorusGeometry(0.061, 0.006, 6, 32), metal("#9a9ea8", 0.4), [0, -0.075 + i * 0.03, 0], [Math.PI / 2, 0, 0]));
    g.add(sl);
    g.userData.bottom = -0.97;
    return g;
  },
  cable(p) {
    const g = G(), coat = M(p.c, { roughness: 0.35, clearcoat: 0.4 });
    g.add(mesh(new T.TorusGeometry(0.32, 0.014, 12, 180), coat, [0, -0.32, 0]));
    const lock = new T.Group();
    lock.rotation.z = Math.PI / 2;
    lock.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.18, 24), coat));
    for (let i = 0; i < 5; i++) lock.add(mesh(new T.TorusGeometry(0.031, 0.005, 6, 24), coat, [0, -0.05 + i * 0.025, 0], [Math.PI / 2, 0, 0]));
    lock.position.y = -0.005;
    g.add(lock);
    g.userData.bottom = -0.64;
    return g;
  },
  swivel(p) {
    const g = G(), m = M(p.c, { roughness: 0.25, clearcoat: 0.7 }), pts: number[][] = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI - (i / 12) * Math.PI; pts.push([0.14 * Math.cos(a), -0.16 + 0.14 * Math.sin(a), 0]); }
    for (let i = 0; i <= 12; i++) { const a = -(i / 12) * Math.PI; pts.push([0.14 * Math.cos(a), -0.52 + 0.14 * Math.sin(a), 0]); }
    g.add(mesh(tube(pts, 0.036, true), m));
    g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.26, 16), m, [0.085, -0.34, 0.02], [0, 0, 0.12]));
    g.add(mesh(ext(rr(0.17, 0.12, 0.03), 0.09, 0.015), m, [0, -0.72, 0]));
    g.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.02, 16), metal("#b9bcc4", 0.3), [0, -0.72, 0.065], [Math.PI / 2, 0, 0]));
    g.add(mesh(new T.TorusGeometry(0.09, 0.028, 16, 48), m, [0, -0.88, 0]));
    g.userData.bottom = -0.97;
    return g;
  },
  ring(p) {
    const g = G(), m = metal(p.c, 0.2);
    for (const z of [-0.02, 0.02]) g.add(mesh(new T.TorusGeometry(0.3, 0.024, 24, 160), m, [0, -0.3, z]));
    g.userData.bottom = -0.6;
    return g;
  },

  // ---------- charms ----------
  asterisk(p) {
    const g = G(), R = 0.38, w = 0.15, rin = w / 2 / Math.sin(Math.PI / 8), pts: number[][] = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
      pts.push([R * c + (w / 2) * s, R * s - (w / 2) * c], [R * c - (w / 2) * s, R * s + (w / 2) * c]);
      const b = a + Math.PI / 8;
      pts.push([rin * Math.cos(b), rin * Math.sin(b)]);
    }
    const s = hole(poly(pts), 0, R - 0.07, 0.03);
    g.add(jump(silver()));
    g.add(mesh(ext(s, 0.05, 0.03, true, 10), resin(p.c), [0, -0.14 - (R - 0.07), 0]));
    return g;
  },
  star(p) {
    const g = G(), s = hole(star(8, 0.4, 0.18), 0, 0.33, 0.026);
    g.add(jump(silver()));
    g.add(mesh(ext(s, 0.04, 0.012, true), acrylic(p.c, { roughness: 0.45, attenuationDistance: 2 }), [0, -0.47, 0]));
    return g;
  },
  ticket(p) {
    const g = G(), W = 0.95, H = 0.62, y = -0.14 - 0.23;
    g.add(jump(silver()));
    g.add(mesh(ext(hole(rr(W, H, 0.07), 0, 0.23, 0.035), 0.045, 0.012), acrylic(p.c, { attenuationDistance: 0.12 }), [0, y, 0]));
    const t = ctex(760, 496, (x, w, h) => {
      x.fillStyle = "#fff";
      x.font = font(26, "600 {s}px Helvetica,Arial,sans-serif");
      x.fillText("ROW 06    SEAT 01", w - 300, 120);
      x.fillText("DATE 14.02   19:30", w - 300, 160);
      x.font = font(60);
      x.fillText((p.txt ?? "FRONT ROW").toUpperCase().slice(0, 12), 150, h - 120, w - 200);
      x.font = font(24, "500 {s}px Helvetica,Arial,sans-serif");
      x.fillText("jangle admits one", 150, h - 78);
      for (let i = 0; i < 26; i++) x.fillRect(52 + (i % 3 === 0 ? 0 : 2), 170 + i * 10, 64 - ((i * 37) % 30), 4);
      x.fillRect(w - 120, h - 80, 70, 34);
    });
    g.add(decal(W, H, t, y, 0.0345));
    return g;
  },
  pixel(p) {
    const g = G(), y = -0.14 - 0.21, px = 0.065;
    g.add(jump(silver()));
    g.add(mesh(ext(hole(rr(0.62, 0.56, 0.1), 0, 0.21, 0.03), 0.04, 0.01), acrylic("#ffffff", { attenuationDistance: 3 }), [0, y, 0]));
    const rows = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."], cells: number[][] = [];
    rows.forEach((r, i) => [...r].forEach((ch, j) => ch === "#" && cells.push([(j - 3) * px, y - 0.02 + (2.5 - i) * px])));
    const im = new T.InstancedMesh(new T.BoxGeometry(px, px, 0.04), enamel(p.c), cells.length), o = new T.Object3D();
    cells.forEach(([cx, cy], i) => { o.position.set(cx, cy, 0.05); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    g.add(im);
    g.add(mesh(new T.BoxGeometry(px * 0.6, px * 0.6, 0.042), M("#ffffff", { roughness: 0.2 }), [-2 * px, y - 0.02 + 1.5 * px, 0.053]));
    return g;
  },
  sd(p) {
    const g = G(), w = 0.56, h = 0.72, y = -0.14 - 0.29;
    const s = hole(poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2 - 0.14], [w / 2 - 0.14, h / 2], [-w / 2, h / 2]]), 0, 0.29, 0.03);
    g.add(jump(silver()));
    g.add(mesh(ext(s, 0.05, 0.012), M(p.c, { roughness: 0.2, clearcoat: 1 }), [0, y, 0]));
    const t = ctex(448, 576, (x, W, H) => {
      x.strokeStyle = "#3a3a44"; x.lineWidth = 6; x.beginPath(); x.roundRect(40, 110, W - 80, H - 170, 24); x.stroke();
      x.fillStyle = "#ffd23f"; x.font = font(34, "700 {s}px Helvetica,Arial,sans-serif"); x.fillText("GOOD", 72, 170);
      x.fillStyle = "#fff"; x.font = font(56); x.fillText("MEMORY", 70, 232, W - 140);
      x.fillStyle = "#ffd23f"; x.fillRect(64, 262, W - 128, 120);
      x.fillStyle = "#1c1c22"; x.font = font(40); x.fillText("512TB", 80, 342);
      x.lineWidth = 7; x.strokeStyle = "#1c1c22";
      x.beginPath(); x.arc(W - 120, 312, 24, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
      x.fillRect(W - 134, 290, 7, 12); x.fillRect(W - 114, 290, 7, 12);
      x.fillStyle = "#eee"; x.fillRect(64, 400, W - 128, 8);
      x.fillStyle = "#9a9aa6"; x.font = font(30, "600 {s}px Helvetica,Arial,sans-serif"); x.fillText("JNGL", W / 2 - 38, H - 90);
    });
    g.add(decal(w, h, t, y, 0.0375));
    return g;
  },
  player(p) {
    const g = G(), W = 0.62, H = 0.98, y = -0.14 - 0.42;
    g.add(jump(silver()));
    g.add(mesh(ext(hole(rr(W, H, 0.1), 0, 0.42, 0.032), 0.06, 0.015), acrylic("#ffffff", { attenuationDistance: 4 }), [0, y, 0]));
    const t = ctex(440, 700, (x, w, h) => {
      const bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#2b1d3a"); bg.addColorStop(1, "#0f0e14");
      x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, 34); x.fill();
      const art = x.createLinearGradient(40, 90, w - 40, 400); art.addColorStop(0, "#ff4f8b"); art.addColorStop(1, "#ffb400");
      x.fillStyle = art; x.beginPath(); x.roundRect(40, 90, w - 80, w - 80, 18); x.fill();
      x.fillStyle = "#fff6"; x.beginPath(); x.arc(w / 2, 310, 70, Math.PI, 0); x.fill();
      x.fillStyle = "#fff"; x.font = font(34, "700 {s}px Helvetica,Arial,sans-serif");
      x.fillText((p.txt ?? "Chaiyya Chaiyya").slice(0, 18), 40, 490, w - 80);
      x.fillStyle = "#b9b4c6"; x.font = font(24, "500 {s}px Helvetica,Arial,sans-serif"); x.fillText("jangle radio", 40, 526);
      x.fillStyle = "#ffffff44"; x.fillRect(40, 560, w - 80, 6); x.fillStyle = "#fff"; x.fillRect(40, 560, (w - 80) * 0.42, 6);
      x.beginPath(); x.arc(40 + (w - 80) * 0.42, 563, 10, 0, 7); x.fill();
      x.fillRect(w / 2 - 16, 600, 10, 40); x.fillRect(w / 2 + 6, 600, 10, 40);
      for (const s of [-1, 1]) { x.beginPath(); const cx = w / 2 + s * 100; x.moveTo(cx - s * 14, 604); x.lineTo(cx + s * 14, 620); x.lineTo(cx - s * 14, 636); x.fill(); }
    });
    g.add(mesh(new T.PlaneGeometry(W - 0.08, H - 0.08), new T.MeshStandardMaterial({ map: t, roughness: 0.5, alphaTest: 0.5 }), [0, y - 0.01, 0]));
    return g;
  },
  pill(p) {
    const g = G(), y = -0.14 - 0.5;
    g.add(jump(gold()));
    g.add(loop(gold(), -0.14));
    g.add(mesh(ext(rr(0.3, 0.92, 0.15), 0.045, 0.012), gold(), [0, y, 0]));
    g.add(mesh(ext(rr(0.23, 0.85, 0.115), 0.02, 0.006), enamel(p.c), [0, y, 0.03]));
    const t = ctex(160, 560, (x, w, h) => {
      x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2);
      x.fillStyle = "#f6efd9"; x.font = font(46, "800 {s}px Georgia,'Times New Roman',serif"); x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText(p.txt ?? "CHAI > COFFEE", 0, 2, h - 70);
    });
    g.add(decal(0.23, 0.82, t, y, 0.048));
    return g;
  },
  badge(p) {
    const g = G(), y = -0.14 - 0.44;
    g.add(jump(gold()));
    g.add(loop(gold(), -0.13));
    g.add(mesh(ext(star(16, 0.42, 0.35), 0.045, 0.012), gold(), [0, y, 0]));
    g.add(mesh(ext(star(16, 0.37, 0.305), 0.02, 0.006), enamel(p.c), [0, y, 0.03]));
    const [a, b] = (p.txt ?? "JUGAAD|CERTIFIED").split("|");
    const t = ctex(512, 512, (x, w) => {
      x.fillStyle = "#e9f25a"; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = font(84); x.fillText(a, w / 2, w / 2 - 40, 330);
      x.font = font(48); x.fillText(b ?? "", w / 2, w / 2 + 40, 330);
      x.fillStyle = "#c9a7f0"; for (const cx of [w / 2 - 70, w / 2 + 70]) { x.beginPath(); x.arc(cx, w / 2 + 110, 12, 0, 7); x.fill(); }
    });
    g.add(decal(0.66, 0.66, t, y, 0.048));
    return g;
  },
  crystal(p) {
    const g = G(), m = acrylic(p.c, { attenuationDistance: 0.6, thickness: 0.3, roughness: 0.02, flatShading: true });
    g.add(jump(silver()));
    g.add(mesh(new T.CylinderGeometry(0.06, 0.08, 0.06, 24), silver(), [0, -0.16, 0]));
    g.add(mesh(new T.CylinderGeometry(0.14, 0.14, 0.46, 6), m, [0, -0.42, 0]));
    g.add(mesh(new T.ConeGeometry(0.14, 0.22, 6), m, [0, -0.76, 0], [Math.PI, 0, 0]));
    return g;
  },
  sunset(p) {
    const g = G(), r = 0.36, m = M(p.c, { roughness: 0.08, clearcoat: 1, transmission: 0.3, thickness: 0.1 }), oy = -0.14 - (r - 0.06);
    const sun = new T.Shape();
    sun.moveTo(r, 0); sun.absarc(0, 0, r, 0, Math.PI, false); sun.lineTo(r, 0);
    hole(sun, 0, r - 0.06, 0.025);
    g.add(jump(silver()));
    g.add(mesh(ext(sun, 0.05, 0.012, true), m, [0, oy, 0]));
    [-0.075, -0.165, -0.255].forEach((wy) => {
      const hw = Math.sqrt(r * r - (wy - 0.03) ** 2);
      g.add(mesh(ext(rr(hw * 2, 0.06, 0.03), 0.05, 0.012), m, [0, oy + wy, 0]));
    });
    return g;
  },
  hoop(p) {
    const g = G(), s = new T.Shape();
    s.absarc(0, 0, 0.38, 0, Math.PI * 2, false);
    hole(s, 0, 0.06, 0.22);
    g.add(jump(silver()));
    g.add(mesh(ext(s, 0.06, 0.015, true), acrylic(p.c, { attenuationDistance: 0.12 }), [0, -0.45, 0]));
    return g;
  },
  letter(p) {
    const g = G(), y = -0.14 - 0.24;
    g.add(jump(silver()));
    g.add(mesh(ext(hole(rr(0.5, 0.64, 0.07, 0.24), 0, 0.24, 0.032), 0.06, 0.012), M(p.c, { roughness: 0.65 }), [0, y, 0]));
    const t = ctex(400, 512, (x, w, h) => {
      x.fillStyle = "#fff"; x.font = font(330); x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText((p.txt ?? "M").slice(0, 1).toUpperCase(), w / 2, h / 2 + 50, w - 40);
    });
    g.add(decal(0.5, 0.64, t, y, 0.0425, { color: "#8a3c06", opacity: 0.75, roughness: 0.9 }));
    return g;
  },
  pad(p) {
    const g = G(), m = M(p.c, { roughness: 0.25, clearcoat: 1 }), oy = -0.14 - 0.15;
    const grips = new T.Shape();
    grips.absarc(-0.25, -0.13, 0.17, 0, Math.PI * 2, false);
    const grip2 = new T.Shape();
    grip2.absarc(0.25, -0.13, 0.17, 0, Math.PI * 2, false);
    g.add(loop(m, -0.12));
    g.add(jump(silver()));
    for (const s of [rr(0.78, 0.34, 0.15), grips, grip2]) g.add(mesh(ext(s, 0.09, 0.025, true), m, [0, oy, 0]));
    // glitter flecks
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const fl = new T.InstancedMesh(new T.PlaneGeometry(0.012, 0.012), M("#ff9ad5", { metalness: 1, roughness: 0.15, side: T.DoubleSide }), 90), o = new T.Object3D();
    for (let i = 0; i < 90; i++) { o.position.set((rnd() - 0.5) * 0.76, oy + (rnd() - 0.6) * 0.42, 0.072); o.rotation.z = rnd() * 3; o.updateMatrix(); fl.setMatrixAt(i, o.matrix); }
    g.add(fl);
    [["#e63a2e", 0.27, 0.06], ["#2f6bff", 0.27, -0.06], ["#ffd23f", 0.21, 0], ["#3cbf5c", 0.33, 0]].forEach(([c, x, dy]) =>
      g.add(mesh(new T.SphereGeometry(0.03, 20, 12), enamel(c as string), [x as number, oy + 0.02 + (dy as number), 0.075])));
    g.add(mesh(new T.BoxGeometry(0.14, 0.045, 0.03), M("#111", { roughness: 0.4 }), [-0.26, oy + 0.02, 0.075]));
    g.add(mesh(new T.BoxGeometry(0.045, 0.14, 0.03), M("#111", { roughness: 0.4 }), [-0.26, oy + 0.02, 0.075]));
    for (const x of [-0.1, 0.1]) g.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.04, 32), M("#d9d9e0", { roughness: 0.5 }), [x, oy - 0.1, 0.075], [Math.PI / 2, 0, 0]));
    return g;
  },
};

export const build = (p: Product) => builders[p.b](p);

export const chain = (n: number, colour: string) => {
  const g = new T.Group(), geo = new T.TorusGeometry(0.042, 0.011, 16, 32), m = metal(colour, 0.22);
  for (let i = 0; i < n; i++) {
    const l = mesh(geo, m, [0, -0.065 - i * 0.105, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]);
    l.scale.set(1, 1.5, 1);
    g.add(l);
  }
  return g;
};
export const chainColour = (hardware: Product) => (hardware.material === "Brass" ? "#d9b25f" : "#d4d6db");

// Free GPU memory when a component unmounts.
export const disposeTree = (root: T.Object3D) =>
  root.traverse((o) => {
    const m = o as T.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of ([] as T.Material[]).concat(m.material)) {
      (mat as T.MeshStandardMaterial).map?.dispose();
      mat.dispose();
    }
  });
