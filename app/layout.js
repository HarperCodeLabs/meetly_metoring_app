import "./globals.css";
import Header from "@/components/Header";

export const metadata = {
  title: "meetly — find someone who's been there",
  description:
    "Browse mentors, filter by what you need, book an open slot, pay, and get a meeting link once the mentor accepts.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Header />
        <main className="container main">{children}</main>
        <footer className="site-footer">
          <div className="container">
            Test build · payments and payouts are simulated · not for production
          </div>
        </footer>
      </body>
    </html>
  );
}
