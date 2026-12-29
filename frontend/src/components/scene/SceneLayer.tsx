import { createPortal, type EventManager, useThree } from '@react-three/fiber';
import { type ReactNode, useLayoutEffect, useMemo, useState } from 'react';
import { Group } from 'three';

export function SceneLayer({ active, children }: { active: boolean; children: ReactNode }) {
  const scene = useThree((state) => state.scene);
  const [group] = useState(() => new Group());
  // R3F keeps portal objects registered for events even when the group is detached.
  const events = useMemo<Partial<EventManager<HTMLElement>>>(() => ({
    compute(event, state, previous) {
      if (group.parent) previous?.events.compute?.(event, state, previous);
    },
  }), [group]);

  useLayoutEffect(() => {
    if (!active) return;
    scene.add(group);
    return () => {
      group.removeFromParent();
    };
  }, [active, group, scene]);

  return createPortal(children, group, { events });
}
