import { useState } from "react"
import { Link } from "wouter"
import { motion } from "framer-motion"
import { useListCompounds } from "@workspace/api-client-react"
import { CompoundMechanism } from "@workspace/api-client-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { Search, Filter, Dna, ArrowRight } from "lucide-react"

export function CompoundLibrary() {
  const [search, setSearch] = useState("")
  const [mechanism, setMechanism] = useState<CompoundMechanism | "all">("all")
  const [minScore, setMinScore] = useState<number>(0)
  
  const { data: compounds, isLoading } = useListCompounds({
    search: search || undefined,
    mechanism: mechanism !== "all" ? mechanism : undefined,
    minScore: minScore > 0 ? minScore : undefined,
  })

  return (
    <div className="min-h-screen flex flex-col pb-24">
      {/* Header */}
      <header className="border-b border-border bg-card/30 backdrop-blur-sm pt-12 pb-8 sticky top-16 z-40">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h1 className="text-4xl font-bold text-primary flex items-center gap-3">
                <Dna className="w-10 h-10" /> Compound Library
              </h1>
              <p className="text-muted-foreground mt-2 font-mono max-w-xl">
                Open-source database of naturally occurring GLP-1 activators and DPP-4 inhibitors.
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input 
                placeholder="Search by name or source plant..." 
                className="pl-10 bg-background/50 h-12 text-lg"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="md:col-span-4 flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {(["all", "receptor_agonist", "dpp4_inhibitor", "both"] as const).map(type => (
                <Button 
                  key={type}
                  variant={mechanism === type ? "default" : "outline"}
                  onClick={() => setMechanism(type as any)}
                  className="whitespace-nowrap"
                >
                  {type.replace('_', ' ')}
                </Button>
              ))}
            </div>
            <div className="md:col-span-3 flex items-center gap-4 bg-background/50 px-4 rounded-md border border-border">
              <span className="text-sm text-muted-foreground font-mono whitespace-nowrap">Min Score: {minScore}</span>
              <input 
                type="range" 
                min="0" 
                max="90" 
                step="10" 
                value={minScore} 
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="w-full accent-primary" 
              />
            </div>
          </div>
        </div>
      </header>

      {/* Grid */}
      <main className="container mx-auto px-4 pt-12 flex-1">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : !compounds?.length ? (
          <div className="text-center py-24 text-muted-foreground">
            <Filter className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <h3 className="text-2xl font-mono">No compounds found</h3>
            <p>Adjust your filters to see more results.</p>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {compounds.map((compound, index) => (
              <motion.div
                key={compound.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/compounds/${compound.id}`}>
                  <Card className="h-full hover:border-primary/50 transition-all cursor-pointer group bg-card/50 hover:bg-card/80 overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-1 h-full bg-border group-hover:bg-primary transition-colors" />
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold font-mono text-foreground group-hover:text-primary transition-colors">
                            {compound.name}
                          </h3>
                          <p className="text-sm text-muted-foreground italic">
                            Source: {compound.sourcePlant}
                          </p>
                        </div>
                        <Badge variant={compound.evidenceLevel === 'strong' ? 'default' : compound.evidenceLevel === 'moderate' ? 'teal' : 'outline'}>
                          {compound.evidenceLevel}
                        </Badge>
                      </div>

                      <div className="mt-auto space-y-4">
                        <div>
                          <div className="flex justify-between text-xs font-mono mb-1 text-muted-foreground">
                            <span>GLP-1 Score</span>
                            <span className={compound.glp1Score > 75 ? "text-primary font-bold" : ""}>{compound.glp1Score}/100</span>
                          </div>
                          <Progress value={compound.glp1Score} className="h-1.5" />
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2">
                          <Badge variant="secondary" className="text-[10px]">
                            {compound.mechanism.replace('_', ' ')}
                          </Badge>
                          {compound.hba1cReduction && (
                            <Badge variant="outline" className="text-[10px] border-primary/30 text-primary/80">
                              -{compound.hba1cReduction}% HbA1c
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-4 group-hover:translate-x-0">
                        <ArrowRight className="text-primary w-6 h-6" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  )
}
