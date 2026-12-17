import { useEffect, useRef } from "react";

const TAB_STOP_SELECTOR = "button, input, select, textarea, a[href], summary, [tabindex]";

function tabStops(dialog) {
  // Arrow-key grids expose one tab stop. Check tabIndex before measuring layout
  // so that moving through a long book list only measures the active button.
  return [...dialog.querySelectorAll(TAB_STOP_SELECTOR)].filter(element =>
    element.tabIndex >= 0
    && !element.matches(":disabled")
    && !element.closest("[hidden], [inert], [aria-hidden='true']")
    && element.getClientRects().length > 0
    && getComputedStyle(element).visibility === "visible"
  );
}

export function TeacherDialog({
  open = true,
  label,
  labelledBy,
  describedBy,
  className = "",
  onClose,
  closeOnEscape = true,
  trapFocus = true,
  modal = true,
  busy = false,
  children
}) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const initialStops = tabStops(dialog);
    const preferred = initialStops.find(element => element.hasAttribute("data-autofocus"));
    (preferred || initialStops[0] || dialog).focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && closeOnEscape && onCloseRef.current) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !trapFocus) return;
      const candidates = tabStops(dialog);
      if (!candidates.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const firstCandidate = candidates[0];
      const lastCandidate = candidates.at(-1);
      if (event.shiftKey && document.activeElement === firstCandidate) {
        event.preventDefault();
        lastCandidate.focus();
      } else if (!event.shiftKey && document.activeElement === lastCandidate) {
        event.preventDefault();
        firstCandidate.focus();
      }
    }

    dialog.addEventListener("keydown", handleKeyDown);
    return () => {
      dialog.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [closeOnEscape, open, trapFocus]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      className={className}
      role="dialog"
      aria-modal={modal ? "true" : "false"}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-busy={busy || undefined}
      tabIndex={-1}
    >
      {children}
    </div>
  );
}

export function TeacherDrawer({
  label,
  className = "teacher-learner-drawer-dialog",
  onClose,
  children
}) {
  return (
    <TeacherDialog
      className={className}
      label={label}
      modal={false}
      onClose={onClose}
      trapFocus={false}
    >
      {children}
    </TeacherDialog>
  );
}

export function TeacherModal({
  className = "",
  ...props
}) {
  return (
    <TeacherDialog
      className={["symbol-password-modal", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}
