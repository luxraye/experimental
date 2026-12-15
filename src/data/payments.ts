// Farmers and buyers set payment terms; LocalGrow does not process funds.
export type PathwayId = "aggregator" | "commission" | "digital" | "club";

export interface PaymentPathway {
  id: PathwayId;
  name: string;
  how: string;
  onDropOff: string;
  balance: string;
  short: string;
}

export const PAYMENT_PATHWAYS: PaymentPathway[] = [];

export interface DropOffPoint {
  id: string;
  name: string;
  partner: string;
  pathway: PathwayId;
  timing: string;
  farmerReceives: string;
}

export const DROP_OFF_POINTS: DropOffPoint[] = [];

export const PAYMENT_NOTE =
  "Payment terms and delivery locations appear only when supplied by a verified buyer or partner.";
