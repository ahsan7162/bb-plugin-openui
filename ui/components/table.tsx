// OpenUI's Table with what a table needs to be used: sort by a header, search, copy and save. ui/library.ts swaps it in
// with the stock props and description untouched, so the prompt doesn't change. Styles in stock.css.
import { createContext, useContext, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useIsQueryLoading, type ComponentRenderer } from "@openuidev/react-lang";
import { IconButton, ScrollableTable, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSkeleton } from "../../vendor/react-ui";
import { experimental_copyToClipboard, experimental_saveFile } from "@get-bb/plugin-sdk/app";
import { ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Copy, Download, Search } from "lucide-react";
import { toast } from "sonner";
import { mdTable, saysAs } from "../astext";
import { tip } from "../Tips";
import { Button, useStreaming } from "./kit";
import { cellText, delimited, grouped, shownRows, type Column, type Sort } from "./table/cells";

/** Rows on a page: OpenUI's own 10 in a reply, more where a table has a tab of its own. */
export const PageSize = createContext(10);

/** From a Focus around the table: the row it points at, whose page is turned to, and where the table says which rows it shows, in order. */
export const FocusedRow = createContext<{ row: number | null; order: RefObject<number[] | null> } | null>(null);

const sortSays = (down: boolean | null) => (down === null ? "Sort" : down ? "Back to the original order" : "Sort the other way");
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : value === null || value === undefined ? [] : [value]);

function columnsOf(columns: unknown): Column[] {
  return list(columns).flatMap((col) => {
    const props = (col as { props?: Record<string, unknown> } | null)?.props;
    return props ? [{ label: String(props.label ?? ""), cells: list(props.data), sortable: props.type !== "action", number: props.type === "number" }] : [];
  });
}

export const TableView: ComponentRenderer<{ columns?: unknown }> = ({ props, renderNode }) => {
  const loading = useIsQueryLoading();
  const streaming = useStreaming();
  const focus = useContext(FocusedRow);
  const PAGE = useContext(PageSize);
  const [sort, setSort] = useState<Sort>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const columns = useMemo(() => columnsOf(props.columns), [props.columns]);
  const count = Math.max(0, ...columns.map((c) => c.cells.length));
  const rows = useMemo(() => shownRows(columns, count, query, sort), [columns, count, query, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const at = Math.min(page, pages - 1);

  const now = useRef(rows);
  now.current = rows;
  const order = focus?.order;
  useEffect(() => {
    if (order) order.current = rows;
  }, [order, rows]);
  const pointed = focus?.row ?? null;
  useEffect(() => {
    const place = pointed === null ? -1 : now.current.indexOf(pointed);
    if (place >= 0) setPage(Math.floor(place / PAGE));
  }, [pointed, PAGE]);

  if (loading && count === 0) return <TableSkeleton rows={5} columns={Math.max(columns.length, 3)} />;
  if (columns.length === 0) return null;

  const sortBy = (column: number) => {
    setSort(sort?.column !== column ? { column, down: false } : sort.down ? null : { column, down: true });
    setPage(0);
  };
  const copy = () =>
    void experimental_copyToClipboard({ text: delimited(columns, rows, "\t") }).then(
      (done) => (done === false ? toast.error("The table could not be copied") : toast.success(`Copied ${rows.length} ${rows.length === 1 ? "row" : "rows"}`)),
      () => toast.error("The table could not be copied"),
    );
  const save = () =>
    // The mark in front tells Excel the file is UTF-8.
    void experimental_saveFile({ fileName: "table.csv", blob: new Blob(["\uFEFF", delimited(columns, rows, ",")], { type: "text/csv" }) }).then(
      (outcome) => void (outcome !== "started" && toast.error("The table could not be saved")),
    );
  // Copy as text gets every row shown by the search, not only this page.
  const said = () => {
    const kept = columns.filter((c) => c.sortable);
    return mdTable([kept.map((c) => c.label), ...rows.map((row) => kept.map((c) => (c.number ? grouped(c.cells[row]) : cellText(c.cells[row]))))]);
  };
  const long = count > 10;
  const usable = !streaming && count > 1;

  return (
    <div ref={saysAs(said)} className="bbui-table" data-long={long || undefined}>
      {usable ? (
        <div className="bbui-table-tools" data-bbui-toolbar="">
          {long ? (
            <label className="bbui-table-search">
              <Search size={14} strokeWidth={1.75} aria-hidden={true} />
              <input
                type="search"
                aria-label="Search the table"
                placeholder={`Search ${count.toLocaleString("en-US")} rows`}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} // in a Form, Enter would submit it
              />
            </label>
          ) : null}
          <Button variant="tool" aria-label="Copy the table" aria-description="Copy, to paste into a spreadsheet" {...tip("Copy, to paste into a spreadsheet")} onClick={copy}>
            <Copy size={14} strokeWidth={1.75} aria-hidden={true} />
          </Button>
          <Button variant="tool" aria-label="Save the table as CSV" {...tip("Save as CSV")} onClick={save}>
            <Download size={14} strokeWidth={1.75} aria-hidden={true} />
          </Button>
          <span className="bbui-table-found" role="status">{query.trim() ? `${rows.length.toLocaleString("en-US")} found` : ""}</span>
        </div>
      ) : null}
      <ScrollableTable>
        <TableHeader>
          <TableRow>
            {columns.map((c, i) => {
              const down = sort?.column === i ? sort.down : null;
              const Arrow = down === null ? ArrowUpDown : ArrowUp;
              return (
                <TableHead key={i} aria-sort={down === null ? undefined : down ? "descending" : "ascending"}>
                  {usable && c.sortable ? (
                    <button type="button" className="bbui-table-sort" data-on={down !== null || undefined} data-down={down || undefined} aria-description={sortSays(down)} {...tip(sortSays(down))} onClick={() => sortBy(i)}>
                      {c.label}
                      <Arrow size={12} strokeWidth={2} aria-hidden={true} />
                    </button>
                  ) : c.label}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.slice(at * PAGE, (at + 1) * PAGE).map((row) => (
            <TableRow key={row} data-row={row}>
              {columns.map((c, i) => {
                const cell = c.cells[row];
                return <TableCell key={i}>{typeof cell === "object" && cell !== null ? renderNode(cell) : c.number ? grouped(cell) : String(cell ?? "")}</TableCell>;
              })}
            </TableRow>
          ))}
        </TableBody>
      </ScrollableTable>
      {rows.length === 0 && query.trim() ? <p className="bbui-table-none">No row has "{query.trim()}".</p> : null}
      {pages > 1 ? (
        <div className="bbui-table-pages">
          <IconButton aria-label="Previous page" size="small" variant="secondary" icon={<ChevronLeft size={16} />} disabled={at === 0} onClick={() => setPage(at - 1)} />
          <span>
            {at + 1} / {pages}
          </span>
          <IconButton aria-label="Next page" size="small" variant="secondary" icon={<ChevronRight size={16} />} disabled={at >= pages - 1} onClick={() => setPage(at + 1)} />
        </div>
      ) : null}
    </div>
  );
};
