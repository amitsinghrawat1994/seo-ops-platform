import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

function SettingsSection({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">{title}</CardTitle>
                <CardDescription className="text-xs">{description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">{children}</CardContent>
        </Card>
    );
}

export default function SettingsPage() {
    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
                <p className="text-sm text-muted-foreground">
                    Manage your project and workspace settings.
                </p>
            </div>

            <SettingsSection
                title="Project"
                description="Update your project name and target domain."
            >
                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Project Name</label>
                    <Input defaultValue="example.com" className="h-8 text-sm" />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Domain</label>
                    <Input defaultValue="https://example.com" className="h-8 text-sm" />
                </div>
                <Button size="sm" className="h-8 text-xs">Save Changes</Button>
            </SettingsSection>

            <SettingsSection
                title="Crawler"
                description="Control how deeply and how many pages are crawled."
            >
                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Max Pages</label>
                        <Input defaultValue="5000" type="number" className="h-8 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Max Depth</label>
                        <Input defaultValue="3" type="number" className="h-8 text-sm" />
                    </div>
                </div>
                <Button size="sm" className="h-8 text-xs">Save Crawler Settings</Button>
            </SettingsSection>

            <SettingsSection
                title="Notifications"
                description="Choose when you receive alerts for crawl events."
            >
                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Alert Email</label>
                    <Input defaultValue="user@example.com" type="email" className="h-8 text-sm" />
                </div>
                <Button size="sm" className="h-8 text-xs">Save Notification Preferences</Button>
            </SettingsSection>

            <Card className="border-destructive/40">
                <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-semibold text-destructive">Danger Zone</CardTitle>
                    <CardDescription className="text-xs">
                        Irreversible actions. Proceed with caution.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Separator className="mb-4" />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-medium">Delete Project</p>
                            <p className="text-xs text-muted-foreground">
                                Permanently delete this project and all associated data.
                            </p>
                        </div>
                        <Button variant="destructive" size="sm" className="h-8 text-xs">
                            Delete Project
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
