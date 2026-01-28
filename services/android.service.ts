import { ShipmentData, ShipmentsResponseNew } from '@/types/types-shipments';
import { ApiRoutes } from './constants';
import { axiosClassic } from './interceptors';

export type ScanTarget = 'BOX' | 'PALLET';

export interface ScanPayload {
  code: string;
  target: ScanTarget;
}

export interface ScanResponse {
  type: ScanTarget;
  label: string;
  quantity?: number;
  unscanned?: boolean;
}

export const getAll = async (): Promise<ShipmentsResponseNew> => {
  return (await axiosClassic.get(ApiRoutes.FIND_ALL)).data;
};

export const getOne = async (name: string): Promise<ShipmentData> => {
  return (await axiosClassic.get(`${ApiRoutes.FIND_ONE}/${name}`)).data;
};

export const scan = async (shipmentName: string, payload: ScanPayload): Promise<ScanResponse> => {
  const { data } = await axiosClassic.post(`${ApiRoutes.SCAN}/${shipmentName}`, payload);
  return data;
};

export const unScan = async (shipmentName: string, payload: ScanPayload): Promise<ScanResponse> => {
  const { data } = await axiosClassic.post(`${ApiRoutes.UN_SCAN}/${shipmentName}`, payload);
  return data;
};
