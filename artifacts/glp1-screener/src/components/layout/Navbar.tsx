import { Link, useLocation } from "wouter"
import { Dna, Database, Terminal, BookOpen } from "lucide-react"

export function Navbar() {
  const [location] = useLocation()

  const links = [
    { href: "/compounds", label: "Library", icon: Database },
    { href: "/screener", label: "Screener", icon: Terminal },
    { href: "/playbook", label: "Playbook", icon: BookOpen },
  ]

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group text-primary transition-colors">
          <Dna className="w-6 h-6 group-hover:animate-pulse shadow-primary drop-shadow-[0_0_8px_rgba(0,255,102,0.8)]" />
          <span className="font-bold tracking-tight text-lg drop-shadow-[0_0_4px_rgba(0,255,102,0.5)]">SNC</span>
        </Link>
        
        <div className="flex gap-6">
          {links.map((link) => {
            const Icon = link.icon
            const active = location.startsWith(link.href)
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-2 text-sm font-mono uppercase tracking-wider transition-colors ${
                  active ? "text-primary drop-shadow-[0_0_4px_rgba(0,255,102,0.5)]" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline-block">{link.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
