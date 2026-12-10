export interface SetupSheet {
  id: number;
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
  frontStagger: number;
  rearStagger: number;
  crossWtPercent: number;
  totalWtLbs: number;
}