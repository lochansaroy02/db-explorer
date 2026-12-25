import Link from "next/link";
import { connection } from "next/server";
import { getConnections } from "../lib/postgres";
import Icon from "./components/glyph";
import Shell, { databasePath } from "./components/shell";

export default async function Home() {
  await connection();
  const connections = getConnections();

  return (
    <Shell connections={connections}>

      <section aria-labelledby="connections-title" className="connections">
        <div className="section-heading">
          <h2 id="connections-title">Configured connections</h2>
          <span className="count">{connections.length}</span>
        </div>
        {connections.length ? (
          <div className="cards">
            {connections.map((item) => (
              <Link className="connection-card" key={item.id} href={databasePath(item.id)} prefetch={false}>
                <div className="card-top">
                  <span className="tile"><Icon name="database" size={22} /></span>
                  <span className="engine">PostgreSQL</span>
                </div>
                <h3>{item.label}</h3>
                <p><code>{item.database || item.id}</code></p>
                <div className="card-action">Browse tables <Icon name="arrow" size={17} /></div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="notice">
            <Icon name="database" />
            <div><h2>No connections configured</h2><p>Add a PostgreSQL URL to <code>.env</code> and restart the app.</p></div>
          </div>
        )}
      </section>
    </Shell>
  );
}
