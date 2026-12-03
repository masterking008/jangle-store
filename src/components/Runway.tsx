"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import * as T from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { sets, setPieces, setPrice, bundlePrice, rupees, type Product } from "@/lib/catalog";
import { build, chain, chainColour, disposeTree } from "@/lib/pieces";
import { useStore } from "./store";

const N = sets.length;
const SECS = 6;
const mod = (i: number) => ((i % N) + N) % N;
const optOf = (p: Product) => (p.option ? p.txt : undefined);

export default function Runway() {
  const { add, toast } = useStore();
  const [active, setActiveState] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [popK, setPopK] = useState(-1);
  const [status, setStatus] = useState<"loading" | "ok" | "fail">("loading");
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLElement | null)[]>([]);
  // Shared with the render loop, which lives outside React.
  const live = useRef({ active: 0, playing: true, popK: -1, clock: 0, to: (() => {}) as (i: number) => void });

  const setActive = useCallback((i: number) => {
    live.current.active = i;
    live.current.clock = 0;
    live.current.popK = -1;
    fills.current.forEach((f) => f && (f.style.width = "0"));
    setActiveState(i);
    setPopK(-1);
  }, []);
  const go = useCallback((i: number) => {
    i = mod(i);
    live.current.to(i);
    setActive(i);
  }, [setActive]);
  const goRef = useRef(go); // go is stable, so no need to refresh this

  useEffect(() => {
    const m = /^#set-([1-9])$/.exec(location.hash);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only state after mount
    if (m && +m[1] <= N) setActive(+m[1] - 1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, [setActive]);
  useEffect(() => { live.current.playing = playing; }, [playing]);
  useEffect(() => { live.current.popK = popK; }, [popK]);

  useEffect(() => {
    const stage = stageRef.current!, view = viewRef.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let r: T.WebGLRenderer;
    try {
      r = new T.WebGLRenderer({ antialias: true });
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only state after mount
      setStatus("fail");
      return;
    }
    const pr = Math.min(devicePixelRatio, 2);
    r.setPixelRatio(pr);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    stage.prepend(r.domElement);

    const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.5, 60);
    scene.background = new T.Color("#efeeec");
    const pm = new T.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    scene.environmentIntensity = 0.9;
    const sun = new T.DirectionalLight(0xffffff, 2.2);
    sun.position.set(3, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 6;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 25 });
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    const floor = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: 0.14 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    type Swing = { g: T.Object3D; a: number; v: number; b: number; w: number; base: number; gain: number };
    const centre = (g: T.Object3D) => new T.Box3().setFromObject(g).getCenter(new T.Vector3());
    const rigs = sets.map((s) => {
      const root = new T.Group();
      scene.add(root);
      const [hp, ...charms] = setPieces(s);
      const hang = new T.Group();
      hang.position.set(0, 2.3, 0);
      root.add(hang);
      const hw = build(hp);
      hang.add(hw);
      const swing: Swing[] = [{ g: hang, a: 0, v: 0, b: 0, w: 0, base: 0, gain: 0.025 }];
      const parts = [{ o: hw as T.Object3D, c: centre(hw) }];
      charms.forEach((p, j) => {
        const links = j === 0 ? 2 : 4, piv = new T.Group(), ch = build(p);
        piv.position.set(j === 0 ? -0.1 : 0.1, hw.userData.bottom ?? -0.6, 0);
        piv.add(chain(links, chainColour(hp)));
        ch.position.y = -(links * 0.105 + 0.04);
        piv.add(ch);
        hang.add(piv);
        swing.push({ g: piv, a: 0, v: 0, b: 0, w: 0, base: j === 0 ? -0.3 : 0.28, gain: 0.06 });
        parts.push({ o: ch, c: centre(ch) });
      });
      root.traverse((o) => { if ((o as T.Mesh).isMesh) o.castShadow = true; });
      return { root, hang, swing, parts, px: 0, pz: 0, vx: 0, vz: 0 };
    });

    const composer = new EffectComposer(r, new T.WebGLRenderTarget(1, 1, { samples: 4, type: T.HalfFloatType }));
    composer.setPixelRatio(pr);
    composer.addPass(new RenderPass(scene, cam));
    const bokeh = new BokehPass(scene, cam, { focus: 10, aperture: 0.0032, maxblur: 0.008 });
    composer.addPass(bokeh);
    composer.addPass(new OutputPass());
    const bu = bokeh.uniforms as Record<string, { value: number }>;

    const look = new T.Vector3(0, 1.3, 0);
    const fit = () => {
      const W = stage.clientWidth, H = stage.clientHeight, s = stage.getBoundingClientRect(), v = view.getBoundingClientRect();
      r.setSize(W, H, false);
      composer.setSize(W, H);
      const vh = Math.max(180, v.height), cy = v.top - s.top + vh / 2;
      const upp = Math.max(2.7 / (vh * 0.97), 1.6 / (W * 0.9));
      const d = (upp * H) / (2 * Math.tan((cam.fov * Math.PI) / 360));
      cam.aspect = W / H;
      cam.position.set(0, look.y + d * Math.sin(0.07), look.z + d * Math.cos(0.07));
      cam.lookAt(look);
      cam.setViewOffset(W, H, 0, H / 2 - cy, W, H);
      bu.focus.value = d;
    };
    const fitObs = new ResizeObserver(fit);
    fitObs.observe(stage);
    fitObs.observe(view);

    // drag with snapping and a little throw; positions are unbounded so the line-up loops
    const L0 = live.current;
    let pos = L0.active, target = pos, vis = true, raf = 0;
    let drag: { x: number; start: number; moved: boolean; id: number; lx: number; lt: number; v: number } | null = null;
    live.current.to = (i: number) => {
      const b = Math.round(target);
      let d = i - mod(b);
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;
      target = b + d;
    };
    const span = () => Math.max(320, stage.clientWidth * 0.42);
    const cur = curRef.current!;
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("button,a,.rw-pop")) return;
      setPopK(-1);
      drag = { x: e.clientX, start: target, moved: false, id: e.pointerId, lx: e.clientX, lt: performance.now(), v: 0 };
      cur.classList.add("dn");
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        const b = stage.getBoundingClientRect();
        const inside = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
        const on = inside && !(e.target as Element).closest?.("button,a,.rw-pop");
        cur.style.translate = `${e.clientX - b.left}px ${e.clientY - b.top}px`;
        cur.classList.toggle("on", !!on);
        stage.classList.toggle("cn", !!on);
      }
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        try { stage.setPointerCapture(drag.id); } catch {}
      }
      if (drag.moved) {
        const t = performance.now();
        drag.v = (e.clientX - drag.lx) / Math.max(1, t - drag.lt);
        drag.lx = e.clientX;
        drag.lt = t;
        target = drag.start - dx / span();
      }
    };
    const onUp = () => {
      if (!drag) return;
      cur.classList.remove("dn");
      if (drag.moved) {
        const i = Math.round(target - ((drag.v * 1000) / span()) * 0.18);
        target = i;
        if (mod(i) !== live.current.active) setActive(mod(i));
        live.current.clock = 0;
      }
      drag = null;
    };
    const onLeave = () => { cur.classList.remove("on"); stage.classList.remove("cn"); };
    stage.addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);
    stage.addEventListener("pointerleave", onLeave);
    const visObs = new IntersectionObserver(([e]) => { vis = e.isIntersecting; });
    visObs.observe(stage);

    const place = (o: number) => {
      const a = Math.abs(o), s = Math.sign(o);
      return [s * (Math.min(a, 1) * 1.95 + Math.max(0, a - 1) * 1.5), -Math.min(a, 3.2) * 1.55, -s * Math.min(a, 1) * 0.22];
    };
    const tmp = new T.Vector3(), pins = pinsRef.current!, pop = popRef.current!;
    let last = performance.now(), t = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!vis || document.hidden) return;
      t += dt;
      const L = live.current;
      if (L.playing && !drag) {
        L.clock += dt;
        const f = fills.current[L.active];
        if (f) f.style.width = Math.min(100, (L.clock / SECS) * 100) + "%";
        if (L.clock >= SECS) goRef.current(L.active + 1);
      }
      pos += (target - pos) * (1 - Math.exp(-dt * (drag ? 16 : 6)));
      rigs.forEach((st, i) => {
        const o = ((((i - pos) % N) + N * 1.5) % N) - N / 2, [x, z, ry] = place(o);
        st.root.visible = Math.abs(o) < 2.7;
        if (Math.abs(x - st.px) > 2) { st.px = x; st.vx = 0; } // wrapped round the back: no swing impulse
        st.root.position.set(x, 0, z);
        st.root.rotation.y = ry;
        const k = Math.max(dt, 1e-3);
        const vx = (x - st.px) / k, vz = (z - st.pz) / k, ax = (vx - st.vx) / k, az = (vz - st.vz) / k;
        st.px = x; st.pz = z; st.vx = vx; st.vz = vz;
        const near = Math.max(0, 1 - Math.abs(o));
        st.hang.rotation.y = reduce ? 0 : Math.sin(t * 0.7 + i) * 0.55 * near;
        st.swing.forEach((p, j) => {
          const idle = reduce ? 0 : Math.sin(t * 1.3 + i * 2 + j) * 0.04 * near, g = reduce ? 0.3 : 1;
          p.v += (-38 * p.a - 3.2 * p.v - ax * p.gain * g) * dt;
          p.a = Math.max(-0.9, Math.min(0.9, p.a + p.v * dt));
          p.w += (-38 * p.b - 3.2 * p.w + az * p.gain * 0.6 * g) * dt;
          p.b = Math.max(-0.7, Math.min(0.7, p.b + p.w * dt));
          p.g.rotation.z = p.base + p.a + idle;
          p.g.rotation.x = p.b;
        });
      });
      // pins follow the pieces of the set in front
      const settled = !drag && Math.abs(pos - target) < 0.03;
      pins.classList.toggle("off", !settled);
      if (settled) {
        const Wd = stage.clientWidth, Hd = stage.clientHeight;
        rigs[L.active].parts.forEach((p, k) => {
          tmp.copy(p.c);
          p.o.localToWorld(tmp);
          tmp.project(cam);
          const sx = ((tmp.x + 1) / 2) * Wd, sy = ((1 - tmp.y) / 2) * Hd;
          (pins.children[k] as HTMLElement).style.translate = `${sx}px ${sy}px`;
          if (k === L.popK) {
            const left = sx + 26 + 240 > Wd - 12 ? sx - 26 - 240 : sx + 26;
            pop.style.translate = `${Math.max(12, left)}px ${Math.min(Hd - 160, Math.max(12, sy - 40))}px`;
          }
        });
      }
      composer.render(dt);
    };
    fit();
    setStatus("ok");
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      fitObs.disconnect();
      visObs.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      stage.removeEventListener("pointerleave", onLeave);
      L0.to = () => {};
      disposeTree(scene);
      scene.environment?.dispose();
      composer.dispose();
      r.dispose();
      r.domElement.remove();
    };
  }, [setActive]);

  const s = sets[active], pieces = setPieces(s);
  const addPiece = (k: number) => {
    const p = pieces[k];
    add(p.slug, optOf(p));
    toast(`Added ${p.name}`);
  };
  const addSet = () => {
    pieces.forEach((p) => add(p.slug, optOf(p)));
    toast(`Added the ${s.name} set, 10% off`);
  };

  return (
    <section className="rw" aria-label="Try the set">
      <div
        className="rw-stage"
        ref={stageRef}
        tabIndex={0}
        aria-label="Keychain sets. Drag, or use the left and right arrow keys."
        onKeyDown={(e) => {
          if (e.key === "Escape") return setPopK(-1);
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          go(active + (e.key === "ArrowRight" ? 1 : -1));
        }}
      >
        <div className="rw-hd">
          <h1>Try the Set.</h1>
          <p>Six sets, built charm by charm. Tap a pin to see the piece.</p>
        </div>
        <div className="rw-view" ref={viewRef}>
          {status !== "ok" && (
            <p className="rw-msg">{status === "loading" ? "Setting up the studio…" : "The 3D studio can't run in this browser. The sets and bag still work from the panel."}</p>
          )}
        </div>
        <div className="rw-ctl">
          <div className="rw-segs">
            {sets.map((x, i) => (
              <button key={x.slug} type="button" className="rw-seg" aria-current={i === active} aria-label={`Set ${i + 1}: ${x.name}`} onClick={() => go(i)}>
                <i><b ref={(el) => { fills.current[i] = el; }} /></i>
                <span>{String(i + 1).padStart(2, "0")}<em>{x.name}</em></span>
              </button>
            ))}
          </div>
          <button type="button" className="rw-ib" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause autoplay" : "Play autoplay"}>
            <svg viewBox="0 0 24 24"><path d={playing ? "M9 6v12M15 6v12" : "M8 5l11 7-11 7z"} /></svg>
          </button>
          <button type="button" className="rw-ib" onClick={() => go(active - 1)} aria-label="Previous set">
            <svg viewBox="0 0 24 24"><path d="M20 12H4m6-6-6 6 6 6" /></svg>
          </button>
          <button type="button" className="rw-ib" onClick={() => go(active + 1)} aria-label="Next set">
            <svg viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
          </button>
        </div>
        <div className={`rw-pins${status === "ok" ? "" : " gone"} off`} ref={pinsRef}>
          {pieces.map((p, k) => (
            <button key={k} type="button" className="rw-pin" aria-expanded={popK === k} aria-label={`Piece ${k + 1}: ${p.name}`} onClick={() => setPopK(popK === k ? -1 : k)}>
              <span>{k + 1}</span>
            </button>
          ))}
        </div>
        <div className="rw-pop" ref={popRef} hidden={popK < 0}>
          {popK >= 0 && (
            <>
              <span className="lab">{popK === 0 ? "Hardware" : pieces[popK].material}</span>
              <strong>{pieces[popK].name}</strong>
              <div className="row">
                <span className="mono">{rupees(pieces[popK].price)}</span>
                <span className="acts">
                  <Link href={`/shop/${pieces[popK].slug}`}>View</Link>
                  <button type="button" onClick={() => { addPiece(popK); setPopK(-1); }}>Add</button>
                </span>
              </div>
            </>
          )}
        </div>
        <div className="rw-cur" ref={curRef} aria-hidden="true">Drag</div>
      </div>

      <aside className="rw-side" aria-labelledby="rw-in">
        <h2 id="rw-in">In this set <span>{s.name}</span></h2>
        <ul>
          {pieces.map((p, k) => (
            <li key={p.slug} className={k === popK ? "hi" : ""}>
              <Link href={`/shop/${p.slug}`} className="rw-th" aria-label={p.name}>
                <Image src={`/img/p-${p.slug}.jpg`} alt="" fill sizes="96px" />
                <b>{k + 1}</b>
              </Link>
              <div>
                <span className="lab">{k === 0 ? "Hardware" : p.material}</span>
                <Link href={`/shop/${p.slug}`} className="nm">{p.name}</Link>
                <span className="mono">{rupees(p.price)}</span>
              </div>
              <button type="button" className="rw-plus" onClick={() => addPiece(k)} aria-label={`Add ${p.name} to bag`}>+</button>
            </li>
          ))}
        </ul>
        <div className="rw-bundle">
          <h3>Complete the set</h3>
          <p>Bundle all 3 and save 10%.</p>
          <button type="button" onClick={addSet}>
            <span>Add full set to bag</span>
            <span className="mono"><s>{rupees(setPrice(s))}</s>{rupees(bundlePrice(s))}</span>
          </button>
        </div>
      </aside>
    </section>
  );
}
