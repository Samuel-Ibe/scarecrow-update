
type PageHeaderProps = {
  title: string;
  description?: string;
  isDashboard?: boolean;
};

export function PageHeader({ title, description, isDashboard }: PageHeaderProps) {
  const textColor = isDashboard ? "text-white" : "text-foreground";
  const descriptionColor = isDashboard ? "text-neutral-200" : "text-muted-foreground";

  return (
    <div className="flex flex-col gap-1">
      <h1 className={`text-3xl font-bold tracking-tight ${textColor}`}>{title}</h1>
      {description && <p className={`${descriptionColor}`}>{description}</p>}
    </div>
  );
}
