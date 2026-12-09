import Link from "next/link";
import { Brand } from "@/components/brand";
export function SiteNav() {
  return <header className="site-header"><div className="site-nav-wrap"><Brand /><nav className="public-links" aria-label="Main navigation"><Link href="/features">Features</Link><Link href="/about">About</Link><Link href="/pricing">Pricing</Link><Link href="/faq">FAQ</Link></nav><div className="nav-actions"><Link className="nav-login" href="/login">Log in</Link><Link className="button button-primary button-sm" href="/signup">Get started <span aria-hidden="true">→</span></Link></div></div></header>;
}
