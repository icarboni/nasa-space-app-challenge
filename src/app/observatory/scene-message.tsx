import { Button } from "@/components/ui/button";

interface SceneMessageProps {
  title: string;
  children: React.ReactNode;
  action?: { label: string; onClick: () => void };
}

export function SceneMessage({ title, children, action }: SceneMessageProps) {
  return (
    <div role="alert" className="absolute inset-0 grid place-items-center px-6">
      <div className="max-w-md animate-rise">
        <h1 className="text-balance font-display text-title">{title}</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">{children}</p>
        {action && (
          <Button className="mt-8" size="lg" onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </div>
    </div>
  );
}
