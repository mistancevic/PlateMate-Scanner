import { Camera } from "lucide-react";
import type { ReactNode } from "react";
import { w } from "../words";

// D15 (DT365, Coach Milan 4 December 2026): every photo is this one component, on every screen.
// State 1, no photo: one row, 48 high, dashed, corners 14, the camera and Add a photo centred; a tap takes or chooses one.
// State 2, a photo: the content's full width, 4:3, filled (cropped in view only), corners 20.
export function PhotoAdd({ onClick, disabled, className = "" }: { onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <button type="button" className={`photo-add-row ${className}`.trim()} disabled={disabled} onClick={onClick}>
      <Camera size={22} aria-hidden="true" /><span>{w("recipe.addAPhoto")}</span>
    </button>
  );
}

export function PhotoShown({ src, alt, className = "", imgClass, children }: { src: string; alt: string; className?: string; imgClass?: string; children?: ReactNode }) {
  return (
    <figure className={`photo-shown ${className}`.trim()}>
      <img className={imgClass} src={src} alt={alt} />
      {children}
    </figure>
  );
}
