import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  side: "left" | "right";
  labelledBy: string;
  className?: string;
  children: ReactNode;
}

/** A side panel. The `dialog` element gives the Escape key and returns the focus. */
export default function Panel({ open, onClose, side, labelledBy, className = "", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  const closeFromBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    // A key press on a control also makes a click event, with the position 0, 0. Its target is the control.
    if (event.target === event.currentTarget && (x < left || x > right || y < top || y > bottom)) onClose();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={`panel panel-${side} ${className}`}
      onClose={onClose}
      onClick={closeFromBackdrop}
    >
      {children}
    </dialog>
  );
}
