"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, User } from "@/components/icons";

export default function Header() {
  const path = usePathname();
  const isFind = path === "/" || path.startsWith("/mentors");
  const isBecome = path.startsWith("/become") || path.startsWith("/mentor");

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Leaf />
          </span>
          meetly
        </Link>
        <nav className="site-nav">
          <Link href="/" className={`navlink${isFind ? " active" : ""}`}>
            Find mentors
          </Link>
          <Link
            href="/become-a-mentor"
            className={`navlink${isBecome ? " active" : ""}`}
          >
            Become a mentor
          </Link>
          <Link href="/bookings" className="navlink">
            My bookings
          </Link>
          <Link href="/bookings" className="avatar-btn" aria-label="Account">
            <User />
          </Link>
        </nav>
      </div>
    </header>
  );
}
