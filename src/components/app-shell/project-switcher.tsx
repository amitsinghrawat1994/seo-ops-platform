"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronsUpDown, Globe } from "lucide-react";

import { type Project } from "@/types/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ProjectSwitcherProps = {
    projects: Project[];
};

export function ProjectSwitcher({ projects }: ProjectSwitcherProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const projectId = searchParams.get("projectId");

    // Fall back to the first project when no URL param is set.
    const active = projects.find((p) => p.id === projectId) ?? projects[0] ?? null;

    function select(id: string) {
        const params = new URLSearchParams(searchParams.toString());
        params.set("projectId", id);
        router.push(`${pathname}?${params.toString()}`);
    }

    if (projects.length === 0) {
        return (
            <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 text-xs text-muted-foreground sm:min-w-[220px]"
                disabled
            >
                No projects
            </Button>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 justify-between gap-1 px-2 text-xs sm:min-w-[220px]"
                >
                    <span className="flex min-w-0 items-center gap-1.5">
                        <Globe className="size-3 shrink-0 text-muted-foreground" />
                        <span className="truncate">{active?.name ?? "Select project"}</span>
                    </span>
                    <ChevronsUpDown className="size-3 shrink-0 opacity-50" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[260px]">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                    Projects
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {projects.map((p) => (
                    <DropdownMenuItem
                        key={p.id}
                        onSelect={() => select(p.id)}
                        className="gap-2"
                    >
                        <Check
                            className={cn(
                                "size-3.5 shrink-0",
                                p.id === active?.id ? "opacity-100" : "opacity-0",
                            )}
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm">{p.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{p.domain}</p>
                        </div>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
