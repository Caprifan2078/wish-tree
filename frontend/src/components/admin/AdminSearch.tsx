export function AdminSearch({ search, onSearch, placeholder, shown, total }: {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  shown: number;
  total: number;
}) {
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
      <span className="admin-toolbar-info">
        {shown} из {total}
      </span>
    </div>
  );
}
