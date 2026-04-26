import { Suspense } from "react";
import { OverviewDashboard } from "@/components/dashboard/overview-dashboard";
import Loading from "./loading";

// OverviewDashboard is a client component that uses useSearchParams.
// Wrapping it in Suspense satisfies Next.js's requirement for an explicit boundary.
export default function OverviewPage() {
    return (
        <Suspense fallback={<Loading />}>
            <OverviewDashboard />
        </Suspense>
    );
}
