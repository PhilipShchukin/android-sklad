'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/**
 * Тип продукта
 */
type Product = {
  id: string;
  name: string;
  group: string;
  gtin: string;
  total: number;
  scanned: number;
  lastScanned?: string | null; // ISO string
  completedAt?: string | null; // ISO string
};

/**
 * Пример начальных данных — подменяй реальными
 */
const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Шампунь Botanic',
    group: 'Группа A',
    gtin: '0104631966209013215VCqq',
    total: 100,
    scanned: 10,
    lastScanned: null,
  },
  {
    id: '2',
    name: 'Парфюм LUXE',
    group: 'Группа B',
    gtin: '0104631966209013215K9FVM',
    total: 100,
    scanned: 50,
    lastScanned: null,
  },
  {
    id: '3',
    name: 'Крем для рук',
    group: 'Группа C',
    gtin: '0104631966209013215t2DK/',
    total: 100,
    scanned: 100,
    lastScanned: null,
    completedAt: '2025-09-26T14:27:00.000Z',
  },
];

export default function ShipmentScannerPage() {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>(() =>
    // Сразу отсортируем: незаполненные сверху, заполненные внизу
    sortProducts(initialProducts),
  );

  // AudioContext для сигнала
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Вспомогательная: сортировка по правилам
  function sortProducts(list: Product[]) {
    const incomplete = list
      .filter((p) => p.scanned < p.total)
      .sort((a, b) => {
        // последнее отсканированное — вверх
        if (a.lastScanned && b.lastScanned) {
          return new Date(b.lastScanned).getTime() - new Date(a.lastScanned).getTime();
        }
        if (a.lastScanned) return -1;
        if (b.lastScanned) return 1;
        return 0; // если никто не сканирован — оставить порядок
      });

    const complete = list
      .filter((p) => p.scanned >= p.total)
      .sort((a, b) => {
        // более ранние завершения выше (можно поменять)
        if (a.completedAt && b.completedAt) {
          return new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime();
        }
        return 0;
      });

    return [...incomplete, ...complete];
  }

  // Вызвать haptics (capacitor) с динамическим импортом; fallback — navigator.vibrate
  async function triggerHaptics() {
    try {
      const mod = await import('@capacitor/haptics');
      // @ts-ignore — runtime import
      const { Haptics, ImpactStyle } = mod;
      if (Haptics && Haptics.impact) {
        await Haptics.impact({ style: ImpactStyle.Medium });
        return;
      }
    } catch {
      // ignore
    }
    // fallback:
    if (navigator.vibrate) navigator.vibrate(50);
  }

  // Играть короткий beep через WebAudio
  function playBeep() {
    try {
      const ctx =
        audioCtxRef.current ??
        new (window.AudioContext ||
          // @ts-ignore
          window.webkitAudioContext)();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const duration = 0.12;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 1000;
      g.gain.value = 0.12;

      o.connect(g);
      g.connect(ctx.destination);

      o.start();
      // плавное отключение
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      setTimeout(
        () => {
          try {
            o.stop();
            o.disconnect();
            g.disconnect();
          } catch {}
        },
        duration * 1000 + 50,
      );
    } catch {
      // no-op
    }
  }

  // Обработка сканирования
  // increment — на сколько увеличиваем (можно поставить 1 или 10 в зависимости от бизнеса)
  function handleScanCode(raw: string, increment = 1) {
    const code = raw.trim();
    if (!code) return;

    let found = false;
    const now = new Date().toISOString();

    setProducts((prev) => {
      const updated = prev.map((p) => {
        if (p.gtin === code) {
          found = true;
          if (p.scanned >= p.total) {
            // уже закончено
            return p;
          }
          const newScanned = Math.min(p.total, p.scanned + increment);
          const completedNow = newScanned >= p.total && p.scanned < p.total;
          return {
            ...p,
            scanned: newScanned,
            lastScanned: now,
            completedAt: completedNow ? now : (p.completedAt ?? null),
          };
        }
        return p;
      });

      const sorted = sortProducts(updated);

      return sorted;
    });

    // если найден — отклики
    if (found) {
      // haptics + beep
      triggerHaptics();
      playBeep();
    } else {
      // можно проиграть другой звук / вибрацию для ошибки
      if (navigator.vibrate) navigator.vibrate([30, 30, 30]);
    }

    setQuery('');
  }

  // Обработка Enter в input
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleScanCode(query);
    }
  }

  // Обработка paste (многие сканеры вставляют текст)
  function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData('text').trim();
    if (text) {
      // немного задержим, чтобы не конфликтовать с onChange
      setTimeout(() => handleScanCode(text), 20);
    }
  }

  // Если хочешь — можно автоматически фокуситься на input при заходе
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="p-4 space-y-4 min-h-screen bg-white">
      {/* Контрагент сверху */}
      <h2 className="text-lg font-semibold text-center leading-tight">
        Общество с ограниченной ответственностью <br />
        "АртПарфюм"
      </h2>

      {/* Input с иконкой справа */}
      <div className="relative">
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          placeholder="Введите или отсканируйте GTIN..."
          className="pr-11 h-12 text-base"
        />
        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 opacity-50" />
        </div>
      </div>

      {/* Список карточек */}
      <div className="space-y-3 overflow-y-auto pb-10">
        <AnimatePresence>
          {products.map((product) => {
            const isDone = product.scanned >= product.total;
            const progress = Math.round((product.scanned / product.total) * 100);

            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.98, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              >
                <Card
                  className={`rounded-xl border ${isDone ? 'opacity-60' : 'opacity-100 shadow-sm'}`}
                >
                  <CardContent className="p-3">
                    {/* header: name + check aligned */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-base truncate">{product.name}</p>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{product.group}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          GTIN: {product.gtin}
                        </p>
                      </div>

                      <div className="ml-3 flex-shrink-0">
                        {isDone ? (
                          <CheckCircle className="text-green-600 w-6 h-6" />
                        ) : (
                          // пустое пространство чтобы выравнивание было одинаковым
                          <div style={{ width: 24, height: 24 }} />
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <Progress value={progress} className="h-2 flex-1" />
                      <div className="w-24 text-right text-sm font-medium">
                        {product.scanned} / {product.total}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

// 'use client';

// import { Card, CardContent } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import { Progress } from '@/components/ui/progress';
// import { CheckCircle2, Clock } from 'lucide-react';
// import { useEffect, useState } from 'react';

// type ProductItem = {
//   id: string;
//   gtin: string;
//   scanned: number;
//   total: number;
//   lastScanned?: string;
// };

// export default function Search() {
//   const [products, setProducts] = useState<ProductItem[]>([
//     { id: '1', gtin: '0104631966209013215VCqq', scanned: 10, total: 100 },
//     { id: '2', gtin: '0104631966209013215K9FVM', scanned: 50, total: 100 },
//     { id: '3', gtin: '0104631966209013215t2DK', scanned: 100, total: 100 },
//   ]);

//   const [input, setInput] = useState('');

//   // ✅ Обработка сканирования
//   const handleScan = (value: string) => {
//     const trimmed = value.trim();
//     if (!trimmed) return;

//     setProducts((prev) => {
//       const updated = prev.map((p) => {
//         if (p.gtin === trimmed && p.scanned < p.total) {
//           return {
//             ...p,
//             scanned: Math.min(p.total, p.scanned + 10),
//             lastScanned: new Date().toISOString(),
//           };
//         }
//         return p;
//       });

//       // Сортировка: последнее отсканированное — вверх, завершённые — вниз
//       return updated
//         .sort((a, b) => {
//           if (a.scanned === a.total && b.scanned !== b.total) return 1;
//           if (a.scanned !== a.total && b.scanned === b.total) return -1;
//           if (a.lastScanned && b.lastScanned)
//             return new Date(b.lastScanned).getTime() - new Date(a.lastScanned).getTime();
//           return 0;
//         })
//         .map((p) => ({ ...p }));
//     });

//     setInput('');
//   };

//   // 🕵️ Автоотправка при вводе
//   useEffect(() => {
//     if (input.endsWith('\n')) {
//       handleScan(input.replace('\n', ''));
//     }
//   }, [input]);

//   return (
//     <div className="flex flex-col gap-4 p-4 h-screen bg-white">
//       {/* 🔹 Контрагент */}
//       <h1 className="text-xl font-semibold text-center leading-tight">
//         Общество с ограниченной ответственностью <br />
//         «АртПарфюм»
//       </h1>

//       {/* 🔹 Поле ввода для сканера */}
//       <Input
//         placeholder="Введите или отсканируйте код"
//         value={input}
//         onChange={(e) => setInput(e.target.value)}
//         className="text-base h-12 rounded-xl border-gray-300"
//       />

//       {/* 🔹 Список товаров */}
//       <div className="flex flex-col gap-3 overflow-y-auto mt-2 pb-10">
//         {products.map((product) => {
//           const progress = (product.scanned / product.total) * 100;
//           const completed = product.scanned >= product.total;

//           return (
//             <Card
//               key={product.id}
//               className={`rounded-xl border ${completed ? 'opacity-60 mt-auto' : ''}`}
//             >
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center gap-2 font-medium text-base">
//                     {completed ? (
//                       <CheckCircle2 className="text-green-600 w-5 h-5" />
//                     ) : (
//                       <Clock className="text-gray-500 w-5 h-5" />
//                     )}
//                     {product.gtin}
//                   </div>
//                   <span className="text-xs text-gray-400">
//                     {product.lastScanned
//                       ? new Date(product.lastScanned).toLocaleTimeString('ru-RU', {
//                           hour: '2-digit',
//                           minute: '2-digit',
//                         })
//                       : ''}
//                   </span>
//                 </div>

//                 <div className="mt-2 text-sm text-gray-700">
//                   {product.scanned} / {product.total}
//                 </div>

//                 <Progress
//                   value={progress}
//                   className="mt-2 h-2 bg-gray-100"
//                   //  indicatorClassName="bg-blue-500"
//                 />
//               </CardContent>
//             </Card>
//           );
//         })}
//       </div>
//     </div>
//   );
// }
