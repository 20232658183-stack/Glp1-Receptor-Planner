import { Link } from "wouter"
import { useListPlaybookDays } from "@workspace/api-client-react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BookOpen, Calendar, ArrowRight, CheckCircle } from "lucide-react"

export function PlaybookList() {
  const { data: days, isLoading } = useListPlaybookDays()

  return (
    <div className="min-h-screen pb-24 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]">
      <header className="border-b border-border bg-card/60 backdrop-blur-md pt-20 pb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <BookOpen className="w-16 h-16 text-primary mx-auto mb-6 drop-shadow-[0_0_15px_rgba(0,255,102,0.6)]" />
          <h1 className="text-5xl font-bold font-mono text-foreground mb-4 tracking-tighter">The 7-Day Playbook</h1>
          <p className="text-xl text-muted-foreground font-mono leading-relaxed">
            A step-by-step guide to discovering, analyzing, and synthesizing natural GLP-1 alternatives using open-source intelligence.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 pt-16 max-w-5xl">
        <div className="relative">
          {/* Vertical Timeline Line */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-border -translate-x-1/2 hidden md:block" />

          {isLoading ? (
            <div className="space-y-8">
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <Skeleton key={i} className="h-48 w-full max-w-2xl mx-auto rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-12">
              {days?.map((day, index) => (
                <motion.div
                  key={day.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`flex flex-col md:flex-row items-center gap-8 ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Timeline Node */}
                  <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 w-12 h-12 bg-background border-2 border-primary rounded-full items-center justify-center z-10 shadow-[0_0_15px_rgba(0,255,102,0.3)]">
                    <span className="font-bold font-mono text-primary">{day.dayNumber}</span>
                  </div>

                  {/* Spacer for alternating layout */}
                  <div className="hidden md:block w-1/2" />

                  {/* Card */}
                  <div className="w-full md:w-1/2 relative group">
                    {/* Connection line for mobile */}
                    <div className="md:hidden absolute top-8 -left-4 w-4 border-t border-border" />
                    
                    <Link href={`/playbook/${day.dayNumber}`}>
                      <Card className="hover:border-primary/50 transition-all duration-300 cursor-pointer bg-card/80 hover:bg-card/100 overflow-hidden relative group-hover:-translate-y-1 group-hover:shadow-[0_10px_30px_rgba(0,255,102,0.1)]">
                        <div className="absolute top-0 left-0 w-full h-1 bg-muted group-hover:bg-primary transition-colors" />
                        <CardContent className="p-8">
                          <div className="flex items-center gap-3 mb-4">
                            <Badge variant="outline" className="font-mono text-primary border-primary/30">Day {day.dayNumber}</Badge>
                            <h3 className="text-2xl font-bold font-mono">{day.title}</h3>
                          </div>
                          
                          <p className="text-muted-foreground mb-6 font-serif italic text-lg">
                            {day.subtitle}
                          </p>
                          
                          <div className="space-y-2 mb-6">
                            {day.steps.slice(0, 2).map((step, i) => (
                              <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground/80">
                                <CheckCircle className="w-4 h-4 mt-0.5 text-primary/50 shrink-0" />
                                <span>{step}</span>
                              </div>
                            ))}
                            {day.steps.length > 2 && (
                              <div className="text-sm text-primary/50 pl-6 italic">...and {day.steps.length - 2} more steps</div>
                            )}
                          </div>
                          
                          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                            <span className="text-xs font-mono uppercase tracking-widest text-primary/70">Begin Module</span>
                            <ArrowRight className="w-5 h-5 text-primary group-hover:translate-x-2 transition-transform" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

import { Badge } from "@/components/ui/badge"