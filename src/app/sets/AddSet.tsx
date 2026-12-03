"use client";
import { useStore } from "@/components/store";

export default function AddSet({ slugs, name, opts }: { slugs: string[]; name: string; opts: (string | undefined)[] }) {
  const { add, toast } = useStore();
  return (
    <button type="button" className="btn" onClick={() => { slugs.forEach((s, i) => add(s, opts[i])); toast(`Added the ${name} set`); }}>
      Add all three
    </button>
  );
}
