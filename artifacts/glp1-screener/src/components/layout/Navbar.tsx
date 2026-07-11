import { Link, useLocation } from "wouter"
import { Dna, Database, FlaskConical } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function Navbar() {
  const [location] = useLocation()

  const links = [
    { href: "/compounds", label: "Compound Library", icon: Database },
    { href: "/screener", label: "In Silico Screener", icon: FlaskConical },
  ]

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/90 backdrop-blur-md">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between max-w-7xl">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Dna className="w-5 h-5 text-primary" />
          <span className="font-bold tracking-tight text-sm text-foreground">GLP-1 Screener</span>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-border text-muted-foreground font-mono hidden sm:flex">
            v1.0 · Open Source
          </Badge>
        </Link>

        <div className="flex items-center gap-1">
          {links.map((link) => {
            const Icon = link.icon
            const active = location.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
