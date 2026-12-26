import { CATEGORIES } from '../services/categories';

export const noFilters = { search: '', category: '', author: '', publisher: '' };

export default function BookFilters({ filters, onChange }) {
  const set = (e) => onChange({ ...filters, [e.target.name]: e.target.value });
  return (
    <div className="row g-2 mb-3">
      <div className="col-md-3">
        <input className="form-control" name="search" placeholder="Title or ISBN"
               value={filters.search} onChange={set} />
      </div>
      <div className="col-md-3">
        <select className="form-select" name="category" value={filters.category} onChange={set}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="col-md-3">
        <input className="form-control" name="author" placeholder="Author"
               value={filters.author} onChange={set} />
      </div>
      <div className="col-md-3">
        <input className="form-control" name="publisher" placeholder="Publisher"
               value={filters.publisher} onChange={set} />
      </div>
    </div>
  );
}
