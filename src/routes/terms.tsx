import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";

export const Route = createFileRoute("/terms")({ component: Page });

function Page() {
  return (
    <AppLayout title="Terms & Conditions">
      <div className="max-w-3xl mx-auto bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-card">
        <h2 className="font-display text-xl font-semibold">Terms &amp; Conditions</h2>
        <p className="text-muted-foreground text-sm mt-2">Last updated {new Date().toLocaleDateString()}</p>
        <p className="mt-4 text-sm text-foreground/90">
          By using Motto Project you agree to use the platform in line with your organisation's policies. The information you enter belongs to your company and must be handled responsibly.
        </p>
        <h3 className="font-display font-semibold mt-6">Use of the Service</h3>
        <p className="text-sm text-foreground/90 mt-2">The application is intended for authorised employees only. Sharing your login credentials is not permitted.</p>
        <h3 className="font-display font-semibold mt-6">Liability</h3>
        <p className="text-sm text-foreground/90 mt-2">The service is provided on an "as is" basis. Always verify critical project data before acting on it.</p>
      </div>
    </AppLayout>
  );
}
