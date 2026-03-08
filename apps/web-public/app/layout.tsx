import type { ReactNode } from "react";

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Segoe UI, sans-serif", margin: 0, background: "#0e1a2b", color: "#f9fcff" }}>{children}</body>
    </html>
  );
}
