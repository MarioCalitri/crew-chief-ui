export interface SetupSheet {
  id: number;
  eventID?: number;
  eventName: string;
  trackName: string;
  eventDate: string; // e.g., '2026-11-25'
  tireSizes: {
    lf: number;
    rf: number;
    lr: number;
    rr: number;
  };
  pressures: {
    lf: number;
    rf: number;
    lr: number;
    rr: number;
  };
  cornerWeights?: {
    lf: number;
    rf: number;
    lr: number;
    rr: number;
  };
  weightLF?: number;
  weightRF?: number;
  weightLR?: number;
  weightRR?: number;
  leftWeight?: number;
  frontStagger: number;
  rearStagger: number;
  crossWtPercent: number;
  totalWtLbs: number;
  notes?: string;
}