// import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
// import { create } from 'zustand';

// export type ReportData = {
//   id: string;
//   startDate: string;
//   endDate: string;
//   gtin: string;
//   agent: string;
//   manufactureDate: string;
//   bbd: string;
//   batch: string;
//   name: string;
//   description: string;
//   status: string;
//   createdAt: string;
//   updatedAt: string;
//   codesCount: number;

//   // локальные изменения пользователя
//   scanned?: number;
//   completedAt?: string | null;
// };

// export type Report = {
//   id: string;
//   quantity?: number;
//   selectAll?: boolean;
//   reportData: ReportData;
// };

// export type Shipment = {
//   filename: string;
//   agent: string;
//   shipDate: string;
//   code: number;
//   creator: string;
//   applicationNumber: number;
//   closeDate: string;
//   invoiceDate: string;
//   yearDate: string;
//   description: string;
//   selectedReports: Report[];
// };

// export type Selection = {
//   filename: string;
//   reportId: string;
// };

// type StoreState = {
//   shipments: Shipment[];
//   selected: Selection | null;

//   setShipments: (files: Shipment[]) => void;
//   selectReport: (filename: string, reportId: string) => void;
//   updateReportData: (reportId: string, updateFn: (data: ReportData) => ReportData) => Promise<void>;
// };

// export const useShipmentsStore = create<StoreState>((set, get) => ({
//   shipments: [],
//   selected: null,

//   setShipments: (files) => set({ shipments: files }),

//   selectReport: (filename, reportId) => set({ selected: { filename, reportId } }),

//   updateReportData: async (reportId, updateFn) => {
//     const { shipments, selected } = get();
//     if (!selected) return;

//     const file = shipments.find((f) => f.filename === selected.filename);
//     if (!file) return;

//     const updatedReports = file.selectedReports.map((r) =>
//       r.id === reportId ? { ...r, reportData: updateFn(r.reportData) } : r,
//     );

//     const updatedFile: Shipment = {
//       ...file,
//       selectedReports: updatedReports,
//     };

//     await Filesystem.writeFile({
//       path: `warehouse/${updatedFile.filename}`,
//       directory: Directory.External,
//       encoding: Encoding.UTF8,
//       data: JSON.stringify(updatedFile, null, 2),
//     });

//     set({
//       shipments: shipments.map((f) => (f.filename === updatedFile.filename ? updatedFile : f)),
//     });
//   },
// }));

import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { create } from 'zustand';

// Типы для структуры кодов
export type Box = {
  boxLabel: string;
  count: number;
  isScanned: boolean;
};

export type Pallet = {
  name: string;
  boxes: Box[];
};

export type CodesStructure = {
  pallets: Pallet[];
};

export type ReportData = {
  id: string;
  startDate: string;
  endDate: string;
  gtin: string;
  agent: string;
  manufactureDate: string;
  bbd: string;
  batch: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  codesCount: number;
  scanned?: number;
  completedAt?: string | null;
};

export type Report = {
  id: string;
  quantity: number;
  batch: string;
  name: string;
  description: string;
  status: string;
  codes: CodesStructure;
  reportData?: ReportData;
};

export type Shipment = {
  filename: string;
  docId: string;
  agent: string;
  shipDate: string;
  code: number;
  creator: string;
  applicationNumber: number;
  closeDate: string;
  invoiceDate: string;
  yearDate: string;
  description: string;
  selectedReports: Report[];
};

export type Selection = {
  filename: string;
  reportId: string;
};

type StoreState = {
  shipments: Shipment[];
  selected: Selection | null;
  setShipments: (files: Shipment[]) => void;
  selectReport: (filename: string, reportId: string) => void;
  updateReportCodes: (
    reportId: string,
    updateFn: (codes: CodesStructure) => CodesStructure,
  ) => Promise<void>;
};

export const useShipmentsStore = create<StoreState>((set, get) => ({
  shipments: [],
  selected: null,

  setShipments: (files) => {
    console.log('📦 Setting shipments to store:', files.length, 'files');
    set({ shipments: files });
  },

  // store/shipments.ts
  selectReport: (filename: string, reportId: string) => {
    console.log(
      '🎯 selectReport called with RAW values:',
      JSON.stringify(
        {
          rawFilename: filename,
          rawReportId: reportId,
          rawFilenameType: typeof filename,
          rawReportIdType: typeof reportId,
        },
        null,
        2,
      ),
    );

    // Принудительное преобразование к строкам
    const actualFilename: string = String(filename || '');
    const actualReportId: string = String(reportId || '');

    console.log(
      '🔧 After processing:',
      JSON.stringify(
        {
          actualFilename,
          actualReportId,
        },
        null,
        2,
      ),
    );

    if (!actualFilename) {
      console.error('❌ Empty filename after processing');
      return;
    }

    if (!actualReportId) {
      console.error('❌ Empty reportId after processing');
      return;
    }

    set({
      selected: {
        filename: actualFilename,
        reportId: actualReportId,
      },
    });

    console.log(
      '✅ Report selected:',
      JSON.stringify(
        {
          actualFilename,
          actualReportId,
        },
        null,
        2,
      ),
    );
  },

  updateReportCodes: async (reportId, updateFn) => {
    console.log('🔄 updateReportCodes started for report:', reportId);

    const { shipments, selected } = get();

    // Если нет selected, ищем файл с этим reportId
    let targetFilename = selected?.filename;
    if (!targetFilename) {
      console.log('🔍 No selected file, searching for report in shipments...');
      for (const shipment of shipments) {
        const report = shipment.selectedReports.find((r) => r.id === reportId);
        if (report) {
          targetFilename = shipment.filename;
          console.log('📁 Found report in file:', targetFilename);
          break;
        }
      }
    }

    // Если все еще нет filename, выходим
    if (!targetFilename) {
      console.error('❌ Cannot find filename for report:', reportId);
      return;
    }

    console.log('📄 Target filename:', targetFilename);

    const file = shipments.find((f) => f.filename === targetFilename);
    if (!file) {
      console.error('❌ File not found:', targetFilename);
      return;
    }

    console.log('📊 File found, reports count:', file.selectedReports.length);

    // Находим и обновляем нужный отчет
    let reportUpdated = false;
    const updatedReports = file.selectedReports.map((r) => {
      if (r.id === reportId) {
        console.log('🎯 Updating report:', r.id);

        const originalCodes = r.codes;
        const updatedCodes = updateFn(originalCodes);

        // Логируем изменения
        const originalScanned = originalCodes.pallets
          .flatMap((p) => p.boxes)
          .filter((b) => b.isScanned).length;
        const newScanned = updatedCodes.pallets
          .flatMap((p) => p.boxes)
          .filter((b) => b.isScanned).length;
        console.log('📦 Scan changes:', { originalScanned, newScanned });

        reportUpdated = true;
        return { ...r, codes: updatedCodes };
      }
      return r;
    });

    if (!reportUpdated) {
      console.error('❌ Report not found for update:', reportId);
      return;
    }

    const updatedFile: Shipment = {
      ...file,
      selectedReports: updatedReports,
    };

    try {
      console.log('💾 Saving file to Documents...');

      await Filesystem.writeFile({
        path: `warehouse/${updatedFile.filename}`,
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
        data: JSON.stringify(updatedFile, null, 2),
      });

      console.log('✅ File saved successfully:', updatedFile.filename);

      // Обновляем стейт
      set({
        shipments: shipments.map((f) => (f.filename === updatedFile.filename ? updatedFile : f)),
      });

      console.log('🔄 Store updated');

      // Верификация сохранения
      try {
        const verifyResult = await Filesystem.readFile({
          path: `warehouse/${updatedFile.filename}`,
          directory: Directory.Documents,
          encoding: Encoding.UTF8,
        });
        console.log('🔍 File verification: OK');
      } catch (verifyError) {
        console.error('🔍 File verification failed:', verifyError);
      }
    } catch (error) {
      console.error('❌ Error saving file:', error);
      throw new Error('Не удалось сохранить файл.');
    }
  },
}));
