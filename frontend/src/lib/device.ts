import { useEffect, useState } from 'react';

/** Phones and touch-first screens get a lighter scene and touch-friendly UI. */
export const MOBILE_UI_QUERY = '(max-width: 760px), (pointer: coarse)';

export function isMobileUi(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(MOBILE_UI_QUERY).matches
  );
}

export function useMobileUi(): boolean {
  const [mobile, setMobile] = useState(isMobileUi);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(MOBILE_UI_QUERY);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return mobile;
}
