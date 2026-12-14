import { useLayoutEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { nearestPosition, sheetHeight, type SheetPosition } from '../lib/sheet';
import './BottomSheet.css';

interface Props {
  position: SheetPosition;
  onPositionChange: (position: SheetPosition) => void;
  summary: ReactNode; // shown in the collapsed sheet
  children: ReactNode;
}

// The summary's own buttons, such as "change route", keep their taps.
const onSummaryButton = (e: MouseEvent) => (e.target as Element).closest('.BottomSheet__summary button') !== null;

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

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || onSummaryButton(e)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // The current offset, mid-transition too.
    drag.current = { y: e.clientY, offset: new DOMMatrix(getComputedStyle(sheetRef.current!).transform).m42 };
    dragged.current = false;
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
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
  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    drag.current = undefined;
    if (!dragged.current) return; // a tap: onClick handles it
    if (e.type === 'pointercancel') dragged.current = false; // no click follows
    const sheet = sheetRef.current!;
    const visible = innerHeight - sheet.getBoundingClientRect().top;
    sheet.style.transition = sheet.style.transform = '';
    onPositionChange(nearestPosition(visible, innerHeight));
  }

  // A tap anywhere on the grip, or the handle button from the keyboard. A drag that started on the
  // summary unmounts it, and then no click follows the drag; so a keyboard click (detail 0) is always a tap.
  function onClick(e: MouseEvent<HTMLDivElement>) {
    if (onSummaryButton(e)) return;
    const endsDrag = dragged.current && e.detail !== 0;
    dragged.current = false;
    if (!endsDrag) onPositionChange(position === 'collapsed' ? 'half' : 'collapsed');
  }

  const collapsed = position === 'collapsed';
  return (
    <div className="BottomSheet" ref={sheetRef} data-position={position}>
      {/* The grip takes drags and taps on the handle and the summary. The handle button is its keyboard
          and screen-reader way in; its click bubbles up to the grip. */}
      <div
        className="BottomSheet__grip"
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <button
          type="button"
          className="BottomSheet__handle"
          aria-expanded={!collapsed}
          aria-label={t(collapsed ? 'show_more' : 'show_less')}
        />
        {collapsed && <div className="BottomSheet__summary">{summary}</div>}
      </div>
      <div className="BottomSheet__content" ref={contentRef} inert={collapsed}>
        {children}
      </div>
    </div>
  );
}
