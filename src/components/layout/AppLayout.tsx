import { Outlet } from "@tanstack/react-router";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileFooter } from "./MobileFooter";

interface Props {
  title: string;
}

export function AppLayout({ title }: Props) {
  return (
    <div className="min-h-screen w-full bg-background flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Header title={title} />
        <main className="flex-1 pt-16 pb-24 lg:pb-8 px-4 sm:px-6 lg:px-10 animate-fade-in">
          <Outlet />
        </main>
        <MobileFooter />
      </div>
    </div>
  );
}
