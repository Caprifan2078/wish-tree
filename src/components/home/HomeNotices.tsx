export function HomeNotices({ announcement, empty }: { announcement: string; empty: boolean }) {
  if (!announcement && !empty) return null;

  return (
    <div className="top-notices">
      {announcement && (
        <div className="announcement" role="status">
          <span className="announcement-star">✦</span>
          {announcement}
        </div>
      )}
      {empty && (
        <div className="empty-hint">
          <span>На ёлке пока ни одной игрушки — стань первым!</span>
        </div>
      )}
    </div>
  );
}
