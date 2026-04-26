import { Inbox } from "lucide-react";

type EmptyStateProps = {
    title: string;
    description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center">
            <span className="mb-2 inline-flex size-8 items-center justify-center rounded-full bg-muted">
                <Inbox className="size-4 text-muted-foreground" />
            </span>
            <p className="text-sm font-medium">{title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
    );
}