import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
export function Brand({ dark = false }: { dark?: boolean }) {
  return <Link href="/" className={`brand ${dark ? "brand-dark" : ""}`} aria-label="EduBridge home"><span className="brand-icon"><BookOpenCheck size={19} strokeWidth={2.4} /></span><span>edu<span className="brand-accent">bridge</span></span></Link>;
}
