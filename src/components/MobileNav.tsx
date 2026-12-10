import { Menu } from 'lucide-react';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

type Item = { href: string; label: string };
type Props = { items: Item[]; switchHref: string; switchLabel: string; menuLabel: string; name: string };

export default function MobileNav({ items, switchHref, switchLabel, menuLabel, name }: Props) {
  return (
    <Sheet>
      <SheetTrigger className="press grid size-11 place-items-center rounded-sm text-ivory hover:bg-ivory/10 md:hidden" aria-label={menuLabel}>
        <Menu className="size-6" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle className="font-slab text-2xl font-bold">{name}</SheetTitle>
        <nav className="flex flex-col gap-1 text-xl">
          {items.map((item) => (
            <SheetClose asChild key={item.href}>
              <a href={item.href} className="rounded-sm py-3 hover:text-pencil">{item.label}</a>
            </SheetClose>
          ))}
          <a href={switchHref} className="mt-4 border-t-2 border-graphite pt-4 py-3 hover:text-pencil">{switchLabel}</a>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
