import type { ReactNode } from "react";
import Navbar from "../components/Navbar";

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <div className="app-container">{children}</div>
      </main>
    </div>
  );
}