"use client";

const STATUS_MAP: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "badge-good",
  SALE_DONE: "badge-done",
  BAD_LEAD: "badge-bad",
  DID_NOT_CONNECT: "badge-dnc",
};

const STATUS_LABEL: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "Follow Up",
  SALE_DONE: "Sale Done",
  BAD_LEAD: "Bad Lead",
  DID_NOT_CONNECT: "No Connect",
};

interface DataTableProps {
  rows: Record<string, unknown>[];
  caption?: string;
  variant?: "default" | "skipped";
}

export default function DataTable({ rows, caption, variant = "default" }: DataTableProps) {
  if (!rows.length) return null;
  const columns = Object.keys(rows[0]);

  return (
    <div className="w-full overflow-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-sm text-left">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
          <tr>
            {columns.map((col) => (
              <th key={col} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                {col.replace(/_/g, " ")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50 transition-colors">
              {columns.map((col) => {
                const val = String(row[col] ?? "");
                const isStatus = col === "crm_status";
                const isSkipReason = col === "skip_reason";
                return (
                  <td key={col} className="px-4 py-3 text-slate-700 whitespace-nowrap max-w-[200px] truncate">
                    {isStatus && val ? (
                      <span className={`badge ${STATUS_MAP[val] ?? "badge-default"}`}>
                        {STATUS_LABEL[val] ?? val}
                      </span>
                    ) : isSkipReason && val ? (
                      <span className="badge badge-bad">{val}</span>
                    ) : (
                      <span title={val}>{val || <span className="text-slate-300">—</span>}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
