import Icon from "../../components/glyph";

export default function Loading() {
  return (
    <div className="browser-layout">
      <div className="table-list loading-tables" aria-hidden="true">
        <div className="table-list-heading">
          <div className="section-heading"><h2>Tables</h2></div>
          <div className="search loading-search">
            <Icon name="search" size={16} />
            <span className="skeleton" />
          </div>
        </div>
        <div className="loading-links">
          {[72, 54, 82, 66, 48].map((width) => (
            <div key={width} className="table-link">
              <Icon name="table" size={15} />
              <span className="skeleton" style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      </div>

      <section className="data-panel" aria-label="Table data">
        <header className="data-heading">
          <Icon name="table" size={22} />
          <div role="status">
            <h2>Loading database…</h2>
            <p>Fetching tables and rows</p>
          </div>
        </header>
        <div className="loading-grid" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="loading-row">
              {[44, 76, 57, 68].map((width, column) => (
                <span key={column} className="skeleton" style={{ width: `${width - (row ? row % 3 * 8 : 0)}%` }} />
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
