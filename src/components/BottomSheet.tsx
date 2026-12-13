import { useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import './BottomSheet.css';

export type SheetPosition = 'collapsed' | 'half' | 'full';

const POSITIONS: SheetPosition[] = ['collapsed', 'half', 'full'];

// The visible height in px. BottomSheet.css sets the same heights.
export function sheetHeight(position: SheetPosition, viewportHeight: number, safeBottom: number): number {
  if (position === 'collapsed') return 120 + safeBottom;
  return viewportHeight * (position === 'half' ? 0.5 : 0.85);
}

interface Props {
  position: SheetPosition;
  onPositionChange: (position: SheetPosition) => void;
  summary: ReactNode; // shown in the collapsed sheet
  children: ReactNode;
}

export default function BottomSheet({ position, onPositionChange, summary, children }: Props) {
  const { t } = useTranslation();
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; offset: number }>(undefined);
  const dragged = useRef(false); // the click that ends a drag isn't a tap
  const lastPosition = useRef(position);

  // A collapsed sheet opens at the top, so "change route" shows the route picker.
  useLayoutEffect(() => {
    if (lastPosition.current === 'collapsed') contentRef.current!.scrollTop = 0;
    lastPosition.current = position;
  }, [position]);

  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // The current offset, mid-transition too.
    drag.current = { y: e.clientY, offset: new DOMMatrix(getComputedStyle(sheetRef.current!).transform).m42 };
    dragged.current = false;
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return;
    const dy = e.clientY - drag.current.y;
    if (!dragged.current && Math.abs(dy) < 8) return; // still a tap
    dragged.current = true;
    const sheet = sheetRef.current!;
    const lowest = sheet.offsetHeight - sheetHeight('collapsed', innerHeight, 0);
    sheet.style.transition = 'none';
    sheet.style.transform = `translateY(${Math.min(Math.max(drag.current.offset + dy, 0), lowest)}px)`;
  }

  // A drag snaps to the nearest position.
  function onPointerEnd(e: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return;
    drag.current = undefined;
    if (!dragged.current) return; // a tap: onClick handles it
    if (e.type === 'pointercancel') dragged.current = false; // no click follows
    const sheet = sheetRef.current!;
    const visible = innerHeight - sheet.getBoundingClientRect().top;
    sheet.style.transition = sheet.style.transform = '';
    const distance = (p: SheetPosition) => Math.abs(sheetHeight(p, innerHeight, 0) - visible);
    onPositionChange(POSITIONS.reduce((a, b) => (distance(b) < distance(a) ? b : a)));
  }

  function onClick() {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    onPositionChange(position === 'collapsed' ? 'half' : 'collapsed');
  }

  const collapsed = position === 'collapsed';
  return (
    <div className="BottomSheet" ref={sheetRef} data-position={position}>
      <button
        type="button"
        className="BottomSheet__handle"
        aria-expanded={!collapsed}
        aria-label={t(collapsed ? 'show_more' : 'show_less')}
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      />
      {collapsed && <div className="BottomSheet__summary">{summary}</div>}
      <div className="BottomSheet__content" ref={contentRef} inert={collapsed}>
        {children}
      </div>
    </div>
  );
}
