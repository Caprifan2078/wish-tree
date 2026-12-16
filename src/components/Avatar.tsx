import { useState } from 'react';

export default function Avatar({
  url,
  nickname,
  size = 36,
}: {
  url: string | null;
  nickname: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const initial = (nickname || '?').trim().charAt(0).toUpperCase() || '?';
  const style = { width: size, height: size, fontSize: Math.round(size * 0.44) };
  if (url && !failed) {
    return (
      <img
        className="avatar"
        style={style}
        src={url}
        alt={nickname}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className="avatar avatar-fallback" style={style} aria-label={nickname}>
      {initial}
    </span>
  );
}
