import type { ReactNode } from 'react';

export function AdminSearch({ search, onSearch, placeholder, shown, total, children }: {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  shown: number;
  total: number;
  children?: ReactNode;
}) {
  const count = <span className="admin-toolbar-info">{shown} из {total}</span>;

  return (
    <div className="admin-toolbar">
      <input
        className="admin-search"
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={search}
        onChange={(e) => onSearch(e.target.value)}
      />
      {children ? <div className="admin-toolbar-details">{count}{children}</div> : count}
    </div>
  );
}
