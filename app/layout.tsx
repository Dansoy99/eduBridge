import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
export const metadata: Metadata = {
  title: { default: "EduBridge — Learn with confidence", template: "%s · EduBridge" },
  description: "A free, supportive AI learning companion for students everywhere. Understand lessons, build better study habits, and learn in English or Filipino.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to main content</a><Providers>{children}</Providers></body></html>;
}
