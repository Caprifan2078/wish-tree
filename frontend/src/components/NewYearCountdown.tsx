import { useEffect, useState } from 'react';

const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Timestamp of the next New Year midnight in Moscow time (UTC+3, no DST). */
export function nextNewYearMsk(nowMs: number): number {
  const mskYear = new Date(nowMs + MSK_OFFSET_MS).getUTCFullYear();
  return Date.UTC(mskYear + 1, 0, 1, 0, 0, 0) - MSK_OFFSET_MS;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default function NewYearCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const diffMs = Math.max(0, nextNewYearMsk(now) - now);
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return (
    <div className="ny-countdown" role="timer" title="До Нового года по московскому времени" aria-label="До Нового года осталось (МСК)">
      <span className="ny-countdown-label">До Нового года осталось</span>
      <span className="ny-countdown-time">
        {days} д {pad2(hours)}:{pad2(minutes)}:{pad2(seconds)}
      </span>
    </div>
  );
}
