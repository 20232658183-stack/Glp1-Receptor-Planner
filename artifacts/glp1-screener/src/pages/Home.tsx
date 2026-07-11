import { Link } from "wouter"
import { motion } from "framer-motion"
import { useGetDashboardStats, useGetTopCompounds } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import {
  Dna, ArrowRight, FlaskConical, Database,
  Microscope, BarChart2, ShieldCheck, Atom
} from "lucide-react"

export function Home() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats()
  const { data: topCompounds, isLoading: topLoading } = useGetTopCompounds({ limit: 8 })

  return (
    <div className="flex flex-col">

      {/* Hero */}
      <section className="border-b border-border bg-card/20">
        <div className="container mx-auto px-4 py-16 max-w-7xl">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-2 mb-6">
              <Badge variant="outline" className="border-primary/40 text-primary font-mono text-xs">
                Open-Access Research Platform
              </Badge>
              <Badge variant="outline" className="border-border text-muted-foreground font-mono text-xs">
                GLP-1 Receptor Modulation
              </Badge>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 max-w-3xl">
              Natural GLP-1 Receptor Modulator{" "}
              <span className="text-primary">Virtual Screening Database</span>
            </h1>

            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed mb-8">
              A computational platform for identifying phytochemical GLP-1 receptor agonists and
              DPP-4 inhibitors from natural sources. Submit SMILES structures for in silico
              binding affinity prediction or explore the curated compound library.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/compounds">
                <Button className="gap-2">
                  <Database className="w-4 h-4" /> Browse Compound Library
                </Button>
              </Link>
              <Link href="/screener">
                <Button variant="outline" className="gap-2">
                  <FlaskConical className="w-4 h-4" /> In Silico Screener
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-b border-border bg-background">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          {statsLoading || !stats ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-lg overflow-hidden"
            >
              {[
                { label: "Compounds Indexed", value: stats.totalCompounds, icon: Database },
                { label: "Mean GLP-1 Score", value: `${stats.avgGlp1Score.toFixed(1)} / 100`, icon: BarChart2 },
                { label: "DPP-4 Inhibitors", value: stats.dpp4InhibitorCount, icon: Atom },
                { label: "Strong Evidence", value: stats.strongEvidenceCount, icon: ShieldCheck },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-background px-6 py-4 flex items-center gap-4">
                  <Icon className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <div className="text-2xl font-bold font-mono">{value}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Top compounds chart */}
      <section className="border-b border-border">
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          <div className="grid lg:grid-cols-3 gap-12">

            {/* Chart */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-primary" />
                    Top Candidates by GLP-1 Binding Score
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1 font-mono">
                    Predicted receptor affinity index (0–100). Higher = stronger binding potential.
                  </p>
                </div>
                <Link href="/compounds">
                  <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                    View all <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>

              {topLoading || !topCompounds ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <div className="bg-card border border-border rounded-lg p-4">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={topCompounds} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11, fill: 'hsl(var(--foreground))' }} tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                        contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
                        formatter={(v: any) => [`${v} / 100`, 'GLP-1 Score']}
                      />
                      <Bar dataKey="glp1Score" radius={[0, 4, 4, 0]} maxBarSize={18}>
                        {topCompounds.map((c, i) => (
                          <Cell key={c.id} fill={i === 0 ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.45)'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Comparison table */}
            <div>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Microscope className="w-5 h-5 text-primary" />
                Discovery Approach
              </h2>
              <Card className="border-border">
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {[
                      { metric: "Timeline", pharma: "10–15 years", open: "Weeks–Months" },
                      { metric: "Cost / patient", pharma: "$1,000+ / mo", open: "Free (oral)" },
                      { metric: "Screening method", pharma: "Wet-lab HTS", open: "In silico QSAR" },
                      { metric: "Compound source", pharma: "Synthetic library", open: "Phytochemical DB" },
                      { metric: "Access", pharma: "Prescription only", open: "Open access" },
                    ].map(({ metric, pharma, open }) => (
                      <div key={metric} className="grid grid-cols-3 text-sm">
                        <div className="px-4 py-3 text-muted-foreground font-mono text-xs uppercase tracking-wider bg-muted/20">{metric}</div>
                        <div className="px-4 py-3 text-muted-foreground border-x border-border">{pharma}</div>
                        <div className="px-4 py-3 text-primary font-medium">{open}</div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 text-xs font-mono uppercase tracking-wider text-muted-foreground border-t border-border">
                    <div className="px-4 py-2 bg-muted/20" />
                    <div className="px-4 py-2 border-x border-border">Pharmaceutical</div>
                    <div className="px-4 py-2 text-primary">This Platform</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-border bg-card/10">
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
            <Dna className="w-5 h-5 text-primary" /> Screening Methodology
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "SMILES Input",
                body: "Submit any compound as a SMILES string. Structures are parsed to extract topological descriptors including Morgan fingerprints and ring systems.",
              },
              {
                step: "02",
                title: "Lipinski Evaluation",
                body: "Each compound is assessed against Lipinski's Rule of 5 — MW, logP, H-bond donors/acceptors — to predict oral bioavailability prior to receptor docking.",
              },
              {
                step: "03",
                title: "GLP-1 Affinity Scoring",
                body: "A composite score (0–100) weights pharmacophore overlap with known GLP-1R agonists and DPP-4 active-site geometry for a rapid virtual hit assessment.",
              },
            ].map(({ step, title, body }) => (
              <div key={step} className="flex gap-4">
                <div className="font-mono text-3xl font-bold text-primary/20 shrink-0 leading-none pt-1">{step}</div>
                <div>
                  <h3 className="font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>

          <Separator className="my-8" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground max-w-xl">
              Scores are computational predictions only. Results should be validated by wet-lab
              assays before any clinical or supplementation application. Data sourced from PubChem,
              COCONUT, and peer-reviewed literature.
            </p>
            <Link href="/screener">
              <Button className="gap-2 shrink-0">
                <FlaskConical className="w-4 h-4" /> Screen a Compound
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
