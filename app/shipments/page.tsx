'use client';

import { Card } from '@/components/ui/card';
import { useShipmentsAll } from '@/hooks/use-android';
import { useRouter } from 'next/navigation';

export default function WarehouseScreen() {
  const router = useRouter();
  const { data: shipments, isLoading, isError } = useShipmentsAll();

  if (isLoading) return <div>Загрузка...</div>;
  if (isError || !shipments) return <div>Ошибка загрузки</div>;
  if (shipments.length === 0)
    return <p className="text-center text-gray-500 py-10">📁 Нет сохранённых задач</p>;

  return (
    <div className="px-4 py-6 space-y-6">
      <h1 className="text-xl font-bold">Задания на складе</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shipments.map((task, index) => (
          <Card
            key={task.name || `task-${index}`}
            className="p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition active:scale-95"
          >
            <div className="space-y-2">
              <p className="font-semibold text-lg truncate">{task.data.agents}</p>
              <p className="text-sm text-muted-foreground">Заявка №: {task.data.nomer_tn}</p>
              <p className="text-sm text-muted-foreground">
                Дата отгрузки: {new Date(task.data.operation_date).toLocaleDateString()}
              </p>
              <p className="text-sm text-muted-foreground">Doc ID: {task.data.shipping_doc}</p>

              {task.data.labels.length === 0 ? (
                <p className="text-xs text-center text-gray-400 mt-2">Нет доступных фасовок</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {task.data.labels.map((report, reportIndex) => (
                    <Card
                      key={report.id || `report-${reportIndex}`}
                      className="p-3 rounded-lg shadow-inner hover:shadow-md cursor-pointer transition active:scale-95"
                      onClick={() => {
                        // Передаём через URL
                        const shipmentParam = encodeURIComponent(task.name);
                        const reportParam = encodeURIComponent(report.id);

                        router.push(`/search?shipment=${shipmentParam}&report=${reportParam}`);
                      }}
                    >
                      <p className="font-medium truncate">{report.name || report.id}</p>
                      <p className="text-xs text-muted-foreground">Партия: {task.data.nomer_tn}</p>
                      <p className="text-xs text-muted-foreground">Статус: {report.status}</p>
                      <p className="text-xs text-muted-foreground">Количество: {report.quantity}</p>
                      {/* <p className="text-xs text-muted-foreground">
                        Паллет: {report.codes.pallets.length}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Всего коробок:{' '}
                        {report.codes.pallets.reduce(
                          (total, pallet) => total + pallet.boxes.length,
                          0,
                        )}
                      </p> */}
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <p className="text-xs text-muted-foreground mt-2 truncate">Файл: {task.name}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
