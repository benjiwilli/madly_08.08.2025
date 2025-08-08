import React from 'react';
import { cn } from '../../../utils/cn';

export default function CompactTable({
  columns = [],
  rows = [],
  className = '',
  stickyHeader = true,
  caption,
  ariaLabel,
}) {
  return (
    <div className={cn('w-full overflow-auto border border-border rounded-lg', className)}>
      <table className="min-w-full text-sm" aria-label={ariaLabel}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        {columns.length > 0 && (
          <thead className="bg-muted/50">
            <tr className="border-b border-border">
              {columns.map((c) => (
                <th
                  key={c.key || c.header}
                  scope="col"
                  className={cn('text-left font-medium compact-cell', stickyHeader && 'sticky top-0 bg-muted/50')}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id || i} className="border-b border-border/60 hover:bg-muted/40 compact-row">
              {columns.map((c) => (
                <td key={c.key || c.header} className="compact-cell align-middle">
                  {typeof c.render === 'function' ? c.render(r[c.key], r) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


