// DT211 v8 and DT212 v3 (0.3.53, boards Stories158 and Stories159): every question Chef Mealan asks is his line, the chat's
// bubble with his mark, the full width of the block it sits in (v9). Voice will read the same lines later (DT213).
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { w } from "../words";
import { CHEF_NAME, Mark } from "./Mark";
// DT392 (0.4.35, board Stories355, rule D17): the first row of his message: his name, and the ✕ at the right when I can close it
export function ChefTop({ onClose }: { onClose?: () => void }) {
  const name = <span className="bubble-tag tag-chef"><Mark size={14} color="var(--brand)" />{CHEF_NAME.toUpperCase()}</span>;
  return onClose ? <div className="chef-top">{name}<button type="button" className="icon chef-x" aria-label={w("plate.close")} onClick={onClose}><X size={20} /></button></div> : name;
}
// DT305 (0.3.151): side sits under his words, beside the photo (Remove the photo on the photo screen)
export function ChefLine({ text, image, children, className, side, onClose }: { text: ReactNode; image?: string | null; children?: ReactNode; className?: string; side?: ReactNode; /* the ✕ of a message, on the row of his name */ onClose?: () => void }) {
  return (
    <div className={`bubble mealan chef-line${className ? ` ${className}` : ""}`}>
      <ChefTop onClose={onClose} />
      {image ? <div className="chef-line-row"><img className="chef-line-img" src={image} alt="your plate" />{side ? <div className="chef-line-side"><p>{text}</p>{side}</div> : <p>{text}</p>}</div> : <p>{text}</p>}
      {children}
    </div>
  );
}
