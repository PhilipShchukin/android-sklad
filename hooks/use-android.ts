import { ScanPayload } from '@/services/android.service';
import { Api } from '@/services/api-client';
import { ShipmentData, ShipmentsResponseNew } from '@/types/types-shipments';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useShipmentsAll = () => {
  const { data, isLoading, isSuccess, isError } = useQuery<ShipmentsResponseNew>({
    queryKey: ['shipments'],
    queryFn: () => Api.android.getAll(),
    staleTime: 1000 * 60, // 1 минута
  });

  return { data, isLoading, isSuccess, isError };
};

export const useShipmentOne = (name?: string) => {
  const query = useQuery<ShipmentData>({
    queryKey: ['shipment', name],
    queryFn: () => Api.android.getOne(name!),
    enabled: !!name,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isSuccess: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
};

export type ScanTarget = 'BOX' | 'PALLET';
export type ScanAction = 'SCAN' | 'UNSCAN';

export const useScanCode = (shipmentName: string) => {
  return useMutation({
    mutationFn: (data: ScanPayload) => Api.android.scan(shipmentName, data),
  });
};

export const useUnscanCode = (shipmentName: string) => {
  return useMutation({
    mutationFn: (data: ScanPayload) => Api.android.unScan(shipmentName, data),
  });
};

export const detectTarget = (code: string): ScanTarget => {
  const parts = code.split('\u001d');
  if (parts.length < 2) throw new Error(`Cannot detect target from code: ${code}`);
  const middle = parts[1];
  if (/^30/.test(middle)) return 'PALLET';
  if (/^37/.test(middle)) return 'BOX';
  throw new Error(`Cannot detect target from code: ${code}`);
};
