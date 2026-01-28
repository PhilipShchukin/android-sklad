import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';

export function CartSidebar({ summary }: { summary: any }) {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="ghost" className="fixed right-2 top-4 z-50">
          🧺
        </Button>
      </DrawerTrigger>
      <DrawerContent className="w-80 p-4">
        <h3 className="font-semibold mb-2">Корзина / Статус</h3>
        <div></div>
      </DrawerContent>
    </Drawer>
  );
}
