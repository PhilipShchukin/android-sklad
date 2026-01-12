// 'use client';
// import { Card } from '@/components/ui/card';
// import { useRouter } from 'next/navigation';
// import { useEffect, useState } from 'react';

// type ReportData = {
//   id: string;
//   gtin: string;
//   name: string;
//   batch: string;
//   manufactureDate: string;
//   codesCount: number;
// };

// type SelectedReport = {
//   id: string;
//   quantity: number;
//   selectAll: boolean;
//   reportData: ReportData;
// };

// type TaskJson = {
//   agent: string;
//   shipDate: string;
//   code: number;
//   creator: string;
//   applicationNumber: number;
//   closeDate: string;
//   invoiceDate: string;
//   yearDate: string;
//   description: string;
//   selectedReports: SelectedReport[];
//   filename: string;
// };

// export default function WarehouseScreen() {
//   const [shipments, setShipments] = useState<TaskJson[]>([]);
//   const router = useRouter();

//   // useEffect(() => {
//   //   (async () => {
//   //     const files = await loadShipment();
//   //     setShipments(files);
//   //   })();
//   // }, []);

//   useEffect(() => {
//     async function load() {
//       // 1. Узнаём какие файлы доступны
//       const manifest = await fetch('/warehouse/manifest.json').then((r) => r.json());

//       // 2. Загружаем каждый json
//       const loaded = await Promise.all(
//         manifest.files.map(async (file: string) => {
//           const content = await fetch(`/warehouse/${file}`).then((r) => r.json());
//           return { ...content, filename: file }; // добавляем имя для клика
//         }),
//       );

//       setShipments(loaded);
//     }

//     load();
//   }, []);

//   if (shipments.length === 0) {
//     return <p className="text-center text-gray-500 py-10">📁 Нет сохранённых задач</p>;
//   }

//   return (
//     //   <div className="px-4 py-6 space-y-4">
//     //     <h1 className="text-lg font-semibold">Задания</h1>

//     //     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
//     //       {shipments.map((task) => (
//     //         <Card
//     //           key={task.filename}
//     //           className="p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition active:scale-95"
//     //           onClick={() => router.push(`/terminal/task?file=${task.filename}`)}
//     //         >
//     //           <div className="space-y-1">
//     //             <p className="font-semibold">{task.agent}</p>
//     //             {/* <p className="text-xs text-muted-foreground">Код задания: {task.code}</p> */}
//     //             <p className="text-xs text-muted-foreground">Заявка №: {task.applicationNumber}</p>
//     //             <p className="text-xs text-muted-foreground">
//     //               Дата отгрузки: {new Date(task.shipDate).toLocaleDateString()}
//     //             </p>
//     //           </div>
//     //           {task.selectedReports.map((report) => (
//     //             <Card
//     //               key={report.id}
//     //               className="p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition active:scale-95"
//     //               onClick={() => router.push(`/terminal/scanner?reportId=${report.id}`)}
//     //             >
//     //               <div className="space-y-1">
//     //                 <p className="font-semibold">{report.reportData.name}</p>
//     //                 <p className="text-xs text-muted-foreground">GTIN: {report.reportData.gtin}</p>
//     //                 <p className="text-xs text-muted-foreground">Партия: {report.reportData.batch}</p>
//     //                 <p className="text-xs text-muted-foreground">
//     //                   Дата розлива: {report.reportData.manufactureDate}
//     //                 </p>
//     //               </div>
//     //               <p className="mt-2 text-sm">
//     //                 <span className="font-medium">Бутылок:</span> {report.reportData.codesCount}
//     //               </p>
//     //             </Card>
//     //           ))}
//     //         </Card>
//     //       ))}
//     //     </div>
//     //   </div>

//     <div className="px-6 py-8 space-y-6">
//       <h1 className="text-2xl font-bold text-gray-800">📦 Задания</h1>

//       <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
//         {shipments.map((task) => (
//           <Card
//             key={task.filename}
//             className="p-5 rounded-2xl shadow-md hover:shadow-lg transition cursor-pointer border border-gray-100"
//           >
//             <div className="mb-4">
//               <p className="text-lg font-semibold text-gray-900">{task.agent}</p>
//               <p className="text-sm text-gray-500 mt-1">Заявка №: {task.applicationNumber}</p>
//               <p className="text-sm text-gray-500 mt-1">
//                 Дата отгрузки: {new Date(task.shipDate).toLocaleDateString()}
//               </p>
//             </div>

//             <div className="space-y-3">
//               {task.selectedReports.map((report) => (
//                 <Card
//                   key={report.id}
//                   className="p-4 rounded-xl shadow-sm hover:shadow-md transition cursor-pointer border border-gray-100"
//                   onClick={() => router.push(`/terminal/scanner?reportId=${report.id}`)}
//                 >
//                   <div className="flex justify-between items-start">
//                     <div className="space-y-1">
//                       <p className="font-medium text-gray-800">{report.reportData.name}</p>
//                       <p className="text-xs text-gray-500">GTIN: {report.reportData.gtin}</p>
//                       <p className="text-xs text-gray-500">Партия: {report.reportData.batch}</p>
//                       <p className="text-xs text-gray-500">
//                         Дата розлива: {report.reportData.manufactureDate}
//                       </p>
//                     </div>
//                     <div className="ml-4">
//                       <p className="text-sm font-medium text-gray-700">
//                         {report.reportData.codesCount} шт.
//                       </p>
//                     </div>
//                   </div>
//                 </Card>
//               ))}
//             </div>

//             {/* <p className="mt-4 text-xs text-gray-400 truncate">{task.filename}</p> */}
//           </Card>
//         ))}
//       </div>
//     </div>
//   );
// }

// 'use client';

// import { Card } from '@/components/ui/card';
// import { loadShipment } from '@/lib/utils';
// import { useShipmentsStore } from '@/store/shipments';
// import { useRouter } from 'next/navigation';
// import { useEffect } from 'react';

// export default function WarehouseScreen() {
//   const router = useRouter();
//   const { shipments, setShipments, selectReport } = useShipmentsStore();

//   useEffect(() => {
//     (async () => {
//       const files = await loadShipment();
//       setShipments(files);
//     })();
//   }, [setShipments]);

//   if (shipments.length === 0) {
//     return <p className="text-center text-gray-500 py-10">📁 Нет сохранённых задач</p>;
//   }

//   return (
//     <div className="px-4 py-6 space-y-6">
//       <h1 className="text-xl font-bold">Задания на складе</h1>

//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
//         {shipments.map((task) => (
//           <Card
//             key={task.filename}
//             className="p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition active:scale-95"
//           >
//             <div className="space-y-2">
//               <p className="font-semibold text-lg truncate">{task.agent}</p>
//               <p className="text-sm text-muted-foreground">Заявка №: {task.applicationNumber}</p>
//               <p className="text-sm text-muted-foreground">
//                 Дата отгрузки: {new Date(task.shipDate).toLocaleDateString()}
//               </p>

//               {task.selectedReports.length === 0 ? (
//                 <p className="text-xs text-center text-gray-400 mt-2">Нет доступных фасовок</p>
//               ) : (
//                 <div className="mt-2 space-y-2">
//                   {task.selectedReports.map((report) => (
//                     <Card
//                       key={report.id}
//                       className="p-3 rounded-lg shadow-inner hover:shadow-md cursor-pointer transition active:scale-95"
//                       onClick={() => {
//                         selectReport(task.filename, report.id);
//                         router.push(`/search`);
//                       }}
//                     >
//                       <p className="font-medium truncate">{report.reportData.name}</p>
//                       <p className="text-xs text-muted-foreground">
//                         GTIN: {report.reportData.gtin}
//                       </p>
//                       <p className="text-xs text-muted-foreground">
//                         Партия: {report.reportData.batch}
//                       </p>
//                       <p className="text-xs text-muted-foreground">
//                         Дата розлива: {report.reportData.manufactureDate}
//                       </p>
//                       <p className="mt-1 text-sm font-medium">
//                         Бутылок: {report.reportData.codesCount}
//                       </p>
//                     </Card>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <p className="text-xs text-muted-foreground mt-2 truncate">Файл: {task.filename}</p>
//           </Card>
//         ))}
//       </div>
//     </div>
//   );
// }

// 'use client';

// import { Card } from '@/components/ui/card';
// import { loadShipment } from '@/lib/utils';
// import { useShipmentsStore } from '@/store/shipments';
// import { useRouter } from 'next/navigation';
// import { useEffect } from 'react';

// export default function WarehouseScreen() {
//   const router = useRouter();
//   const { shipments, setShipments, selectReport } = useShipmentsStore();

//   useEffect(() => {
//     (async () => {
//       try {
//         console.log('🏁 WarehouseScreen mounted, loading data...');

//         const files = await loadShipment();
//         console.log(`📦 Found ${files.length} files in Data`);

//         console.log(`📦 Setting ${files.length} shipments to store`);
//         setShipments(files);
//       } catch (error) {
//         console.error('💥 Error loading warehouse data:', error);
//       }
//     })();
//   }, [setShipments]);

//   console.log(`👀 WarehouseScreen rendering, shipments: ${shipments.length}`);

//   // Покажем сколько файлов на самом деле
//   useEffect(() => {
//     console.log(
//       `📊 Current shipments in store:`,
//       shipments.map((s) => ({
//         filename: s.filename,
//         agent: s.agent,
//         reports: s.selectedReports.length,
//       })),
//     );
//   }, [shipments]);

//   // const router = useRouter();
//   // const { shipments, setShipments, selectReport } = useShipmentsStore();

//   // useEffect(() => {
//   //   (async () => {
//   //     const files = await loadShipment();
//   //     setShipments(files);
//   //   })();
//   // }, [setShipments]);

//   if (shipments.length === 0) {
//     return <p className="text-center text-gray-500 py-10">📁 Нет сохранённых задач</p>;
//   }

//   return (
//     <div className="px-4 py-6 space-y-6">
//       <h1 className="text-xl font-bold">Задания на складе</h1>

//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
//         {shipments.map((task) => (
//           <Card
//             key={task.filename}
//             className="p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition active:scale-95"
//           >
//             <div className="space-y-2">
//               <p className="font-semibold text-lg truncate">{task.agent}</p>
//               <p className="text-sm text-muted-foreground">Заявка №: {task.applicationNumber}</p>
//               <p className="text-sm text-muted-foreground">
//                 Дата отгрузки: {new Date(task.shipDate).toLocaleDateString()}
//               </p>
//               <p className="text-sm text-muted-foreground">Doc ID: {task.docId}</p>

//               {task.selectedReports.length === 0 ? (
//                 <p className="text-xs text-center text-gray-400 mt-2">Нет доступных фасовок</p>
//               ) : (
//                 <div className="mt-2 space-y-2">
//                   {task.selectedReports.map((report) => (
//                     <Card
//                       key={report.id}
//                       className="p-3 rounded-lg shadow-inner hover:shadow-md cursor-pointer transition active:scale-95"
//                       onClick={() => {
//                         selectReport(task.filename, report.id);
//                         router.push(`/search`);
//                       }}
//                     >
//                       <p className="font-medium truncate">{report.name}</p>
//                       <p className="text-xs text-muted-foreground">Партия: {report.batch}</p>
//                       <p className="text-xs text-muted-foreground">Статус: {report.status}</p>
//                       <p className="text-xs text-muted-foreground">Количество: {report.quantity}</p>
//                       <p className="text-xs text-muted-foreground">
//                         Паллет: {report.codes.pallets.length}
//                       </p>
//                       <p className="text-xs text-muted-foreground">
//                         Всего коробок:{' '}
//                         {report.codes.pallets.reduce(
//                           (total, pallet) => total + pallet.boxes.length,
//                           0,
//                         )}
//                       </p>

//                       {/* Для совместимости со старыми данными */}
//                       {report.reportData && (
//                         <>
//                           <p className="text-xs text-muted-foreground">
//                             GTIN: {report.reportData.gtin}
//                           </p>
//                           <p className="text-xs text-muted-foreground">
//                             Дата розлива: {report.reportData.manufactureDate}
//                           </p>
//                         </>
//                       )}
//                     </Card>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <p className="text-xs text-muted-foreground mt-2 truncate">Файл: {task.filename}</p>
//           </Card>
//         ))}
//       </div>
//     </div>
//   );
// }

'use client';

import { Card } from '@/components/ui/card';
import { loadShipment } from '@/lib/utils';
import { useShipmentsStore } from '@/store/shipments';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function WarehouseScreen() {
  const router = useRouter();
  const { shipments, setShipments, selectReport } = useShipmentsStore();

  useEffect(() => {
    (async () => {
      console.log('🔄 Starting to load shipments...');
      const files = await loadShipment();
      console.log('📦 Raw files from loadShipment:', JSON.stringify(files, null, 2));
      console.log(
        '📋 Files structure:',
        JSON.stringify(
          {
            length: files.length,
            firstFile: files[0]
              ? {
                  keys: Object.keys(files[0]),
                  filename: files[0].filename,
                  filenameType: typeof files[0].filename,
                  selectedReports: files[0].selectedReports?.length || 0,
                }
              : 'No files',
          },
          null,
          2,
        ),
      );

      setShipments(files);
    })();
  }, [setShipments]);

  // Добавьте логирование после обновления стейта
  useEffect(() => {
    console.log(
      '🏪 Current shipments in store:',
      JSON.stringify(
        {
          shipments,
          length: shipments.length,
          isArray: Array.isArray(shipments),
          firstShipment: shipments[0]
            ? {
                type: typeof shipments[0],
                isObject: typeof shipments[0] === 'object',
                keys: shipments[0] ? Object.keys(shipments[0]) : 'no keys',
              }
            : 'no shipments',
        },
        null,
        2,
      ),
    );
  }, [shipments]);

  if (shipments.length === 0) {
    return <p className="text-center text-gray-500 py-10">📁 Нет сохранённых задач</p>;
  }

  return (
    <div className="px-4 py-6 space-y-6">
      <h1 className="text-xl font-bold">Задания на складе</h1>

      {/* Добавьте отладочную информацию */}
      <div className="bg-yellow-50 p-3 rounded-lg">
        <p className="text-sm text-yellow-800">📊 Отладка: {shipments.length} shipment(s) loaded</p>
        <p className="text-xs text-yellow-600">
          First shipment filename: {shipments[0]?.filename || 'Not set'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shipments.map((task, index) => {
          console.log(
            `📝 Rendering task ${index}:`,
            JSON.stringify(
              {
                task,
                type: typeof task,
                isObject: typeof task === 'object',
                keys: task ? Object.keys(task) : 'no keys',
                filename: task?.filename,
                filenameType: typeof task?.filename,
              },
              null,
              2,
            ),
          );

          return (
            <Card
              key={task.filename || `task-${index}`}
              className="p-4 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition active:scale-95"
            >
              <div className="space-y-2">
                <p className="font-semibold text-lg truncate">{task.agent}</p>
                <p className="text-sm text-muted-foreground">Заявка №: {task.applicationNumber}</p>
                <p className="text-sm text-muted-foreground">
                  Дата отгрузки: {new Date(task.shipDate).toLocaleDateString()}
                </p>
                <p className="text-sm text-muted-foreground">Doc ID: {task.docId}</p>

                {task.selectedReports.length === 0 ? (
                  <p className="text-xs text-center text-gray-400 mt-2">Нет доступных фасовок</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {task.selectedReports.map((report, reportIndex) => {
                      console.log(
                        `📊 Rendering report ${reportIndex}:`,
                        JSON.stringify(
                          {
                            report,
                            id: report.id,
                            idType: typeof report.id,
                          },
                          null,
                          2,
                        ),
                      );

                      return (
                        <Card
                          key={report.id || `report-${reportIndex}`}
                          className="p-3 rounded-lg shadow-inner hover:shadow-md cursor-pointer transition active:scale-95"
                          onClick={() => {
                            console.log(
                              '🎯 Click on report:',
                              JSON.stringify(
                                {
                                  taskFilename: task.filename,
                                  taskFilenameType: typeof task.filename,
                                  reportId: report.id,
                                  reportIdType: typeof report.id,
                                },
                                null,
                                2,
                              ),
                            );

                            // Безопасное преобразование
                            const filename: string = String(task.filename || '');
                            const reportIdStr: string = String(report.id || '');

                            console.log(
                              '🔧 Converted values:',
                              JSON.stringify(
                                {
                                  filename,
                                  reportIdStr,
                                  filenameValid: !!filename,
                                  reportIdValid: !!reportIdStr,
                                },
                                null,
                                2,
                              ),
                            );

                            if (!filename) {
                              console.error(
                                '❌ Empty filename! Full task:',
                                JSON.stringify(task, null, 2),
                              );
                              return;
                            }

                            if (!reportIdStr) {
                              console.error(
                                '❌ Empty reportId! Full report:',
                                JSON.stringify(report, null, 2),
                              );
                              return;
                            }

                            selectReport(filename, reportIdStr);
                            router.push(`/search`);
                          }}
                        >
                          <p className="font-medium truncate">{report.name}</p>
                          <p className="text-xs text-muted-foreground">Партия: {report.batch}</p>
                          <p className="text-xs text-muted-foreground">Статус: {report.status}</p>
                          <p className="text-xs text-muted-foreground">
                            Количество: {report.quantity}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Паллет: {report.codes.pallets.length}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Всего коробок:{' '}
                            {report.codes.pallets.reduce(
                              (total, pallet) => total + pallet.boxes.length,
                              0,
                            )}
                          </p>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>

              <p className="text-xs text-muted-foreground mt-2 truncate">
                Файл: {task.filename || 'Не указан'}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
