import { Link } from "wouter"
import { motion } from "framer-motion"
import { useGetDashboardStats } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Dna, ArrowRight, Zap, Target, Activity, Clock, DollarSign, Database, Terminal as TerminalTerminalIcon, BookOpen as BookOpenIcon } from "lucide-react"

export function Home() {
  const { data: stats, isLoading } = useGetDashboardStats()

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col justify-center overflow-hidden border-b border-border">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,102,0.1),transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none" />
        
        <div className="container px-4 py-24 z-10 mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto"
          >
            <Badge variant="outline" className="border-primary/50 text-primary animate-pulse shadow-[0_0_15px_rgba(0,255,102,0.3)]">
              Open Source Drug Discovery
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-foreground drop-shadow-md">
              Screening <span className="text-primary font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Nature's Code</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl font-mono leading-relaxed">
              A 7-Day Citizen Science Playbook to discover natural GLP-1 metabolic alternatives to $1000/mo drugs. AI-driven. Open-source. Democratic.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-8">
              <Link href="/screener">
                <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-mono shadow-[0_0_20px_rgba(0,255,102,0.4)] hover:shadow-[0_0_30px_rgba(0,255,102,0.6)]">
                  <TerminalTerminalIcon className="mr-2 h-5 w-5" />
                  Screen a Compound
                </Button>
              </Link>
              <Link href="/playbook">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg font-mono bg-background/50 backdrop-blur-sm">
                  <BookOpenIcon className="mr-2 h-5 w-5" />
                  Read the Playbook
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Dashboard */}
      <section className="py-24 bg-background relative border-b border-border">
        <div className="container px-4 mx-auto max-w-6xl">
          <div className="mb-16">
            <h2 className="text-3xl font-bold font-mono text-primary flex items-center gap-3">
              <Activity className="h-8 w-8" />
              Real-Time Global Stats
            </h2>
            <div className="h-1 w-full bg-border mt-4 relative">
              <div className="absolute left-0 top-0 h-full bg-primary w-1/3 animate-pulse" />
            </div>
          </div>

          {isLoading || !stats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-40 rounded-xl" />
              ))}
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              <StatCard title="Total Screened" value={stats.totalCompounds} icon={Database} />
              <StatCard title="Avg GLP-1 Score" value={`${stats.avgGlp1Score.toFixed(1)}/100`} icon={Target} />
              <StatCard title="Receptor Agonists" value={stats.receptorAgonistCount} icon={Dna} />
              <StatCard title="Est. Cost Savings" value={stats.costSavingsVsOzempic} icon={DollarSign} className="text-accent border-accent/30 shadow-[0_0_15px_rgba(0,240,255,0.1)]" />
            </motion.div>
          )}
        </div>
      </section>

      {/* Paradigm Shift Matrix */}
      <section className="py-24 bg-card relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="container px-4 mx-auto max-w-6xl relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">The Paradigm Shift</h2>
            <p className="text-muted-foreground font-mono max-w-2xl mx-auto">
              How open-source AI is disrupting traditional pharmaceutical discovery timelines.
            </p>
          </div>

          {isLoading || !stats ? (
             <Skeleton className="h-96 w-full rounded-2xl" />
          ) : (
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              <Card className="border-destructive/30 bg-destructive/5 backdrop-blur-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/10 rounded-full blur-3xl" />
                <CardHeader>
                  <CardTitle className="text-2xl font-mono text-destructive flex items-center gap-2">
                    <Clock className="h-6 w-6" />
                    Pharma Industry
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Discovery Timeline</p>
                    <p className="text-3xl font-bold">{stats.paradigmShiftMetrics.traditionalTimeline}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Patient Cost</p>
                    <p className="text-3xl font-bold">{stats.paradigmShiftMetrics.traditionalCost}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/30 bg-primary/5 backdrop-blur-sm relative overflow-hidden shadow-[0_0_30px_rgba(0,255,102,0.1)]">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
                <CardHeader>
                  <CardTitle className="text-2xl font-mono text-primary flex items-center gap-2">
                    <Zap className="h-6 w-6" />
                    Open Source AI
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <p className="text-sm text-primary/70 uppercase tracking-wider mb-2">Discovery Timeline</p>
                    <p className="text-3xl font-bold text-foreground drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">{stats.paradigmShiftMetrics.aiTimeline}</p>
                  </div>
                  <div>
                    <p className="text-sm text-primary/70 uppercase tracking-wider mb-2">Patient Cost</p>
                    <p className="text-3xl font-bold text-foreground drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">{stats.paradigmShiftMetrics.aiCost}</p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-primary/20">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm text-primary/70 uppercase tracking-wider">Accessibility Score</p>
                      <span className="font-mono text-primary">{stats.paradigmShiftMetrics.accessibilityScore}/100</span>
                    </div>
                    <div className="h-2 w-full bg-black rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary shadow-[0_0_10px_rgba(0,255,102,0.8)]" 
                        style={{ width: `${stats.paradigmShiftMetrics.accessibilityScore}%` }} 
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden border-t border-border">
        <div className="absolute inset-0 bg-primary/5" />
        <div className="container mx-auto px-4 text-center relative z-10 max-w-3xl">
          <h2 className="text-4xl font-bold mb-8">Ready to decrypt the code?</h2>
          <Link href="/compounds">
            <Button size="lg" className="h-16 px-12 text-xl font-mono shadow-[0_0_20px_rgba(0,255,102,0.4)]">
              Explore the Library <ArrowRight className="ml-2 h-6 w-6" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, className = "" }: any) {
  return (
    <Card className={`border-border bg-card/50 backdrop-blur-sm ${className}`}>
      <CardContent className="p-6 flex flex-col items-center text-center justify-center space-y-4">
        <div className="p-4 rounded-full bg-secondary text-primary">
          <Icon className="h-8 w-8" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-mono mb-2">{title}</p>
          <p className="text-4xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}


