export type SheetPosition = 'collapsed' | 'half' | 'full';

const POSITIONS: SheetPosition[] = ['collapsed', 'half', 'full'];

// The bottom sheet's visible height in px. BottomSheet.css sets the same heights.
export function sheetHeight(position: SheetPosition, viewportHeight: number, safeBottom: number): number {
  if (position === 'collapsed') return 120 + safeBottom;
  return viewportHeight * (position === 'half' ? 0.5 : 0.85);
}

// Where a drag that leaves `visible` px of the sheet showing snaps to.
export function nearestPosition(visible: number, viewportHeight: number): SheetPosition {
  const distance = (p: SheetPosition) => Math.abs(sheetHeight(p, viewportHeight, 0) - visible);
  return POSITIONS.reduce((a, b) => (distance(b) < distance(a) ? b : a));
}
