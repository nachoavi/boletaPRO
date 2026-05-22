import { Eyebrow } from "@/components/brand/eyebrow";
import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
};

export function PageHeader({ eyebrow, title, description, actions, className }: Props) {
  return (
    <header
      className={cn(
        "relative overflow-hidden border-b border-white/8 px-6 py-10 sm:px-10",
        className,
      )}
    >
      <div className="grid-dark pointer-events-none absolute inset-0" />
      <div className="absolute top-0 bottom-0 left-0 w-1 bg-azul" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="font-sans text-3xl font-extrabold tracking-tight text-hueso sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="max-w-xl text-sm text-gris sm:text-base">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}
