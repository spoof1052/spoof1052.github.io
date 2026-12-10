// Composant Sheet au format shadcn/ui (Radix Dialog), stylé pour l'atelier.
import * as React from 'react';
import { Dialog as SheetPrimitive } from 'radix-ui';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Sheet = SheetPrimitive.Root;
const SheetTrigger = SheetPrimitive.Trigger;
const SheetClose = SheetPrimitive.Close;
const SheetTitle = SheetPrimitive.Title;

function SheetContent({ className, children, ...props }: React.ComponentProps<typeof SheetPrimitive.Content>) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-40 bg-graphite/60 data-[state=open]:animate-[fade-in_200ms_var(--ease-out)] data-[state=closed]:animate-[fade-out_150ms_var(--ease-out)]" />
      <SheetPrimitive.Content
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-[min(86vw,360px)] flex-col gap-8 bg-ivory p-8 text-graphite shadow-[0_0_0_1px_rgb(47_52_55/0.08),0_24px_48px_rgb(47_52_55/0.25)]',
          'data-[state=open]:animate-[sheet-in_400ms_var(--ease-drawer)] data-[state=closed]:animate-[sheet-out_250ms_var(--ease-drawer)]',
          className,
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="press absolute right-5 top-5 grid size-11 place-items-center rounded-sm text-graphite hover:bg-oak/50">
          <X className="size-5" aria-hidden="true" />
          <span className="sr-only">Fermer</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetTitle };
