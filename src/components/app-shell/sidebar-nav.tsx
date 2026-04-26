"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, FolderKanban, Gauge, Layers, Settings, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { label: "Overview", icon: Gauge, href: "/" },
    { label: "Projects", icon: FolderKanban, href: "/projects" },
    { label: "Site Audit", icon: Layers, href: "/site-audit" },
    { label: "Recommendations", icon: Sparkles, href: "/recommendations" },
    { label: "AI Copilot", icon: Bot, href: "/ai-copilot" },
    { label: "Settings", icon: Settings, href: "/settings" },
];

export function SidebarNav() {
    const pathname = usePathname();

    return (
        <nav className="flex-1 space-y-1 p-2">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

                return (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors",
                            isActive
                                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                                : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                        )}
                    >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
