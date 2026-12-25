import Link from "next/link";
import Icon from "./glyph";

export function databasePath(id) {
  return `/database/${encodeURIComponent(id)}`;
}

export default function Shell({ connections, current, children }) {
  return (
    <div className="shell">
      <aside className="rail">
        <Link className="brand" href="/">
          <span className="brand-mark"><Icon name="database" size={20} /></span>
          <span>PG Explorer<small>PostgreSQL browser</small></span>
        </Link>
        <nav className="rail-nav" aria-label="Database navigation">
          <Link href="/" className={!current ? "nav-link active" : "nav-link"}
            aria-current={!current ? "page" : undefined}>
            <Icon name="grid" size={16} /> <span>Databases</span>
          </Link>
          {connections.length > 0 && <>
            <div className="nav-label">Connections</div>
            {connections.map((item) => (
              <Link key={item.id} className={current?.id === item.id ? "nav-link active" : "nav-link"}
                href={databasePath(item.id)} prefetch={false}
                aria-current={current?.id === item.id ? "page" : undefined}>
                <Icon name="database" size={16} /> <span>{item.label}</span>
              </Link>
            ))}
          </>}
        </nav>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {current ? <>
              <Link href="/">Databases</Link><Icon name="right" size={14} />
              <span aria-current="page">{current.label}</span>
            </> : <span aria-current="page">Databases</span>}
          </nav>
          <span className="read-only"><Icon name="lock" size={14} /> Read only</span>
        </header>
        <main id="main" className="main">{children}</main>
      </div>
    </div>
  );
}
