// 'use client';

// import { Card, CardContent } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import { Progress } from '@/components/ui/progress';
// import { AnimatePresence, motion } from 'framer-motion';
// import { CheckCircle, Search } from 'lucide-react';
// import { useEffect, useRef, useState } from 'react';

// /**
//  * Тип продукта
//  */
// type Product = {
//   id: string;
//   name: string;
//   group: string;
//   gtin: string;
//   total: number;
//   scanned: number;
//   lastScanned?: string | null; // ISO string
//   completedAt?: string | null; // ISO string
// };

// /**
//  * Пример начальных данных — подменяй реальными
//  */
// const initialProducts: Product[] = [
//   {
//     id: '1',
//     name: 'Шампунь Botanic',
//     group: 'Группа A',
//     gtin: '0104631966209013215VCqq',
//     total: 100,
//     scanned: 10,
//     lastScanned: null,
//   },
//   {
//     id: '2',
//     name: 'Парфюм LUXE',
//     group: 'Группа B',
//     gtin: '0104631966209013215K9FVM',
//     total: 100,
//     scanned: 50,
//     lastScanned: null,
//   },
//   {
//     id: '3',
//     name: 'Крем для рук',
//     group: 'Группа C',
//     gtin: '0104631966209013215t2DK/',
//     total: 100,
//     scanned: 100,
//     lastScanned: null,
//     completedAt: '2025-09-26T14:27:00.000Z',
//   },
// ];

// export default function ShipmentScannerPage() {
//   const [query, setQuery] = useState('');
//   const [products, setProducts] = useState<Product[]>(() =>
//     // Сразу отсортируем: незаполненные сверху, заполненные внизу
//     sortProducts(initialProducts),
//   );

//   // AudioContext для сигнала
//   const audioCtxRef = useRef<AudioContext | null>(null);

//   // Вспомогательная: сортировка по правилам
//   function sortProducts(list: Product[]) {
//     const incomplete = list
//       .filter((p) => p.scanned < p.total)
//       .sort((a, b) => {
//         // последнее отсканированное — вверх
//         if (a.lastScanned && b.lastScanned) {
//           return new Date(b.lastScanned).getTime() - new Date(a.lastScanned).getTime();
//         }
//         if (a.lastScanned) return -1;
//         if (b.lastScanned) return 1;
//         return 0; // если никто не сканирован — оставить порядок
//       });

//     const complete = list
//       .filter((p) => p.scanned >= p.total)
//       .sort((a, b) => {
//         // более ранние завершения выше (можно поменять)
//         if (a.completedAt && b.completedAt) {
//           return new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime();
//         }
//         return 0;
//       });

//     return [...incomplete, ...complete];
//   }

//   // Вызвать haptics (capacitor) с динамическим импортом; fallback — navigator.vibrate
//   async function triggerHaptics() {
//     try {
//       const mod = await import('@capacitor/haptics');
//       // @ts-ignore — runtime import
//       const { Haptics, ImpactStyle } = mod;
//       if (Haptics && Haptics.impact) {
//         await Haptics.impact({ style: ImpactStyle.Medium });
//         return;
//       }
//     } catch {
//       // ignore
//     }
//     // fallback:
//     if (navigator.vibrate) navigator.vibrate(50);
//   }

//   // Играть короткий beep через WebAudio
//   function playBeep() {
//     try {
//       const ctx =
//         audioCtxRef.current ??
//         new (window.AudioContext ||
//           // @ts-ignore
//           window.webkitAudioContext)();
//       audioCtxRef.current = ctx;

//       if (ctx.state === 'suspended') {
//         ctx.resume().catch(() => {});
//       }

//       const duration = 0.12;
//       const o = ctx.createOscillator();
//       const g = ctx.createGain();
//       o.type = 'sine';
//       o.frequency.value = 1000;
//       g.gain.value = 0.12;

//       o.connect(g);
//       g.connect(ctx.destination);

//       o.start();
//       // плавное отключение
//       g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
//       setTimeout(
//         () => {
//           try {
//             o.stop();
//             o.disconnect();
//             g.disconnect();
//           } catch {}
//         },
//         duration * 1000 + 50,
//       );
//     } catch {
//       // no-op
//     }
//   }

//   // Обработка сканирования
//   // increment — на сколько увеличиваем (можно поставить 1 или 10 в зависимости от бизнеса)
//   function handleScanCode(raw: string, increment = 1) {
//     const code = raw.trim();
//     if (!code) return;

//     let found = false;
//     const now = new Date().toISOString();

//     setProducts((prev) => {
//       const updated = prev.map((p) => {
//         if (p.gtin === code) {
//           found = true;
//           if (p.scanned >= p.total) {
//             // уже закончено
//             return p;
//           }
//           const newScanned = Math.min(p.total, p.scanned + increment);
//           const completedNow = newScanned >= p.total && p.scanned < p.total;
//           return {
//             ...p,
//             scanned: newScanned,
//             lastScanned: now,
//             completedAt: completedNow ? now : (p.completedAt ?? null),
//           };
//         }
//         return p;
//       });

//       const sorted = sortProducts(updated);

//       return sorted;
//     });

//     // если найден — отклики
//     if (found) {
//       // haptics + beep
//       triggerHaptics();
//       playBeep();
//     } else {
//       // можно проиграть другой звук / вибрацию для ошибки
//       if (navigator.vibrate) navigator.vibrate([30, 30, 30]);
//     }

//     setQuery('');
//   }

//   // Обработка Enter в input
//   function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
//     if (e.key === 'Enter') {
//       e.preventDefault();
//       handleScanCode(query);
//     }
//   }

//   // Обработка paste (многие сканеры вставляют текст)
//   function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
//     const text = e.clipboardData.getData('text').trim();
//     if (text) {
//       // немного задержим, чтобы не конфликтовать с onChange
//       setTimeout(() => handleScanCode(text), 20);
//     }
//   }

//   // Если хочешь — можно автоматически фокуситься на input при заходе
//   const inputRef = useRef<HTMLInputElement | null>(null);
//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   return (
//     <div className="p-4 space-y-4 min-h-screen bg-white">
//       {/* Контрагент сверху */}
//       <h2 className="text-lg font-semibold text-center leading-tight">
//         Общество с ограниченной ответственностью <br />
//         "АртПарфюм"
//       </h2>

//       {/* Input с иконкой справа */}
//       <div className="relative">
//         <Input
//           ref={inputRef}
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           onKeyDown={onKeyDown}
//           onPaste={onPaste}
//           placeholder="Введите или отсканируйте GTIN..."
//           className="pr-11 h-12 text-base"
//         />
//         <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
//           <Search className="h-4 w-4 opacity-50" />
//         </div>
//       </div>

//       {/* Список карточек */}
//       <div className="space-y-3 overflow-y-auto pb-10">
//         <AnimatePresence>
//           {products.map((product) => {
//             const isDone = product.scanned >= product.total;
//             const progress = Math.round((product.scanned / product.total) * 100);

//             return (
//               <motion.div
//                 key={product.id}
//                 layout
//                 initial={{ opacity: 0, scale: 0.98, y: 8 }}
//                 animate={{ opacity: 1, scale: 1, y: 0 }}
//                 exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                 transition={{ type: 'spring', stiffness: 300, damping: 28 }}
//               >
//                 <Card
//                   className={`rounded-xl border ${isDone ? 'opacity-60' : 'opacity-100 shadow-sm'}`}
//                 >
//                   <CardContent className="p-3">
//                     {/* header: name + check aligned */}
//                     <div className="flex items-center justify-between">
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-center gap-2">
//                           <p className="font-medium text-base truncate">{product.name}</p>
//                         </div>
//                         <p className="text-sm text-muted-foreground truncate">{product.group}</p>
//                         <p className="text-xs text-muted-foreground truncate">
//                           GTIN: {product.gtin}
//                         </p>
//                       </div>

//                       <div className="ml-3 flex-shrink-0">
//                         {isDone ? (
//                           <CheckCircle className="text-green-600 w-6 h-6" />
//                         ) : (
//                           // пустое пространство чтобы выравнивание было одинаковым
//                           <div style={{ width: 24, height: 24 }} />
//                         )}
//                       </div>
//                     </div>

//                     <div className="mt-3 flex items-center gap-3">
//                       <Progress value={progress} className="h-2 flex-1" />
//                       <div className="w-24 text-right text-sm font-medium">
//                         {product.scanned} / {product.total}
//                       </div>
//                     </div>
//                   </CardContent>
//                 </Card>
//               </motion.div>
//             );
//           })}
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// }

// 'use client';

// import { Card, CardContent } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import { Progress } from '@/components/ui/progress';
// import { useShipmentsStore } from '@/store/shipments';
// import { CheckCircle } from 'lucide-react';
// import { useEffect, useRef, useState } from 'react';

// export default function ScannerPage() {
//   const inputRef = useRef<HTMLInputElement | null>(null);
//   const { shipments, selected, updateReportData } = useShipmentsStore();
//   const [product, setProduct] = useState<any>(null);
//   const [query, setQuery] = useState('');

//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   useEffect(() => {
//     if (!selected) return;
//     const file = shipments.find((s) => s.filename === selected.filename);
//     const report = file?.selectedReports.find((r) => r.id === selected.reportId);
//     setProduct(report?.reportData ?? null);
//   }, [shipments, selected]);

//   if (!product) {
//     return <p className="text-center text-gray-400 mt-10">❌ Нет данных</p>;
//   }

//   const handleScan = async () => {
//     if (!query.trim()) return;

//     // имитация логики — увеличиваем scanned на 1
//     await updateReportData(selected!.reportId, (data) => ({
//       ...data,
//       scanned: Math.min(data.codesCount, (data.scanned ?? 0) + 1),
//     }));

//     setQuery('');
//   };

//   const progress = Math.round(((product.scanned ?? 0) / product.codesCount) * 100);
//   const isDone = progress >= 100;

//   return (
//     <div className="p-4 space-y-5">
//       <h1 className="text-center font-bold text-lg">{product.name}</h1>

//       {/* input */}
//       <Input
//         value={query}
//         ref={inputRef}
//         onChange={(e) => setQuery(e.target.value)}
//         onKeyDown={(e) => e.key === 'Enter' && handleScan()}
//         placeholder="Введите или сканируйте..."
//         className="h-12 text-lg"
//       />

//       {/* карточка прогресса */}
//       <Card className="p-4">
//         <CardContent className="space-y-3">
//           <p>GTIN: {product.gtin}</p>
//           <p>Партия: {product.batch}</p>
//           <div className="flex items-center justify-between">
//             <Progress className="flex-1 mr-3" value={progress} />
//             <span className="text-sm font-medium">
//               {product.scanned ?? 0} / {product.codesCount}
//             </span>
//           </div>

//           {isDone && (
//             <div className="flex justify-center text-green-600">
//               <CheckCircle size={28} />
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }

// 'use client';

// import { Card, CardContent } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import { Progress } from '@/components/ui/progress';
// import { useShipmentsStore } from '@/store/shipments';
// import { AnimatePresence, motion } from 'framer-motion';
// import { CheckCircle, Search } from 'lucide-react';
// import { useEffect, useRef, useState } from 'react';

// type Product = {
//   id: string;
//   name: string;
//   group: string;
//   gtin: string;
//   total: number;
//   scanned: number;
//   lastScanned?: string | null; // ISO string
//   completedAt?: string | null; // ISO string
// };

// /**
//  * Пример начальных данных — подменяй реальными
//  */
// const initialProducts: Product[] = [
//   {
//     id: '1',
//     name: 'Шампунь Botanic',
//     group: 'Группа A',
//     gtin: '0104631966209013215VCqq',
//     total: 100,
//     scanned: 10,
//     lastScanned: null,
//   },
//   {
//     id: '2',
//     name: 'Парфюм LUXE',
//     group: 'Группа B',
//     gtin: '0104631966209013215K9FVM',
//     total: 100,
//     scanned: 50,
//     lastScanned: null,
//   },
//   {
//     id: '3',
//     name: 'Крем для рук',
//     group: 'Группа C',
//     gtin: '0104631966209013215t2DK/',
//     total: 100,
//     scanned: 100,
//     lastScanned: null,
//     completedAt: '2025-09-26T14:27:00.000Z',
//   },
// ];

// export default function ScannerPage() {
//   const inputRef = useRef<HTMLInputElement | null>(null);
//   const { shipments, selected, updateReportData } = useShipmentsStore();

//   const [query, setQuery] = useState('');
//   const [products, setProducts] = useState<any[]>([]);

//   // Audio
//   const audioRef = useRef<AudioContext | null>(null);

//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   useEffect(() => {
//     if (!selected) return;

//     const file = shipments.find((s) => s.filename === selected.filename);
//     const rows = file?.selectedReports ?? [];

//     const mapped = rows.map((r) => ({
//       ...r.reportData,
//     }));

//     setProducts(sort(mapped));
//   }, [shipments, selected]);

//   const sort = (list: any[]) => {
//     const incomplete = list
//       .filter((p) => (p.scanned ?? 0) < p.codesCount)
//       .sort((a, b) => {
//         if (a.lastScanned && b.lastScanned) {
//           return new Date(b.lastScanned).getTime() - new Date(a.lastScanned).getTime();
//         }
//         if (a.lastScanned) return -1;
//         if (b.lastScanned) return 1;
//         return 0;
//       });

//     const complete = list.filter((p) => (p.scanned ?? 0) >= p.codesCount);

//     return [...incomplete, ...complete];
//   };

//   const playBeep = () => {
//     const ctx =
//       audioRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
//     audioRef.current = ctx;

//     const osc = ctx.createOscillator();
//     const gain = ctx.createGain();

//     osc.type = 'sine';
//     osc.frequency.value = 1100;
//     gain.gain.value = 0.15;

//     osc.connect(gain);
//     gain.connect(ctx.destination);

//     osc.start();
//     gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.12);

//     setTimeout(() => osc.stop(), 200);
//   };

//   const vibrate = () => {
//     if (navigator?.vibrate) navigator.vibrate(60);
//   };

//   const handleScan = async (code: string) => {
//     if (!code.trim()) return;

//     const now = new Date().toISOString();

//     let found = false;

//     for (const p of products) {
//       if (p.gtin === code.trim()) {
//         found = true;

//         await updateReportData(p.id, (data) => {
//           const newScanned = Math.min(data.codesCount, (data.scanned ?? 0) + 1);
//           return {
//             ...data,
//             scanned: newScanned,
//             lastScanned: now,
//             completedAt:
//               newScanned >= data.codesCount && !(data.completedAt ?? null)
//                 ? now
//                 : (data.completedAt ?? null),
//           };
//         });

//         vibrate();
//         playBeep();
//       }
//     }

//     if (!found) navigator?.vibrate?.([30, 30, 30]);

//     setQuery('');
//   };

//   const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === 'Enter') {
//       e.preventDefault();
//       handleScan(query);
//     }
//   };

//   return (
//     <div className="p-4 space-y-4 min-h-screen bg-white">
//       <div className="relative">
//         <Input
//           ref={inputRef}
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           onKeyDown={onKeyDown}
//           placeholder="Сканируйте или вводите GTIN..."
//           className="h-12 text-lg pr-10"
//         />
//         <Search className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50" size={18} />
//       </div>

//       <AnimatePresence>
//         {products.map((p) => {
//           const progress = Math.round(((p.scanned ?? 0) / p.codesCount) * 100);
//           const isDone = progress >= 100;

//           return (
//             <motion.div
//               key={p.id}
//               layout
//               initial={{ opacity: 0, scale: 0.98, y: 10 }}
//               animate={{ opacity: 1, scale: 1, y: 0 }}
//               transition={{ type: 'spring', stiffness: 280, damping: 26 }}
//             >
//               <Card className={`border rounded-xl ${isDone ? 'opacity-50' : ''}`}>
//                 <CardContent className="p-3 space-y-2">
//                   <div className="flex justify-between items-center">
//                     <div className="flex-1 min-w-0">
//                       <p className="font-semibold truncate">{p.name}</p>
//                       <p className="text-xs text-gray-500 truncate">GTIN: {p.gtin}</p>
//                     </div>

//                     {isDone && <CheckCircle className="text-green-600" size={22} />}
//                   </div>

//                   <div className="flex items-center gap-3">
//                     <Progress value={progress} className="flex-1 h-2" />
//                     <span className="font-semibold text-sm">
//                       {p.scanned ?? 0} / {p.codesCount}
//                     </span>
//                   </div>
//                 </CardContent>
//               </Card>
//             </motion.div>
//           );
//         })}
//       </AnimatePresence>
//     </div>
//   );
// }

// 'use client';

// import { Card, CardContent } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import { Progress } from '@/components/ui/progress';
// import { useShipmentsStore } from '@/store/shipments';
// import { AnimatePresence, motion } from 'framer-motion';
// import { CheckCircle, Package, Palette, Search } from 'lucide-react';
// import { useEffect, useRef, useState } from 'react';

// type Product = {
//   id: string;
//   name: string;
//   batch: string;
//   quantity: number;
//   scanned: number;
//   lastScanned?: string | null;
//   completedAt?: string | null;
//   codes: {
//     pallets: {
//       name: string;
//       boxes: {
//         boxLabel: string;
//         count: number;
//         isScanned: boolean;
//       }[];
//     }[];
//   };
// };

// export default function ScannerPage() {
//   const inputRef = useRef<HTMLInputElement | null>(null);
//   const { shipments, selected, updateReportCodes } = useShipmentsStore();

//   const [query, setQuery] = useState('');
//   const [products, setProducts] = useState<Product[]>([]);

//   // Audio
//   const audioRef = useRef<AudioContext | null>(null);

//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   useEffect(() => {
//     if (!selected) return;

//     const file = shipments.find((s) => s.filename === selected.filename);
//     const reports = file?.selectedReports ?? [];

//     // Преобразуем данные в формат Product
//     const mappedProducts: Product[] = reports.map((report) => ({
//       id: report.id,
//       name: report.name,
//       batch: report.batch,
//       quantity: report.quantity,
//       scanned: calculateTotalScanned(report.codes),
//       codes: report.codes,
//     }));

//     setProducts(sort(mappedProducts));
//   }, [shipments, selected]);

//   // Функция для расчета общего количества отсканированных продуктов
//   const calculateTotalScanned = (codes: Product['codes']): number => {
//     let totalScanned = 0;
//     codes.pallets.forEach((pallet) => {
//       pallet.boxes.forEach((box) => {
//         if (box.isScanned) {
//           totalScanned += box.count;
//         }
//       });
//     });
//     return totalScanned;
//   };

//   const sort = (list: Product[]) => {
//     const incomplete = list
//       .filter((p) => p.scanned < p.quantity)
//       .sort((a, b) => {
//         if (a.lastScanned && b.lastScanned) {
//           return new Date(b.lastScanned).getTime() - new Date(a.lastScanned).getTime();
//         }
//         if (a.lastScanned) return -1;
//         if (b.lastScanned) return 1;
//         return 0;
//       });

//     const complete = list.filter((p) => p.scanned >= p.quantity);

//     return [...incomplete, ...complete];
//   };

//   const playBeep = () => {
//     const ctx =
//       audioRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
//     audioRef.current = ctx;

//     const osc = ctx.createOscillator();
//     const gain = ctx.createGain();

//     osc.type = 'sine';
//     osc.frequency.value = 1100;
//     gain.gain.value = 0.15;

//     osc.connect(gain);
//     gain.connect(ctx.destination);

//     osc.start();
//     gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.12);

//     setTimeout(() => osc.stop(), 200);
//   };

//   const vibrate = () => {
//     if (navigator?.vibrate) navigator.vibrate(60);
//   };

//   // Функция для сканирования коробочной этикетки
//   const scanBox = (product: Product, boxLabel: string): number => {
//     let scannedCount = 0;

//     product.codes.pallets.forEach((pallet) => {
//       pallet.boxes.forEach((box) => {
//         if (box.boxLabel === boxLabel && !box.isScanned) {
//           box.isScanned = true;
//           scannedCount = box.count;
//         }
//       });
//     });

//     return scannedCount;
//   };

//   // Функция для сканирования паллетной этикетки
//   const scanPallet = (product: Product, palletName: string): number => {
//     let scannedCount = 0;

//     product.codes.pallets.forEach((pallet) => {
//       if (pallet.name === palletName) {
//         pallet.boxes.forEach((box) => {
//           if (!box.isScanned) {
//             box.isScanned = true;
//             scannedCount += box.count;
//           }
//         });
//       }
//     });

//     return scannedCount;
//   };

//   const handleScan = async (code: string) => {
//     if (!code.trim()) return;

//     const now = new Date().toISOString();
//     let found = false;
//     let scannedCount = 0;

//     const updatedProducts = products.map((product) => {
//       // Проверяем коробочные этикетки
//       for (const pallet of product.codes.pallets) {
//         for (const box of pallet.boxes) {
//           if (box.boxLabel === code.trim() && !box.isScanned) {
//             found = true;
//             box.isScanned = true;
//             scannedCount = box.count;
//             break;
//           }
//         }
//         if (found) break;
//       }

//       // Проверяем паллетные этикетки
//       if (!found) {
//         for (const pallet of product.codes.pallets) {
//           if (pallet.name === code.trim()) {
//             found = true;
//             let palletScannedCount = 0;
//             pallet.boxes.forEach((box) => {
//               if (!box.isScanned) {
//                 box.isScanned = true;
//                 palletScannedCount += box.count;
//               }
//             });
//             scannedCount = palletScannedCount;
//             break;
//           }
//         }
//       }

//       if (found) {
//         const newScanned = product.scanned + scannedCount;
//         return {
//           ...product,
//           scanned: newScanned,
//           lastScanned: now,
//           completedAt: newScanned >= product.quantity ? now : product.completedAt,
//         };
//       }

//       return product;
//     });

//     if (found) {
//       // Обновляем данные в store
//       const scannedProduct = updatedProducts.find((p) => p.lastScanned === now);
//       if (scannedProduct) {
//         await updateReportCodes(scannedProduct.id, (codes) => ({
//           ...scannedProduct.codes,
//         }));
//       }

//       setProducts(sort(updatedProducts));
//       vibrate();
//       playBeep();
//     } else {
//       // Не найдено - вибрация ошибки
//       navigator?.vibrate?.([30, 30, 30]);
//     }

//     setQuery('');
//   };

//   const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === 'Enter') {
//       e.preventDefault();
//       handleScan(query);
//     }
//   };

//   // Функция для получения статистики по паллетам и коробкам
//   const getScanStats = (product: Product) => {
//     const totalBoxes = product.codes.pallets.reduce(
//       (total, pallet) => total + pallet.boxes.length,
//       0,
//     );
//     const scannedBoxes = product.codes.pallets.reduce(
//       (total, pallet) => total + pallet.boxes.filter((box) => box.isScanned).length,
//       0,
//     );
//     const totalPallets = product.codes.pallets.length;
//     const scannedPallets = product.codes.pallets.filter((pallet) =>
//       pallet.boxes.every((box) => box.isScanned),
//     ).length;

//     return { totalBoxes, scannedBoxes, totalPallets, scannedPallets };
//   };

//   return (
//     <div className="p-4 space-y-4 min-h-screen bg-white">
//       <div className="relative">
//         <Input
//           ref={inputRef}
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           onKeyDown={onKeyDown}
//           placeholder="Сканируйте коробочную или паллетную этикетку..."
//           className="h-12 text-lg pr-10"
//         />
//         <Search className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50" size={18} />
//       </div>

//       <AnimatePresence>
//         {products.map((p) => {
//           const progress = Math.round((p.scanned / p.quantity) * 100);
//           const isDone = progress >= 100;
//           const stats = getScanStats(p);

//           return (
//             <motion.div
//               key={p.id}
//               layout
//               initial={{ opacity: 0, scale: 0.98, y: 10 }}
//               animate={{ opacity: 1, scale: 1, y: 0 }}
//               transition={{ type: 'spring', stiffness: 280, damping: 26 }}
//             >
//               <Card className={`border rounded-xl ${isDone ? 'opacity-50' : ''}`}>
//                 <CardContent className="p-3 space-y-2">
//                   <div className="flex justify-between items-center">
//                     <div className="flex-1 min-w-0">
//                       <p className="font-semibold truncate">{p.name}</p>
//                       <p className="text-xs text-gray-500 truncate">Партия: {p.batch}</p>
//                     </div>

//                     {isDone && <CheckCircle className="text-green-600" size={22} />}
//                   </div>

//                   <div className="flex items-center gap-3">
//                     <Progress value={progress} className="flex-1 h-2" />
//                     <span className="font-semibold text-sm">
//                       {p.scanned} / {p.quantity}
//                     </span>
//                   </div>

//                   {/* Статистика по паллетам и коробкам */}
//                   <div className="flex justify-between text-xs text-gray-500">
//                     <div className="flex items-center gap-1">
//                       <Palette size={14} />
//                       <span>
//                         Паллеты: {stats.scannedPallets}/{stats.totalPallets}
//                       </span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <Package size={14} />
//                       <span>
//                         Коробки: {stats.scannedBoxes}/{stats.totalBoxes}
//                       </span>
//                     </div>
//                   </div>

//                   {/* Детали по паллетам */}
//                   <div className="space-y-1">
//                     {p.codes.pallets.map((pallet, index) => (
//                       <div key={pallet.name} className="text-xs">
//                         <div className="flex justify-between">
//                           <span className="font-medium">
//                             Паллета {index + 1}: {pallet.name}
//                           </span>
//                           <span
//                             className={
//                               pallet.boxes.every((box) => box.isScanned)
//                                 ? 'text-green-600'
//                                 : 'text-gray-500'
//                             }
//                           >
//                             {pallet.boxes.filter((box) => box.isScanned).length}/
//                             {pallet.boxes.length}
//                           </span>
//                         </div>
//                         <div className="flex flex-wrap gap-1 mt-1">
//                           {pallet.boxes.map((box) => (
//                             <span
//                               key={box.boxLabel}
//                               className={`px-1 rounded text-xs ${
//                                 box.isScanned
//                                   ? 'bg-green-100 text-green-800'
//                                   : 'bg-gray-100 text-gray-600'
//                               }`}
//                             >
//                               {box.boxLabel}
//                             </span>
//                           ))}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </CardContent>
//               </Card>
//             </motion.div>
//           );
//         })}
//       </AnimatePresence>
//     </div>
//   );
// }

'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useShipmentsStore } from '@/store/shipments';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, Package, Palette, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type Product = {
  id: string;
  name: string;
  batch: string;
  quantity: number;
  scanned: number;
  lastScanned?: string | null;
  completedAt?: string | null;
  codes: {
    pallets: {
      name: string;
      boxes: {
        boxLabel: string;
        count: number;
        isScanned: boolean;
      }[];
    }[];
  };
};

export default function ScannerPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { shipments, selected, updateReportCodes } = useShipmentsStore();

  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);

  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!selected) {
      console.log('❌ No selected report in ScannerPage');
      return;
    }

    console.log('🎯 ScannerPage selected:', selected);

    const file = shipments.find((s) => s.filename === selected.filename);
    const reports = file?.selectedReports ?? [];

    console.log('📄 File found:', file?.filename);

    const mappedProducts: Product[] = reports.map((report) => ({
      id: report.id,
      name: report.name,
      batch: report.batch,
      quantity: report.quantity,
      scanned: calculateTotalScanned(report.codes),
      codes: report.codes,
    }));

    setProducts(sort(mappedProducts));
  }, [shipments, selected]);

  const calculateTotalScanned = (codes: Product['codes']): number => {
    let totalScanned = 0;
    codes.pallets.forEach((pallet) => {
      pallet.boxes.forEach((box) => {
        if (box.isScanned) {
          totalScanned += box.count;
        }
      });
    });
    return totalScanned;
  };

  const sort = (list: Product[]) => {
    const incomplete = list
      .filter((p) => p.scanned < p.quantity)
      .sort((a, b) => {
        if (a.lastScanned && b.lastScanned) {
          return new Date(b.lastScanned).getTime() - new Date(a.lastScanned).getTime();
        }
        if (a.lastScanned) return -1;
        if (b.lastScanned) return 1;
        return 0;
      });

    const complete = list.filter((p) => p.scanned >= p.quantity);
    return [...incomplete, ...complete];
  };

  const playBeep = () => {
    const ctx =
      audioRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
    audioRef.current = ctx;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 1100;
    gain.gain.value = 0.15;

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.12);
    setTimeout(() => osc.stop(), 200);
  };

  const vibrate = () => {
    if (navigator?.vibrate) navigator.vibrate(60);
  };

  const updateProduct = async (updatedProduct: Product) => {
    try {
      console.log('🔄 updateProduct called for:', updatedProduct.id);
      console.log('📦 New scanned count:', updatedProduct.scanned);

      const updatedProducts = products.map((p) =>
        p.id === updatedProduct.id ? updatedProduct : p,
      );
      setProducts(sort(updatedProducts));

      console.log('💾 Calling updateReportCodes...');
      await updateReportCodes(updatedProduct.id, () => updatedProduct.codes);
      console.log('✅ updateReportCodes completed');
    } catch (error) {
      console.error('❌ Error in updateProduct:', error);
    }
  };

  const scanBox = async (product: Product, boxLabel: string): Promise<number> => {
    let scannedCount = 0;
    const updatedProduct = { ...product };

    updatedProduct.codes.pallets.forEach((pallet) => {
      pallet.boxes.forEach((box) => {
        if (box.boxLabel === boxLabel && !box.isScanned) {
          box.isScanned = true;
          scannedCount = box.count;
        }
      });
    });

    if (scannedCount > 0) {
      updatedProduct.scanned = calculateTotalScanned(updatedProduct.codes);
      updatedProduct.lastScanned = new Date().toISOString();
      if (updatedProduct.scanned >= updatedProduct.quantity && !updatedProduct.completedAt) {
        updatedProduct.completedAt = new Date().toISOString();
      }
      await updateProduct(updatedProduct);
    }

    return scannedCount;
  };

  const scanPallet = async (product: Product, palletName: string): Promise<number> => {
    let scannedCount = 0;
    const updatedProduct = { ...product };

    updatedProduct.codes.pallets.forEach((pallet) => {
      if (pallet.name === palletName) {
        pallet.boxes.forEach((box) => {
          if (!box.isScanned) {
            box.isScanned = true;
            scannedCount += box.count;
          }
        });
      }
    });

    if (scannedCount > 0) {
      updatedProduct.scanned = calculateTotalScanned(updatedProduct.codes);
      updatedProduct.lastScanned = new Date().toISOString();
      if (updatedProduct.scanned >= updatedProduct.quantity && !updatedProduct.completedAt) {
        updatedProduct.completedAt = new Date().toISOString();
      }
      await updateProduct(updatedProduct);
    }

    return scannedCount;
  };

  const unscanBox = async (product: Product, boxLabel: string) => {
    const updatedProduct = { ...product };
    let unscannedCount = 0;

    updatedProduct.codes.pallets.forEach((pallet) => {
      pallet.boxes.forEach((box) => {
        if (box.boxLabel === boxLabel && box.isScanned) {
          box.isScanned = false;
          unscannedCount = box.count;
        }
      });
    });

    if (unscannedCount > 0) {
      updatedProduct.scanned = calculateTotalScanned(updatedProduct.codes);
      if (updatedProduct.scanned < updatedProduct.quantity) {
        updatedProduct.completedAt = null;
      }
      await updateProduct(updatedProduct);
    }
  };

  const unscanPallet = async (product: Product, palletName: string) => {
    const updatedProduct = { ...product };
    let unscannedCount = 0;

    updatedProduct.codes.pallets.forEach((pallet) => {
      if (pallet.name === palletName) {
        pallet.boxes.forEach((box) => {
          if (box.isScanned) {
            box.isScanned = false;
            unscannedCount += box.count;
          }
        });
      }
    });

    if (unscannedCount > 0) {
      updatedProduct.scanned = calculateTotalScanned(updatedProduct.codes);
      if (updatedProduct.scanned < updatedProduct.quantity) {
        updatedProduct.completedAt = null;
      }
      await updateProduct(updatedProduct);
    }
  };

  const handleScan = async (code: string) => {
    if (!code.trim()) return;

    let found = false;
    let scannedCount = 0;

    for (const product of products) {
      for (const pallet of product.codes.pallets) {
        for (const box of pallet.boxes) {
          if (box.boxLabel === code.trim() && !box.isScanned) {
            found = true;
            scannedCount = await scanBox(product, code.trim());
            break;
          }
        }
        if (found) break;
      }

      if (!found) {
        for (const pallet of product.codes.pallets) {
          if (pallet.name === code.trim()) {
            found = true;
            scannedCount = await scanPallet(product, code.trim());
            break;
          }
        }
      }

      if (found) break;
    }

    if (found && scannedCount > 0) {
      vibrate();
      playBeep();
    } else if (!found) {
      navigator?.vibrate?.([30, 30, 30]);
    }

    setQuery('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleScan(query);
    }
  };

  const getScanStats = (product: Product) => {
    const totalBoxes = product.codes.pallets.reduce(
      (total, pallet) => total + pallet.boxes.length,
      0,
    );
    const scannedBoxes = product.codes.pallets.reduce(
      (total, pallet) => total + pallet.boxes.filter((box) => box.isScanned).length,
      0,
    );
    const totalPallets = product.codes.pallets.length;
    const scannedPallets = product.codes.pallets.filter((pallet) =>
      pallet.boxes.every((box) => box.isScanned),
    ).length;

    return { totalBoxes, scannedBoxes, totalPallets, scannedPallets };
  };

  return (
    <div className="p-4 space-y-4 min-h-screen bg-white">
      <div className="relative">
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Сканируйте коробочную или паллетную этикетку..."
          className="h-12 text-lg pr-10"
        />
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50" size={18} />
      </div>

      <AnimatePresence>
        {products.map((p) => {
          const progress = Math.round((p.scanned / p.quantity) * 100);
          const isDone = progress >= 100;
          const stats = getScanStats(p);

          return (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            >
              <Card className={`border rounded-xl ${isDone ? 'opacity-50' : ''}`}>
                <CardContent className="p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{p.name}</p>
                      <p className="text-xs text-gray-500 truncate">Партия: {p.batch}</p>
                    </div>
                    {isDone && <CheckCircle className="text-green-600" size={22} />}
                  </div>

                  <div className="flex items-center gap-3">
                    <Progress value={progress} className="flex-1 h-2" />
                    <span className="font-semibold text-sm">
                      {p.scanned} / {p.quantity}
                    </span>
                  </div>

                  <div className="flex justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Palette size={14} />
                      <span>
                        Паллеты: {stats.scannedPallets}/{stats.totalPallets}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Package size={14} />
                      <span>
                        Коробки: {stats.scannedBoxes}/{stats.totalBoxes}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {p.codes.pallets.map((pallet, index) => (
                      <div key={pallet.name} className="text-xs border rounded-lg p-2">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">
                            Паллета {index + 1}: {pallet.name}
                          </span>
                          <span
                            className={
                              pallet.boxes.every((box) => box.isScanned)
                                ? 'text-green-600'
                                : 'text-gray-500'
                            }
                          >
                            {pallet.boxes.filter((box) => box.isScanned).length}/
                            {pallet.boxes.length}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {pallet.boxes.map((box) => (
                            <div key={box.boxLabel} className="relative group">
                              <span
                                className={`px-2 py-1 rounded text-xs border ${
                                  box.isScanned
                                    ? 'bg-green-100 text-green-800 border-green-300'
                                    : 'bg-gray-100 text-gray-600 border-gray-300'
                                }`}
                              >
                                {box.boxLabel}
                              </span>
                              {box.isScanned && (
                                <button
                                  onClick={() => unscanBox(p, box.boxLabel)}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <X size={10} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                        {pallet.boxes.some((box) => box.isScanned) && (
                          <button
                            onClick={() => unscanPallet(p, pallet.name)}
                            className="mt-2 text-xs text-red-600 hover:text-red-800 flex items-center gap-1"
                          >
                            <X size={12} />
                            Отменить всю паллету
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
