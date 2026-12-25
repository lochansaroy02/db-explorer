import { notFound } from "next/navigation";
import Icon from "../../components/glyph";
import Shell from "../../components/shell";
import { getConnections } from "../../../lib/postgres";

export default async function DatabaseLayout({ children, params }) {
  const { id } = await params;
  const connections = getConnections();
  const current = connections.find((item) => item.id === id);
  if (!current) notFound();

  return (
    <Shell connections={connections} current={current}>
      <header className="database-heading">
        <span className="tile"><Icon name="database" size={25} /></span>
        <div><h1>{current.label}</h1><p><code>{current.database || current.id}</code></p></div>
      </header>
      {children}
    </Shell>
  );
}
