import { events } from "@/data/events";
import type { EventEntry } from "@/data/events";
import styles from "./ShowsTab.module.css";

/** Local calendar date as YYYY-MM-DD (toISOString would shift to UTC). */
function localTodayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function fmtDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function statusLabel(e: EventEntry): string {
  if (e.status === "canceled") return "Canceled";
  if (e.hidden) return "Hidden";
  if (e.soldOut) return "Sold out";
  if (e.ticketSource === "none") return "Placeholder";
  if (e.onSaleAt && new Date(e.onSaleAt).getTime() > Date.now()) {
    return "Sale not open";
  }
  return "Tickets on sale";
}

function ShowRow({ show }: { show: EventEntry }) {
  const label = statusLabel(show);
  return (
    <li className={styles.row}>
      <div className={styles.rowMain}>
        <span className={styles.date}>
          {show.isoDate ? fmtDate(show.isoDate) : "No date"}
        </span>
        <span className={styles.city}>
          {show.city}, {show.stateAbbr}
        </span>
        <span className={styles.venue}>
          {show.venue?.name ?? "No venue yet"}
        </span>
      </div>
      <div className={styles.rowMeta}>
        <span className={styles.badge} data-status={label}>
          {label}
        </span>
        {show.url && (
          <a
            className={styles.link}
            href={show.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Tickets
          </a>
        )}
      </div>
      {show.note && <p className={styles.note}>{show.note}</p>}
    </li>
  );
}

function ShowSection({ title, shows }: { title: string; shows: EventEntry[] }) {
  if (shows.length === 0) return null;
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>
        {title} <span className={styles.count}>{shows.length}</span>
      </h2>
      <ul className={styles.list}>
        {shows.map((show) => (
          <ShowRow key={`${show.slug}-${show.isoDate ?? "tba"}`} show={show} />
        ))}
      </ul>
    </section>
  );
}

export default function ShowsTab() {
  const today = localTodayISO();
  const dated = events.filter((e): e is EventEntry & { isoDate: string } =>
    Boolean(e.isoDate),
  );
  const upcoming = dated
    .filter((e) => e.isoDate >= today)
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  const past = dated
    .filter((e) => e.isoDate < today)
    .sort((a, b) => b.isoDate.localeCompare(a.isoDate));
  const undated = events.filter((e) => !e.isoDate);

  return (
    <div className={styles.shows}>
      <ShowSection title="Upcoming shows" shows={upcoming} />
      <ShowSection title="Past shows" shows={past} />
      <ShowSection title="No date" shows={undated} />
    </div>
  );
}
