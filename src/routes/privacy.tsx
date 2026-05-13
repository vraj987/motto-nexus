import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";

export const Route = createFileRoute("/privacy")({ component: Page });

function Page() {
  return (
    <AppLayout title="Privacy Policy">
      <div className="max-w-3xl mx-auto bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-card prose prose-sm max-w-none">
        <h2 className="font-display text-xl font-semibold">Privacy Policy</h2>
        <p className="text-muted-foreground text-sm mt-2">Last updated {new Date().toLocaleDateString()}</p>
        <p className="mt-4 text-sm text-foreground/90">
          Motto Project respects your privacy. This application stores project information you enter for the sole purpose of helping your team track builder sites and product requirements. We do not sell or share your data with third parties.
        </p>
        <h3 className="font-display font-semibold mt-6">Information We Collect</h3>
        <p className="text-sm text-foreground/90 mt-2">Profile details (name, code, mobile) and project records you create within the app.</p>
        <h3 className="font-display font-semibold mt-6">How We Use It</h3>
        <p className="text-sm text-foreground/90 mt-2">To display your projects, enable updates, and provide a personalised experience inside the app.</p>
        <h3 className="font-display font-semibold mt-6">Contact</h3>
        <p className="text-sm text-foreground/90 mt-2">Reach out to your administrator for any privacy related queries.</p>
      </div>
    </AppLayout>
  );
}
