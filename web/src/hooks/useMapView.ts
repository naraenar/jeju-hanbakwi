"use client";

// 지도 확대·이동 상태와 손동작. 계산은 lib/map-view.ts 의 순수 함수가 하고, 여기서는 입력만 받아 넘깁니다.
//   - + / − 버튼, 처음 크기로
//   - 끌어서 옮기기(마우스·손가락 하나), 두 손가락 벌리기·오므리기
//   - Ctrl(⌘) + 휠, 노트북 터치패드 두 손가락 벌리기 (그냥 휠은 화면 스크롤을 위해 그대로 둡니다)
//   - 두 번 누르면 그 자리 확대, 지도에 초점이 있을 때 화살표 · + · − 키
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Point } from "@/lib/jeju-map";
import {
  centerOn, clampView, fitView, FOCUS_SCALE, fractionToMap, FULL_VIEW, isInView, panBy, REGION_MODE_MAX_SCALE, viewSize, zoomAt,
  zoomCenter, ZOOM_STEP, type MapView,
} from "@/lib/map-view";

/** 이만큼(px) 움직여야 "끌기"로 봅니다. 그보다 작으면 아이콘 누르기 */
const DRAG_START_PX = 5;
/** 화살표 키 한 번에 창 너비의 몇 분의 일만큼 옮길지 */
const KEY_PAN_RATIO = 0.15;

type Pinch = { dist: number; mid: { x: number; y: number } };

/** onBackgroundClick: 지도의 빈 곳을 눌렀을 때 (끌기 직후의 누름, 아이콘·버튼 누름은 빼고) */
export function useMapView(onBackgroundClick?: () => void) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<MapView>(FULL_VIEW);
  const [boxWidth, setBoxWidth] = useState(0);

  // 지금 화면에 닿아 있는 손가락(마우스) 자리들
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const pinch = useRef<Pinch | null>(null);
  // 끌기가 끝난 직후의 "누름"은 아이콘 누르기로 치지 않습니다
  const moved = useRef(false);

  // 상자 너비: 아이콘 묶음 거리를 화면 px 로 정하는 데 씁니다
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 화면 위의 자리(px) → 상자 안 비율(0~1)
  const fractionAt = useCallback((clientX: number, clientY: number) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return { fx: 0.5, fy: 0.5, rect: null };
    return { fx: (clientX - rect.left) / rect.width, fy: (clientY - rect.top) / rect.height, rect };
  }, []);

  // Ctrl(⌘) + 휠. React 의 onWheel 은 기본 동작(페이지 확대)을 막을 수 없어 직접 붙입니다.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    function onWheel(e: WheelEvent) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = Math.max(-50, Math.min(50, e.deltaY));
      const { fx, fy } = fractionAt(e.clientX, e.clientY);
      setView((v) => zoomAt(v, Math.exp(-delta * 0.01), fractionToMap(v, fx, fy)));
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [fractionAt]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      dragStart.current = { x: e.clientX, y: e.clientY };
      moved.current = false;
    } else if (pointers.current.size === 2) {
      pinch.current = pinchOf([...pointers.current.values()]);
    }
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, now);
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;

    if (pointers.current.size === 1) {
      const start = dragStart.current ?? now;
      if (!moved.current && Math.hypot(now.x - start.x, now.y - start.y) > DRAG_START_PX) {
        moved.current = true;
        // 끌기가 시작된 뒤로는 손가락이 아이콘이나 상자 밖으로 나가도 계속 받습니다
        // (이미 떼어진 손가락이면 브라우저가 거절하므로 무시)
        try {
          boxRef.current?.setPointerCapture(e.pointerId);
        } catch {}
      }
      if (moved.current) {
        const dx = now.x - prev.x;
        const dy = now.y - prev.y;
        setView((v) => {
          const { w, h } = viewSize(v.scale);
          return panBy(v, (-dx * w) / rect.width, (-dy * h) / rect.height);
        });
      }
      return;
    }

    if (pointers.current.size === 2 && pinch.current) {
      moved.current = true;
      const next = pinchOf([...pointers.current.values()]);
      const before = pinch.current;
      pinch.current = next;
      const fx = (before.mid.x - rect.left) / rect.width;
      const fy = (before.mid.y - rect.top) / rect.height;
      setView((v) => {
        // 두 손가락 가운데를 기준으로 벌린 만큼 키우고, 가운데가 움직인 만큼 옮깁니다
        const zoomed = zoomAt(v, next.dist / before.dist, fractionToMap(v, fx, fy));
        const { w, h } = viewSize(zoomed.scale);
        return panBy(zoomed, (-(next.mid.x - before.mid.x) * w) / rect.width, (-(next.mid.y - before.mid.y) * h) / rect.height);
      });
    }
  }

  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 1) {
      // 두 손가락 중 하나를 떼면 남은 손가락으로 이어서 끕니다
      dragStart.current = [...pointers.current.values()][0];
    }
  }

  /**
   * 끌기 직후에 따라오는 누름(click)은 버립니다 — 아이콘 위에서 끌기를 시작해도 상세가 열리지 않게.
   * 끌기가 아닌 누름이 빈 곳(아이콘·버튼 밖)이면 onBackgroundClick.
   */
  function onClickCapture(e: MouseEvent<HTMLDivElement>) {
    if (moved.current) {
      e.preventDefault();
      e.stopPropagation();
      moved.current = false;
      return;
    }
    // data-map-button: 버튼이 아니어도 누를 수 있는 지도 위 그림(펠트 비행기)과 그 안내 카드
    if (!(e.target as Element).closest("button, [data-map-button]")) onBackgroundClick?.();
  }

  /** 빈 곳을 두 번 누르면 그 자리를 두 배로 */
  function onDoubleClick(e: MouseEvent<HTMLDivElement>) {
    if ((e.target as Element).closest("button, [data-map-button]")) return;
    const { fx, fy } = fractionAt(e.clientX, e.clientY);
    setView((v) => zoomAt(v, 2, fractionToMap(v, fx, fy)));
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return; // 아이콘 버튼 위에서는 버튼의 키 동작 그대로
    const step = (v: MapView) => viewSize(v.scale);
    const moves: Record<string, (v: MapView) => MapView> = {
      ArrowLeft: (v) => panBy(v, -step(v).w * KEY_PAN_RATIO, 0),
      ArrowRight: (v) => panBy(v, step(v).w * KEY_PAN_RATIO, 0),
      ArrowUp: (v) => panBy(v, 0, -step(v).h * KEY_PAN_RATIO),
      ArrowDown: (v) => panBy(v, 0, step(v).h * KEY_PAN_RATIO),
      "+": (v) => zoomCenter(v, ZOOM_STEP),
      "=": (v) => zoomCenter(v, ZOOM_STEP),
      "-": (v) => zoomCenter(v, 1 / ZOOM_STEP),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    setView(move);
  }

  const zoomIn = useCallback(() => setView((v) => zoomCenter(v, ZOOM_STEP)), []);
  const zoomOut = useCallback(() => setView((v) => zoomCenter(v, 1 / ZOOM_STEP)), []);
  const reset = useCallback(() => setView(FULL_VIEW), []);
  /**
   * 목록·검색에서 고른 오름을 지도에서 보이게: 섬 전체(시·읍·면 묶음)일 때는 그 오름 쪽으로 확대하고,
   * 이미 확대했으면 배율은 두고 창 밖일 때만 가운데로 옮깁니다.
   */
  const reveal = useCallback(
    (point: Point) =>
      setView((v) => {
        if (v.scale < REGION_MODE_MAX_SCALE) return centerOn(clampView({ ...v, scale: FOCUS_SCALE }), point);
        return isInView(v, point) ? v : centerOn(v, point);
      }),
    [],
  );
  /** 시·읍·면 묶음을 누르면 그 지역의 오름이 모두 들어오게 확대 */
  const fitTo = useCallback((points: Point[]) => setView(fitView(points)), []);

  return {
    boxRef,
    view,
    boxWidth,
    zoomIn,
    zoomOut,
    reset,
    reveal,
    fitTo,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
      onDoubleClick,
      onKeyDown,
    },
  };
}

function pinchOf([a, b]: { x: number; y: number }[]): Pinch {
  return { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
}
