export function unzip(b: Buffer): Buffer;
export function readFit(b: Buffer): { splits: { km: number; seconds: number; hr?: number }[]; vo2: number | null; gps: { missing: number; jumps: number } | null; beats: { from: number; seconds: number[] } | null };
