import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "green" | "blue" | "orange" | "violet";
  footnote?: string;
}

export function StatCard({ label, value, detail, icon: Icon, tone, footnote }: Props) {
  return (
    <article className="stat-card">
      <div className="stat-top"><span>{label}</span><div className={`stat-icon stat-icon-${tone}`}><Icon size={18} /></div></div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot"><span className="stat-detail">{detail}</span>{footnote && <span className="stat-footnote">{footnote}</span>}</div>
    </article>
  );
}
