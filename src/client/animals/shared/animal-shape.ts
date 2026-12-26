export interface QuadrupedShape {
  readonly coat: string;
  readonly belly: string;
  readonly height: number;
  readonly length: number;
  readonly bodyRadius: number;
  readonly legRadius: number;
  readonly neckY: number;
  readonly neckZ: number;
  readonly headRadius: number;
  readonly muzzleZ: number;
  readonly earHeight: number;
  readonly earWidth: number;
  readonly tailLength: number;
  readonly tailRadius: number;
  readonly pattern?: "spot" | "flank" | "stripe" | "rump" | "tip";
}
