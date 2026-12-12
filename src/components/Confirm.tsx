import { useEffect, useRef, useState, type ReactNode } from "react";
// A two-tap confirmation. Browser confirm() is blocked inside some frames, so we never rely on it.
// DT289 (0.3.143, board Stories216): a red-border button; armed (Sure?), filled red
// DT372 (0.4.6, AC14): outside, a tap anywhere else takes the question back
export function ConfirmButton({ className = "pill pill-small pill-danger-line", label, confirmLabel = "Tap again to confirm", onConfirm, ariaLabel, outside = false }:
  { className?: string; label: ReactNode; confirmLabel?: string; onConfirm: () => void; ariaLabel?: string; outside?: boolean }) {
  const [armed, setArmed] = useState(false);
  const me = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
  useEffect(() => {
    if (!armed || !outside) return;
    const off = (e: PointerEvent) => { if (me.current && !me.current.contains(e.target as Node)) setArmed(false); };
    document.addEventListener("pointerdown", off); return () => document.removeEventListener("pointerdown", off);
  }, [armed, outside]);
  return (
    <button ref={me} className={className + (armed ? " armed pill-danger" : "")} aria-label={ariaLabel} onClick={() => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}>
      {armed ? confirmLabel : label}
    </button>
  );
}
