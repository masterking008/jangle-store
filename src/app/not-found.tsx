import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <p className="mono text-mute">404</p>
      <h1 className="display text-[clamp(48px,8vw,120px)] mt-4">Lost your keys?</h1>
      <p className="text-lg text-mute mt-4">This page doesn&apos;t exist. The shop does.</p>
      <div className="flex gap-3 justify-center mt-10">
        <Link href="/shop" className="btn">Shop all</Link>
        <Link href="/" className="btn btn-ghost">Home</Link>
      </div>
    </div>
  );
}
