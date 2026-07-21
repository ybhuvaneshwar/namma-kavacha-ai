import type { CSSProperties } from "react";

// Type shim for the dotlottie custom element (loaded via <script> in root head)
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "dotlottie-wc": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string;
          autoplay?: boolean | string;
          loop?: boolean | string;
          style?: CSSProperties;
        },
        HTMLElement
      >;
    }
  }
}

interface Props {
  size?: number;
  label?: string;
  fullscreen?: boolean;
}

export function AppLoader({ size = 220, label = "Loading intelligence…", fullscreen = false }: Props) {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-2">
      {/* @ts-expect-error - custom element from dotlottie-wc CDN script */}
      <dotlottie-wc
        src="https://lottie.host/cf52aa7b-5e09-4585-9cb8-14fcbb29a30a/tLeDTYBrUQ.json"
        autoplay
        loop
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      {label ? (
        <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      ) : null}
    </div>
  );
  if (!fullscreen) return inner;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur">
      {inner}
    </div>
  );
}
