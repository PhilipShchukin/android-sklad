import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { Shipment } from '@/store/shipments';

// export const loadShipment = async (): Promise<Shipment[]> => {
//   try {
//     const { files } = await Filesystem.readdir({
//       path: 'warehouse',
//       directory: Directory.Documents,
//     });

//     const shipmentFiles = files.filter((file) => file.name.endsWith('.json'));
//     const shipments: Shipment[] = [];

//     for (const file of shipmentFiles) {
//       try {
//         const result = await Filesystem.readFile({
//           path: `warehouse/${file.name}`,
//           directory: Directory.Documents,
//           encoding: Encoding.UTF8,
//         });

//         const data = result.data as string;
//         const shipmentData = JSON.parse(data);

//         shipments.push(shipmentData);
//       } catch (error) {
//         console.error(`Error reading file ${file.name}:`, error);
//       }
//     }

//     return shipments;
//   } catch (error) {
//     console.error('Error loading shipments:', error);
//     return [];
//   }
// };

// lib/utils.ts

// lib/utils.ts

export const loadShipment = async (): Promise<Shipment[]> => {
  try {
    console.log('🔍 Loading from Documents directory...');

    const result = await Filesystem.readdir({
      path: 'warehouse',
      directory: Directory.Documents,
    });

    const fileNames = result.files.map((file: any) => file.name || file);
    console.log('📁 Files found in Documents:', fileNames.join(','));

    // Фильтруем JSON файлы с правильной типизацией
    const jsonFiles = fileNames.filter((fileName: string) => fileName.endsWith('.json'));
    console.log('📄 JSON files:', jsonFiles.join(','));

    const shipments: Shipment[] = [];

    for (const fileName of jsonFiles) {
      console.log('📖 Reading:', fileName);

      const fileResult = await Filesystem.readFile({
        path: `warehouse/${fileName}`,
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
      });

      const data = JSON.parse(fileResult.data as string);
      console.log('✅ Loaded:', data.agent, 'Reports:', data.selectedReports?.length || 0);

      // Добавляем filename из имени файла
      const shipmentWithFilename: Shipment = {
        ...data,
        filename: fileName, // Добавляем имя файла как filename
      };

      console.log('📝 Added filename:', fileName);

      shipments.push(shipmentWithFilename);
    }

    console.log('🎯 Total shipments:', shipments.length);
    console.log(
      '📋 Shipments with filenames:',
      JSON.stringify(
        shipments.map((s) => ({
          filename: s.filename,
          agent: s.agent,
          reports: s.selectedReports?.length || 0,
        })),
        null,
        2,
      ),
    );

    return shipments;
  } catch (error) {
    console.error('❌ Error loading shipments:', error);
    return [];
  }
};
