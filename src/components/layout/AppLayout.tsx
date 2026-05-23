"use client";
import Sidebar from "./Sidebar";

export default function AppLayout({ children, userName }: { children: React.ReactNode; userName?: string | null }) {
  return (
    <div className="flex min-h-screen bg-[#f7f5f0]">
      <Sidebar userName={userName} />
      <main className="flex-1 ml-60 p-8">
        {children}
      </main>
    </div>
  );
}
