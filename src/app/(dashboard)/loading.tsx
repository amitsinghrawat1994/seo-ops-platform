import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
            <section className="space-y-3">
                <Card size="sm" className="gap-3">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-56" />
                        <Skeleton className="h-3 w-80" />
                    </CardHeader>
                    <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div key={index} className="rounded-md border border-border/80 bg-muted/30 p-2.5">
                                <Skeleton className="h-3 w-24" />
                                <Skeleton className="mt-2 h-6 w-16" />
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-52" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-52 w-full" />
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3 w-64" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton key={index} className="h-14 w-full" />
                        ))}
                    </CardContent>
                </Card>
            </section>

            <aside className="space-y-3">
                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-24" />
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-32" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Skeleton className="h-52 w-full" />
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Skeleton key={index} className="h-12 w-full" />
                        ))}
                    </CardContent>
                </Card>
            </aside>
        </div>
    );
}
