import { Bot, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function AiCopilotPage() {
    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-xl font-semibold tracking-tight">AI Copilot</h1>
                <p className="text-sm text-muted-foreground">
                    Ask questions about your SEO data or get tailored recommendations.
                </p>
            </div>

            <Card>
                <CardContent className="pt-5 space-y-4">
                    {/* Suggestion chips */}
                    <div className="flex flex-wrap gap-2">
                        {[
                            "What are my most critical SEO issues?",
                            "How can I improve my health score?",
                            "Which pages need the most work?",
                            "Summarise my last crawl",
                        ].map((prompt) => (
                            <button
                                key={prompt}
                                type="button"
                                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                                <Sparkles className="size-3" />
                                {prompt}
                            </button>
                        ))}
                    </div>

                    {/* Placeholder chat history */}
                    <div className="rounded-lg border border-border/80 bg-muted/20 p-4 text-center">
                        <Bot className="mx-auto size-8 text-muted-foreground/50" />
                        <p className="mt-2 text-sm font-medium text-muted-foreground">Start a conversation</p>
                        <p className="text-xs text-muted-foreground">
                            AI Copilot will analyse your latest crawl data and provide actionable insights.
                        </p>
                    </div>

                    {/* Input bar */}
                    <div className="flex gap-2">
                        <Textarea
                            placeholder="Ask anything about your SEO data…"
                            className="min-h-0 resize-none text-sm"
                            rows={2}
                        />
                        <Button className="shrink-0 self-end gap-2">
                            <Sparkles className="size-4" />
                            Send
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        AI Copilot is powered by OpenAI. Responses are generated based on your crawl data.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
