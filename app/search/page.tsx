'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { detectTarget, useScanCode, useShipmentOne, useUnscanCode } from '@/hooks/use-android';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, Package, Palette, Search, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

interface ScannedCode {
  type: 'BOX' | 'PALLET';
  id: string;
  count: number;
}

interface Box {
  boxLabel: string;
  count: number;
  isScanned: boolean;
}

interface Pallet {
  name: string | null;
  boxes: Box[];
}

interface Label {
  id: string;
  quantity: number;
  name: string;
  status: string;
  codes: {
    pallets: Pallet[];
  };
}

interface ShipmentData {
  labels: Label[];
  group?: string;
  shipping_doc?: string;
  nomer_tn?: string;
  country?: string;
  price?: string;
  currency?: string;
  comment?: string;
  operation_date?: string;
  agents?: string[];
}

interface Product {
  id: string;
  name: string;
  batch?: string;
  quantity: number;
  scanned: number;
  status: string;
  scannedCodes: ScannedCode[];
  pallets: Pallet[];
}

export default function ScannerPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const shipmentName = searchParams.get('shipment') || '';

  const { data: shipment, isLoading, isError, refetch } = useShipmentOne(shipmentName);

  const scanMutation = useScanCode(shipmentName);
  const unscanMutation = useUnscanCode(shipmentName);

  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!shipment?.labels || shipment.labels.length === 0) return;

    console.log('Shipment data structure:', shipment);
    if (shipment.labels[0]) {
      console.log('First label structure:', shipment.labels[0]);
    }

    const mappedProducts: Product[] = shipment.labels.map((label: Label, index: number) => {
      let scannedCodes: ScannedCode[] = [];

      if (Array.isArray((label as any).codes)) {
        scannedCodes = (label as any).codes;
      } else if (Array.isArray((label as any).scannedCodes)) {
        scannedCodes = (label as any).scannedCodes;
      } else if ((shipment as any).codes && Array.isArray((shipment as any).codes)) {
        scannedCodes = (shipment as any).codes;
      }

      const scannedFromJson = scannedCodes.reduce((sum, code) => sum + (code.count || 0), 0);

      return {
        id: label.id || `product-${index}`,
        name: label.name || `Продукт ${label.id || index}`,
        batch: label.id,
        quantity: label.quantity,
        scanned: scannedFromJson,
        status: label.status,
        scannedCodes: scannedCodes,
        pallets: label.codes?.pallets || [],
      };
    });

    const incomplete = mappedProducts
      .filter((p) => p.scanned < p.quantity)
      .sort((a, b) => b.scanned - a.scanned);

    const complete = mappedProducts.filter((p) => p.scanned >= p.quantity);
    setProducts([...incomplete, ...complete]);
  }, [shipment]);

  // Звуковой сигнал при сканировании
  const playBeep = () => {
    try {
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
    } catch (error) {
      console.warn('Audio not supported:', error);
    }
  };

  const vibrate = () => navigator?.vibrate?.(60);

  const handleScan = async (code: string) => {
    if (!code.trim()) return;

    try {
      const target = detectTarget(code);

      const response = await scanMutation.mutateAsync({
        code: code.trim(),
        target,
      });

      console.log('Scan successful:', response);

      // Обновляем данные после успешного сканирования
      await refetch();

      // Визуальная и звуковая обратная связь
      vibrate();
      playBeep();
      setQuery('');
    } catch (error: any) {
      console.error('Scan error:', error);

      // Вибрация ошибки
      navigator?.vibrate?.([30, 30, 30]);

      // Можно показать сообщение об ошибке
      alert(error?.response?.data?.message || 'Ошибка сканирования');

      setQuery('');
    }
  };

  // Обработчик отмены сканирования коробки
  const handleUnscanBox = async (boxId: string) => {
    try {
      await unscanMutation.mutateAsync({
        code: boxId,
        target: 'BOX',
      });

      await refetch();
      playBeep();
    } catch (error: any) {
      console.error('Unscan error:', error);
      alert(error?.response?.data?.message || 'Ошибка отмены сканирования');
    }
  };

  // Обработчик отмены сканирования паллеты
  const handleUnscanPallet = async (palletId: string) => {
    try {
      await unscanMutation.mutateAsync({
        code: palletId,
        target: 'PALLET',
      });

      await refetch();
      playBeep();
    } catch (error: any) {
      console.error('Unscan pallet error:', error);
      alert(error?.response?.data?.message || 'Ошибка отмены сканирования паллеты');
    }
  };

  // Обработка нажатия клавиши Enter в поле ввода
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleScan(query);
    }
  };

  // Получение статистики по сканированию
  const getScanStats = (product: Product) => {
    const boxCodes = product.scannedCodes.filter((c) => c.type === 'BOX');
    const palletCodes = product.scannedCodes.filter((c) => c.type === 'PALLET');

    return {
      scannedBoxes: boxCodes.length,
      scannedPallets: palletCodes.length,
      scannedBoxCount: boxCodes.reduce((sum, code) => sum + code.count, 0),
      scannedPalletCount: palletCodes.reduce((sum, code) => sum + code.count, 0),
    };
  };

  // Статусы загрузки
  if (isLoading) {
    return (
      <div className="p-4 min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Загрузка данных отгрузки...</p>
        </div>
      </div>
    );
  }

  if (isError || !shipment) {
    return (
      <div className="p-4 min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">Ошибка загрузки отгрузки</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Назад
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 min-h-screen bg-white">
      {/* Заголовок с информацией об отгрузке */}
      <div className="bg-gray-50 rounded-lg p-3 mb-2">
        <h1 className="font-bold text-lg">Отгрузка: {shipmentName}</h1>
        {shipment.shipping_doc && (
          <p className="text-sm text-gray-600">Документ: {shipment.shipping_doc}</p>
        )}
        {shipment.agents && <p className="text-sm text-gray-600">Агенты: {shipment.agents}</p>}
      </div>

      {/* Поле для сканирования */}
      <div className="relative">
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Сканируйте коробочную или паллетную этикетку..."
          className="h-12 text-lg pr-10"
          disabled={scanMutation.isPending || unscanMutation.isPending}
        />
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50" size={18} />
      </div>

      {/* Индикаторы загрузки */}
      {(scanMutation.isPending || unscanMutation.isPending) && (
        <div className="text-center text-sm text-blue-600">Обработка запроса...</div>
      )}

      {/* Список продуктов */}
      <AnimatePresence>
        {products.map((product) => {
          const progress =
            product.quantity > 0 ? Math.round((product.scanned / product.quantity) * 100) : 0;
          const isDone = progress >= 100;
          const stats = getScanStats(product);

          return (
            <motion.div
              key={product.id} // УНИКАЛЬНЫЙ КЛЮЧ!
              layout
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            >
              <Card
                className={`border rounded-xl transition-all ${isDone ? 'opacity-60' : 'hover:shadow-md'}`}
              >
                <CardContent className="p-4 space-y-3">
                  {/* Заголовок продукта */}
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-base truncate">{product.name}</p>
                      <p className="text-sm text-gray-500 truncate">GTIN: {product.batch}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            product.status === 'SHIPPED'
                              ? 'bg-green-100 text-green-800'
                              : product.status === 'RESERVE'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {product.status === 'SHIPPED'
                            ? 'Отгружено'
                            : product.status === 'RESERVE'
                              ? 'В резерве'
                              : 'В наличии'}
                        </span>
                      </div>
                    </div>
                    {isDone && (
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle size={22} />
                        <span className="text-sm font-medium">Готово</span>
                      </div>
                    )}
                  </div>

                  {/* Прогресс бар */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <Progress value={progress} className="flex-1 h-2" />
                      <span className="font-semibold text-sm ml-3 min-w-[80px] text-right">
                        {product.scanned} / {product.quantity}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 text-center">{progress}% выполнено</div>
                  </div>

                  {/* Статистика сканирования */}
                  <div className="flex justify-between text-xs text-gray-600 pt-2 border-t">
                    <div className="flex items-center gap-1">
                      <Palette size={14} />
                      <span>Паллеты: {stats.scannedPallets}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Package size={14} />
                      <span>Коробки: {stats.scannedBoxes}</span>
                    </div>
                  </div>

                  {/* Отсканированные коды из JSON */}
                  {product.scannedCodes.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs font-medium text-gray-700 mb-2">
                        Отсканированные коды ({product.scannedCodes.length}):
                      </p>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {product.scannedCodes.map((code, index) => (
                          <div
                            key={`${code.type}-${code.id}-${index}`} // УНИКАЛЬНЫЙ КЛЮЧ!
                            className="flex items-center justify-between text-sm bg-gray-50 rounded-lg p-2 hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-1 rounded text-xs font-medium ${
                                  code.type === 'PALLET'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-green-100 text-green-800'
                                }`}
                              >
                                {code.type === 'PALLET' ? 'Паллета' : 'Коробка'}
                              </span>
                              <div className="flex flex-col">
                                <span className="font-mono text-xs truncate max-w-[120px]">
                                  {code.id}
                                </span>
                                <span className="text-xs text-gray-500">{code.count} шт.</span>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                if (code.type === 'PALLET') {
                                  handleUnscanPallet(code.id);
                                } else {
                                  handleUnscanBox(code.id);
                                }
                              }}
                              className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                              title="Отменить сканирование"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Паллеты и коробки из codes.pallets */}
                  {product.pallets && product.pallets.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs font-medium text-gray-700 mb-2">
                        Структура ({product.pallets.length} паллет):
                      </p>
                      <div className="space-y-2">
                        {product.pallets.map((pallet, palletIndex) => (
                          <div
                            key={`pallet-${palletIndex}-${pallet.name || 'unnamed'}`} // УНИКАЛЬНЫЙ КЛЮЧ!
                            className="text-xs bg-blue-50 rounded-lg p-2"
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-medium">
                                Паллета {palletIndex + 1}: {pallet.name || 'Без имени'}
                              </span>
                              <span className="text-gray-600">{pallet.boxes.length} коробок</span>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {pallet.boxes.map((box, boxIndex) => (
                                <span
                                  key={`box-${boxIndex}-${box.boxLabel}`} // УНИКАЛЬНЫЙ КЛЮЧ!
                                  className={`px-2 py-1 rounded text-xs ${
                                    box.isScanned
                                      ? 'bg-green-100 text-green-800 border border-green-300'
                                      : 'bg-gray-100 text-gray-600 border border-gray-300'
                                  }`}
                                >
                                  {box.boxLabel}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Кнопка отмены всех сканирований для продукта */}
                  {product.scannedCodes.length > 0 && (
                    <div className="flex justify-end pt-2">
                      <button
                        onClick={async () => {
                          // Отменяем все сканирования для этого продукта
                          for (const code of product.scannedCodes) {
                            try {
                              if (code.type === 'PALLET') {
                                await unscanMutation.mutateAsync({
                                  code: code.id,
                                  target: 'PALLET',
                                });
                              } else {
                                await unscanMutation.mutateAsync({
                                  code: code.id,
                                  target: 'BOX',
                                });
                              }
                            } catch (error) {
                              console.error('Error unscaning code:', error);
                            }
                          }
                          await refetch();
                        }}
                        className="text-xs text-red-600 hover:text-red-800 hover:underline"
                      >
                        Отменить все сканирования
                      </button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Информация об отгрузке внизу */}
      {products.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">Нет данных для отображения</p>
        </div>
      )}

      {/* Итоговая статистика */}
      <div className="mt-6 pt-4 border-t">
        <div className="flex justify-between items-center text-sm">
          <div>
            <span className="font-medium">Всего продуктов: </span>
            <span className="text-gray-600">{products.length}</span>
          </div>
          <div>
            <span className="font-medium">Выполнено: </span>
            <span className="text-green-600">
              {products.filter((p) => p.scanned >= p.quantity).length}
            </span>
          </div>
          <button
            onClick={() => refetch()}
            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors"
          >
            Обновить
          </button>
        </div>
      </div>
    </div>
  );
}
