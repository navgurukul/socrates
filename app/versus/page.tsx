import { Suspense } from "react";
import { PageContainer, PageNavSection, PageHeader } from "@/components/common";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { VersusLandingContent } from "@/components/versus/VersusLandingContent";
import { getCurrentUser } from "@/lib/auth/get-user";

export const metadata = {
  title: "Versus | Bug Battle Arena",
  description:
    "Compete on the same debugging challenge: 1 vs 1, 1 vs 4, in teams or in an open battle.",
};

export default async function VersusPage() {
  const user = await getCurrentUser();

  return (
    <PageContainer withScrollArea>
      <PageNavSection backHref="/" backLabel="Back to Home" showAuth />

      <PageHeader
        title="Versus"
        highlightText="Arena"
        description="Everyone gets the same challenge. Play 1 vs 1, 1 vs 4, team against team, or in an open battle."
        align="center"
      />

      <Suspense fallback={<LoadingScreen fullScreen={false} />}>
        <VersusLandingContent isAuthenticated={!!user} />
      </Suspense>
    </PageContainer>
  );
}
