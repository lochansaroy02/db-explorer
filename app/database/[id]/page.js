import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "../../components/glyph";
import { databasePath } from "../../components/shell";
import RowGrid from "../../components/row-grid";
import TableList from "../../components/table-list";
import { getConnections, listTables, PAGE_SIZE, readTable } from "../../../lib/postgres";

function Notice({ title, message, icon = "alert" }) {
  return <div className="notice"><Icon name={icon} /><div><h2>{title}</h2><p>{message}</p></div></div>;
}

export default async function DatabasePage({ params, searchParams }) {
  const { id } = await params;
  const current = getConnections().find((item) => item.id === id);
  if (!current) notFound();

  const path = databasePath(id);
  const query = await searchParams;
  const requestedPage = typeof query.page === "string" && /^[1-9][0-9]*$/.test(query.page)
    ? Number(query.page) : 1;
  const page = Number.isSafeInteger(requestedPage * PAGE_SIZE) ? requestedPage : 1;
  const offset = (page - 1) * PAGE_SIZE;
  let tables;
  let data;
  let table;
  let failed = false;

  try {
    tables = await listTables(current);
    table = query.schema !== undefined || query.table !== undefined
      ? tables.find(({ schema, name }) => schema === query.schema && name === query.table)
      : tables[0];
    if (table) data = await readTable(current, table, page);
  } catch {
    failed = true;
  }

  function pagePath(number) {
    const params = new URLSearchParams({ schema: table.schema, table: table.name });
    if (number > 1) params.set("page", String(number));
    return `${path}?${params}`;
  }

  if (!tables) {
    return <Notice title="Could not load tables" message={`Check ${current.id} and verify that PostgreSQL is reachable from this app.`} />;
  }

  return (
    <div className="browser-layout">
      <TableList tables={tables} selected={table} path={path} />
      <section className="data-panel" aria-label="Table data">
        {table && <header className="data-heading">
          <Icon name="table" size={22} />
          <div><p>{table.schema}</p><h2>{table.name}</h2></div>
        </header>}
        {failed ? (
          <Notice title="Could not load rows" message="Check the database role’s SELECT privileges or try opening the table again." />
        ) : !table ? (
          <Notice icon="table" title={tables.length ? "Table unavailable" : "No tables found"}
            message={tables.length ? "Select an available table from the list." : "The database role has no visible tables in user schemas."} />
        ) : data.restricted ? (
          <Notice icon="lock" title="Rows are restricted" message="The database role has no SELECT access to this table." />
        ) : (
          <>
            {data.rows.length > 0 ? (
              <RowGrid key={pagePath(page)} columns={data.columns} rows={data.rows} offset={offset} />
            ) : <Notice icon="table" title={page > 1 ? "No rows on this page" : "This table is empty"}
              message={page > 1 ? "Go back to see earlier rows." : "There are currently no visible records."} />}
            <footer className="pagination">
              <span>{data.rows.length > 0 ? `Rows ${offset + 1}–${offset + data.rows.length}` : "0 rows"}</span>
              <nav aria-label="Row pagination">
                {page > 1
                  ? <Link href={pagePath(page - 1)} prefetch={false}><Icon name="left" size={16} /> Previous</Link>
                  : <span aria-disabled="true"><Icon name="left" size={16} /> Previous</span>}
                <span className="page-number">Page {page}</span>
                {data.hasMore
                  ? <Link href={pagePath(page + 1)} prefetch={false}>Next <Icon name="right" size={16} /></Link>
                  : <span aria-disabled="true">Next <Icon name="right" size={16} /></span>}
              </nav>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}
