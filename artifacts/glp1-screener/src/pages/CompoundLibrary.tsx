import { useState } from "react"
import { Link } from "wouter"
import { motion } from "framer-motion"
import { useListCompounds } from "@workspace/api-client-react"
import type { CompoundMechanism } from "@workspace/api-client-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { Search, Filter, Database, ArrowUpRight, ChevronDown } from "lucide-react"

const MECHANISMS: { value: CompoundMechanism | "all"; label: string }[] = [
  { value: "all", label: "All Mechanisms" },
  { value: "receptor_agonist", label: "GLP-1R Agonist" },
  { value: "dpp4_inhibitor", label: "DPP-4 Inhibitor" },
  { value: "both", label: "Dual Action" },
]

const EVIDENCE_COLOR: Record<string, string> = {
  strong: "text-primary border-primary/40",
  moderate: "text-accent border-accent/40",
  emerging: "text-yellow-400 border-yellow-400/40",
  theoretical: "text-muted-foreground border-border",
}

export function CompoundLibrary() {
  const [search, setSearch] = useState("")
  const [mechanism, setMechanism] = useState<CompoundMechanism | "all">("all")
  const [minScore, setMinScore] = useState(0)

  const { data: compounds, isLoading } = useListCompounds({
    search: search || undefined,
    mechanism: mechanism !== "all" ? mechanism : undefined,
    minScore: minScore > 0 ? minScore : undefined,
  })

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="border-b border-border bg-card/20">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2 mb-1">
                <Database className="w-5 h-5 text-primary" />
                Compound Library
              </h1>
              <p className="text-sm text-muted-foreground font-mono">
                Curated phytochemicals screened for GLP-1 receptor modulation activity
              </p>
            </div>
            {compounds && (
              <div className="text-right shrink-0">
                <div className="text-2xl font-bold font-mono">{compounds.length}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">compounds</div>
              </div>
            )}
          </div>

          <Separator className="my-5" />

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search name or source plant…"
                className="pl-9 h-9 text-sm bg-background"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {MECHANISMS.map(({ value, label }) => (
                <Button
                  key={value}
                  size="sm"
                  variant={mechanism === value ? "default" : "outline"}
                  className="h-9 text-xs"
                  onClick={() => setMechanism(value)}
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                Min score: <strong className="text-foreground">{minScore}</strong>
              </span>
              <input
                type="range" min="0" max="90" step="10"
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="w-24 accent-primary"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : !compounds?.length ? (
          <div className="py-24 text-center text-muted-foreground">
            <Filter className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="font-mono text-sm">No compounds match the current filters.</p>
          </div>
        ) : (
          <>
            {/* Column headers */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-mono uppercase tracking-wider text-muted-foreground border-b border-border mb-1">
              <div className="col-span-3">Compound</div>
              <div className="col-span-2">Source</div>
              <div className="col-span-2">Mechanism</div>
              <div className="col-span-1 text-center">Score</div>
              <div className="col-span-2">Binding Bar</div>
              <div className="col-span-1 text-center">HbA1c</div>
              <div className="col-span-1 text-right">Evidence</div>
            </div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="divide-y divide-border/50">
              {compounds.map((c, i) => {
                const evidenceLevel = c.evidenceLevel ?? "theoretical"
                return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Link href={`/compounds/${c.id}`}>
                    <div className="group grid grid-cols-12 gap-4 px-4 py-3.5 hover:bg-muted/30 rounded-md transition-colors cursor-pointer items-center">
                      {/* Name */}
                      <div className="col-span-12 md:col-span-3 flex items-center gap-2">
                        <span className="font-semibold text-sm group-hover:text-primary transition-colors">{c.name}</span>
                        <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-opacity shrink-0" />
                      </div>

                      {/* Source */}
                      <div className="hidden md:block col-span-2 text-xs text-muted-foreground truncate" title={c.sourcePlant}>
                        {c.sourcePlant.split(",")[0]}
                      </div>

                      {/* Mechanism */}
                      <div className="hidden md:block col-span-2">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {c.mechanism === "receptor_agonist" ? "GLP-1R Agonist"
                            : c.mechanism === "dpp4_inhibitor" ? "DPP-4 Inhibitor"
                            : c.mechanism === "both" ? "Dual Action" : "Unknown"}
                        </Badge>
                      </div>

                      {/* Score */}
                      <div className="hidden md:block col-span-1 text-center font-mono text-sm font-bold text-primary">
                        {c.glp1Score}
                      </div>

                      {/* Bar */}
                      <div className="hidden md:flex col-span-2 items-center">
                        <Progress value={c.glp1Score} className="h-1.5 w-full" />
                      </div>

                      {/* HbA1c */}
                      <div className="hidden md:block col-span-1 text-center text-xs font-mono text-muted-foreground">
                        {c.hba1cReduction ? `−${c.hba1cReduction}%` : "—"}
                      </div>

                      {/* Evidence */}
                      <div className="hidden md:flex col-span-1 justify-end">
                        <Badge variant="outline" className={`text-[10px] font-mono ${EVIDENCE_COLOR[evidenceLevel] ?? ""}`}>
                          {evidenceLevel}
                        </Badge>
                      </div>
                    </div>
                  </Link>
                </motion.div>
                )
              })}
            </motion.div>
          </>
        )}
      </div>
    </div>
  )
}
