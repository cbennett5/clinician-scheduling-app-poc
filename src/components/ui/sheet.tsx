import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Keyframe styles ──────────────────────────────────────────────────────────
// Injected once into the document head for slide-up / slide-down animation.

const SHEET_STYLES = `
@keyframes sheet-slide-up {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}
@keyframes sheet-slide-down {
  from { transform: translateY(0); }
  to   { transform: translateY(100%); }
}
[data-sheet-content][data-state="open"] {
  animation: sheet-slide-up 250ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
[data-sheet-content][data-state="closed"] {
  animation: sheet-slide-down 150ms ease-in both;
}
`;

let stylesInjected = false;
function ensureStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const el = document.createElement('style');
  el.textContent = SHEET_STYLES;
  document.head.appendChild(el);
}

// ─── Primitives ───────────────────────────────────────────────────────────────

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

// ─── Overlay ──────────────────────────────────────────────────────────────────

export const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn('fixed inset-0 z-50 bg-black/40', className)}
    {...props}
  />
));
SheetOverlay.displayName = 'SheetOverlay';

// ─── Content ──────────────────────────────────────────────────────────────────

type SheetSide = 'bottom' | 'top' | 'left' | 'right';

interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  side?: SheetSide;
  /** When true, renders without a Portal (use inside a positioned container). */
  contained?: boolean;
}

export const SheetContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  SheetContentProps
>(({ side = 'bottom', contained = false, className, children, ...props }, ref) => {
  ensureStyles();

  const sideClasses: Record<SheetSide, string> = {
    bottom: 'inset-x-0 bottom-0 rounded-t-2xl max-h-[85vh]',
    top: 'inset-x-0 top-0 rounded-b-2xl max-h-[85vh]',
    left: 'inset-y-0 left-0 h-full w-3/4 max-w-sm rounded-r-2xl',
    right: 'inset-y-0 right-0 h-full w-3/4 max-w-sm rounded-l-2xl',
  };

  const content = (
    <DialogPrimitive.Content
      ref={ref}
      data-sheet-content
      className={cn(
        'fixed z-50 bg-white shadow-2xl border-t border-gray-200 overflow-y-auto',
        sideClasses[side],
        className
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  );

  if (contained) {
    return (
      <>
        <SheetOverlay />
        {content}
      </>
    );
  }

  return (
    <SheetPortal>
      <SheetOverlay />
      {content}
    </SheetPortal>
  );
});
SheetContent.displayName = 'SheetContent';

// ─── Subcomponents ────────────────────────────────────────────────────────────

export function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-4 pt-2 pb-3 border-b border-gray-100', className)} {...props} />;
}

export const SheetTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-sm font-semibold text-gray-900', className)}
    {...props}
  />
));
SheetTitle.displayName = 'SheetTitle';

export const SheetDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-xs text-gray-500 mt-0.5', className)}
    {...props}
  />
));
SheetDescription.displayName = 'SheetDescription';

export function SheetFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-4 py-4 border-t border-gray-100', className)} {...props} />
  );
}

/** Decorative drag handle — purely visual, no drag wiring. */
export function SheetHandle({ className }: { className?: string }) {
  return (
    <div className={cn('mx-auto w-8 h-1 bg-gray-300 rounded-full mt-2 mb-2', className)} />
  );
}

/** Convenience close button that can be placed anywhere inside SheetContent. */
export function SheetCloseButton({ className }: { className?: string }) {
  return (
    <SheetClose
      className={cn(
        'absolute right-4 top-4 p-1 rounded hover:bg-gray-100 transition-colors',
        className
      )}
      aria-label="Close"
    >
      <X className="w-4 h-4 text-gray-500" />
    </SheetClose>
  );
}
