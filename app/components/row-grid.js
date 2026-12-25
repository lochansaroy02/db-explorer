"use client";

import { useRef, useState } from "react";
import Icon from "./glyph";

function CellValue({ value }) {
  if (value === null) return <span className="null-value">NULL</span>;
  if (value === "") return <span className="null-value">Empty string</span>;
  return value;
}

export default function RowGrid({ columns, rows, offset }) {
  const dialog = useRef(null);
  const [selectedRow, setSelectedRow] = useState(null);

  return (
    <>
      <div className="grid-scroll" role="region" aria-label="Table rows" tabIndex={0}>
        <table className="row-grid">
          <thead>
            <tr>
              <th scope="col" className="row-number">#</th>
              {columns.map(({ name, type, keyPosition }) => (
                <th scope="col" key={name}>
                  <span className="column-name">{keyPosition !== null && <span title="Primary key"><Icon name="key" size={13} /></span>}{name}</span>
                  <span className="column-type">{type}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td className="row-number">
                  <button type="button" className="row-button" aria-label={`View row ${offset + index + 1}`}
                    onClick={() => {
                      setSelectedRow(index);
                      dialog.current.showModal();
                    }}>
                    {offset + index + 1}<Icon name="expand" size={13} />
                  </button>
                </td>
                {row.map((value, column) => <td key={column}><div className="cell-value"><CellValue value={value} /></div></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog ref={dialog} className="row-dialog" aria-labelledby="row-dialog-title">
        <div className="dialog-heading">
          <h2 id="row-dialog-title">Row {selectedRow === null ? "" : offset + selectedRow + 1}</h2>
          <form method="dialog">
            <button className="icon-button" aria-label="Close row details"><Icon name="close" /></button>
          </form>
        </div>
        {selectedRow !== null && <dl className="row-details">
          {columns.map(({ name, type }, index) => (
            <div key={name}>
              <dt>{name} <small>{type}</small></dt>
              <dd><CellValue value={rows[selectedRow][index]} /></dd>
            </div>
          ))}
        </dl>}
      </dialog>
    </>
  );
}
