import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Element } from '@house/editor-state';
import { useVisibleWorkspace, useEditorDispatch } from '@house/editor-react';
import type { DragGesture } from '@house/scene';
import { cancelPlan, startPlan, movePlan, endPlan } from './plan-drag-handlers';
export interface PlanDrag {
  preview: Element[] | undefined;
  message: string;
  start: (event: ReactPointerEvent<SVGGElement>, element: Element) => void;
  move: (event: ReactPointerEvent<SVGGElement>) => void;
  end: (event: ReactPointerEvent<SVGGElement>) => void;
  cancel: () => void;
}
export function usePlanDrag(select: (id: string) => void): PlanDrag {
  const state = useVisibleWorkspace();
  const dispatch = useEditorDispatch();
  const gesture = useRef<DragGesture | undefined>(undefined);
  const [preview, setPreview] = useState<Element[] | undefined>();
  const [message, setMessage] = useState(
    'Plain drag pans · wheel zooms · F fits · ⌘Drag an element to move · 100 mm snap · ⌘Alt free movement',
  );
  const ctx = {
    state,
    dispatch,
    select,
    gesture,
    preview: setPreview,
    status: setMessage,
  };
  useEffect((): (() => void) => {
    const key = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || !gesture.current) return;
      gesture.current = undefined;
      setPreview(undefined);
      setMessage('Move canceled.');
    };
    window.addEventListener('keydown', key);
    return (): void => {
      window.removeEventListener('keydown', key);
    };
  }, []);
  return {
    preview,
    message,
    start: (event, element): void => {
      startPlan(ctx, event, element);
    },
    move: (event): void => {
      movePlan(ctx, event);
    },
    end: (event): void => {
      endPlan(ctx, event);
    },
    cancel: (): void => {
      cancelPlan(ctx);
    },
  };
}
