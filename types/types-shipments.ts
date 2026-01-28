export type Box = {
  boxLabel: string;
  count: number;
  isScanned: boolean;
};

export type Pallet = {
  name: string;
  boxes: Box[];
};

export type Label = {
  id: string;
  quantity: number;
  name: string;
  status: 'IN_STOCK';
  codes: {
    pallets: Pallet[];
  };
};

export type ShipmentData = {
  group: string;
  shipping_doc: string;
  nomer_tn: string;
  country: string;
  agents: number;
  count: string;
  price: string;
  currency: string;
  comment: string;
  operation_date: string;
  eas_products: Record<string, unknown>;
  labels: Label[];
  aggregates: any[];
};

export type Shipment = {
  name: string;
  data: ShipmentData;
};

export type ShipmentsResponseNew = Shipment[];
