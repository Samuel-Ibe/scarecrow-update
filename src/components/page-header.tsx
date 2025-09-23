
type PageHeaderProps = {
  title: string;
  description?: string;
  isDashboard?: boolean;
};

export function PageHeader({ title, description, isDashboard }: PageHeaderProps) {
  const textColor = isDashboard ? "text-white" : "text-foreground";
  const descriptionColor = isDashboard ? "text-neutral-300" : "text-muted-foreground";

  return (
    <div className="flex flex-col gap-1 text-shadow-lg">
      <h1 className={`text-3xl font-bold tracking-tight font-headline ${textColor} drop-shadow-md`}>{title}</h1>
      {description && <p className={`${descriptionColor} drop-shadow-sm`}>{description}</p>}
    </div>
  );
}
