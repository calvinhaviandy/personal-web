import Link from "next/link";
import Icon from "./Icon";

export default function Navbar() {
  return (
    <header className="site-header">
      <nav className="site-header-inner" aria-label="Main navigation">
        <Link href="/" className="brand" aria-label="Calvin Haviandy, home">
          <span className="brand-symbol" aria-hidden="true">
            <Icon name="asterisk" />
          </span>
          <span className="brand-name">CALVIN / HAVIANDY</span>
        </Link>
        <div className="header-links">
          <Link href="/#work">Work</Link>
          <Link href="/#about">About</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/#contact">Contact</Link>
        </div>
      </nav>
    </header>
  );
}
