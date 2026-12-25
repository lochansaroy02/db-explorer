"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "./glyph";

export default function TableList({ tables, selected, path }) {
  const [search, setSearch] = useState("");
  const filter = search.trim().toLowerCase();
  const schemas = new Map();
  for (const table of tables) {
    if (!`${table.schema}.${table.name}`.toLowerCase().includes(filter)) continue;
    if (!schemas.has(table.schema)) schemas.set(table.schema, []);
    schemas.get(table.schema).push(table);
  }

  return (
    <aside className="table-list" aria-labelledby="table-list-title">
      <div className="table-list-heading">
        <div className="section-heading"><h2 id="table-list-title">Tables</h2><span className="count">{tables.length}</span></div>
        {tables.length > 0 && <label className="search">
          <Icon name="search" size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Find a table…" aria-label="Find a table" type="search" />
        </label>}
      </div>
      <nav className="schema-list" aria-label="Tables by schema">
        {[...schemas].map(([schema, items]) => (
          <div key={schema} className="schema">
            <h3 title={schema}>{schema}</h3>
            {items.map(({ name }) => {
              const active = selected?.schema === schema && selected?.name === name;
              const query = new URLSearchParams({ schema, table: name });
              return (
                <Link key={name} href={`${path}?${query}`} prefetch={false}
                  className={active ? "table-link active" : "table-link"}
                  aria-current={active ? "page" : undefined} title={name}>
                  <Icon name="table" size={15} /><span>{name}</span>
                </Link>
              );
            })}
          </div>
        ))}
        {!schemas.size && <p className="empty-list">{tables.length ? "No matching tables." : "No tables available."}</p>}
      </nav>
    </aside>
  );
}
