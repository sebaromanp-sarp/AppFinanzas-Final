import { CategoryIcon } from "./IconMap";

export function StatusBadge({ status }: { status: "pagado" | "pendiente" }) {
  if (status === "pagado") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        Pagado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-medium text-warn">
      <span className="h-1.5 w-1.5 rounded-full bg-warn" />
      Pendiente
    </span>
  );
}

export function CategoryBadge({
  name,
  color,
  icon,
}: {
  name: string;
  color: string;
  icon?: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink">
      {icon ? (
        <CategoryIcon name={icon} className="h-3 w-3" />
      ) : (
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      )}
      {name}
    </span>
  );
}
