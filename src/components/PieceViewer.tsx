"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { type Product } from "@/lib/catalog";
import { build, disposeTree } from "@/lib/pieces";

// One piece you can turn around. `txt` previews personalisation live.
export default function PieceViewer({ p, txt }: { p: Product; txt?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const api = useRef<{ show: (t?: string) => void } | null>(null);
  const [mode, setMode] = useState<"3d" | "photo">("3d");
  const [ok, setOk] = useState(true);

  useEffect(() => {
    if (mode !== "3d") return;
    const el = box.current!;
    let r: T.WebGLRenderer;
    try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only state after mount
      setOk(false); setMode("photo"); return; }
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(r.domElement);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 50);
    const pm = new T.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    const sun = new T.DirectionalLight(0xffffff, 1.6);
    sun.position.set(2, 4, 5);
    scene.add(sun);
    const ctl = new OrbitControls(cam, r.domElement);
    Object.assign(ctl, { enableDamping: true, enablePan: false, enableZoom: false, autoRotate: !matchMedia("(prefers-reduced-motion: reduce)").matches, autoRotateSpeed: 1.6 });

    let piece: T.Object3D | null = null;
    const show = (t?: string) => {
      if (piece) { scene.remove(piece); disposeTree(piece); }
      piece = build(t !== undefined ? { ...p, txt: t } : p);
      const b = new T.Box3().setFromObject(piece), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3());
      piece.position.sub(c);
      scene.add(piece);
      const d = (Math.max(s.x, s.y) * 0.62) / Math.tan((cam.fov * Math.PI) / 360) + s.z;
      ctl.minDistance = d * 0.55;
      ctl.maxDistance = d * 1.8;
      if (!api.current) cam.position.set(0, 0, d);
    };
    show(txt);
    api.current = { show };

    const fit = () => { const w = el.clientWidth; r.setSize(w, w, false); cam.aspect = 1; cam.updateProjectionMatrix(); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    let raf = 0;
    const tick = () => { raf = requestAnimationFrame(tick); ctl.update(); r.render(scene, cam); };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      ctl.dispose();
      if (piece) disposeTree(piece);
      scene.environment?.dispose();
      r.dispose();
      r.domElement.remove();
      api.current = null;
    };
    // txt is applied through api below, not by rebuilding the renderer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, mode]);

  useEffect(() => { api.current?.show(txt); }, [txt]);

  return (
    <div>
      <div className="relative aspect-square rounded-3xl bg-tile overflow-hidden">
        {mode === "3d" ? (
          <div ref={box} className="absolute inset-0 cursor-grab active:cursor-grabbing [&>canvas]:w-full [&>canvas]:h-full touch-none" role="img" aria-label={`3D view of ${p.name}. Drag to turn it.`} />
        ) : (
          <Image src={`/img/p-${p.slug}.jpg`} alt={p.name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        )}
        {mode === "3d" && <span className="absolute left-4 bottom-4 mono text-xs bg-white/90 rounded-full px-3 py-1.5 pointer-events-none">Drag to turn it</span>}
      </div>
      <div className="flex gap-2 mt-3" role="group" aria-label="View">
        <button type="button" className="chip" aria-pressed={mode === "3d"} onClick={() => setMode("3d")} disabled={!ok}>3D</button>
        <button type="button" className="chip" aria-pressed={mode === "photo"} onClick={() => setMode("photo")}>Photo</button>
      </div>
    </div>
  );
}
