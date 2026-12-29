import { useId, useLayoutEffect, useRef, useState } from 'react';

export function AdminWishText({ text }: { text: string }) {
  const id = useId();
  const textRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clipped, setClipped] = useState(false);

  useLayoutEffect(() => {
    const element = textRef.current;
    if (!element || expanded) return;

    const measure = () => setClipped(element.scrollHeight > element.clientHeight);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <>
      <div id={id} ref={textRef} className={expanded ? 'admin-wish-text' : 'admin-wish-text is-preview'}>
        {text}
      </div>
      {(clipped || expanded) && (
        <button
          type="button"
          className="admin-wish-toggle"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Свернуть' : 'Читать полностью'}
        </button>
      )}
    </>
  );
}
