import { lazy, Suspense } from "react";

const Spline = lazy(() => import("@splinetool/react-spline"));

interface Props {
  scene?: string;
  className?: string;
}

export function SplineBackground({
  scene = "https://prod.spline.design/2licMqHmzT9hcH6q/scene.splinecode",
  className = "",
}: Props) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <Suspense fallback={null}>
        <div className="absolute inset-0 opacity-90">
          <Spline scene={scene} />
        </div>
      </Suspense>
      {/* Tint to keep our navy theme dominant */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(1200px 600px at 20% 10%, oklch(0.62 0.19 256 / 0.25), transparent 60%), radial-gradient(900px 500px at 80% 90%, oklch(0.78 0.13 210 / 0.18), transparent 60%), linear-gradient(180deg, oklch(0.14 0.03 258 / 0.4), oklch(0.14 0.03 258 / 0.7))",
        }}
      />
    </div>
  );
}
