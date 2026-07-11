import { useParams, Link } from "wouter"
import { useGetPlaybookDay } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, ArrowRight, BookOpen, Wrench, Target, CheckSquare, Lightbulb } from "lucide-react"

export function PlaybookDayDetail() {
  const params = useParams()
  const dayNumber = Number(params.day)
  
  const { data: day, isLoading } = useGetPlaybookDay(dayNumber, {
    query: { enabled: !!dayNumber }
  })

  if (isLoading || !day) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Skeleton className="h-8 w-32 mb-8" />
        <Skeleton className="h-32 w-full mb-8" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="border-b border-primary/20 bg-primary/5 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-1/3 h-full bg-[radial-gradient(ellipse_at_top_right,rgba(0,255,102,0.15),transparent_70%)]" />
        <div className="container mx-auto px-4 py-12 max-w-4xl relative z-10">
          <Link href="/playbook">
            <Button variant="ghost" className="mb-8 -ml-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Playbook
            </Button>
          </Link>

          <div className="flex items-center gap-4 mb-4">
            <Badge className="bg-primary text-primary-foreground font-mono px-3 py-1 text-lg">
              Day {day.dayNumber}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold font-mono tracking-tighter text-foreground">
              {day.title}
            </h1>
          </div>
          
          <p className="text-2xl text-primary/80 font-serif italic mb-6">
            {day.subtitle}
          </p>
          
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
            {day.description}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          
          {/* Main Content */}
          <div className="md:col-span-2 space-y-12">
            
            {/* Key Concept */}
            <section>
              <h2 className="text-2xl font-bold font-mono mb-6 flex items-center gap-3 text-foreground">
                <Lightbulb className="w-6 h-6 text-accent" /> Key Concept
              </h2>
              <div className="bg-accent/10 border border-accent/20 p-6 rounded-xl text-accent-foreground leading-relaxed text-lg font-serif">
                {day.keyConcept}
              </div>
            </section>

            {/* Action Steps */}
            <section>
              <h2 className="text-2xl font-bold font-mono mb-6 flex items-center gap-3 text-foreground">
                <Target className="w-6 h-6 text-primary" /> Action Plan
              </h2>
              <div className="space-y-4">
                {day.steps.map((step, index) => (
                  <div key={index} className="flex gap-4 p-4 rounded-xl border border-border bg-card/50 hover:bg-card hover:border-primary/30 transition-colors">
                    <div className="mt-1">
                      <CheckSquare className="w-5 h-5 text-primary/60" />
                    </div>
                    <p className="text-foreground/90 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </section>
            
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Tools Required */}
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-lg font-bold font-mono mb-4 flex items-center gap-2 border-b border-border pb-3">
                <Wrench className="w-5 h-5 text-muted-foreground" /> Required Tools
              </h3>
              <ul className="space-y-3">
                {day.tools.map((tool, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                    {tool}
                  </li>
                ))}
              </ul>
            </div>

            {/* Highlighted Compound */}
            {day.highlightedCompound && (
              <div className="bg-primary/5 border border-primary/30 rounded-xl p-6 shadow-[0_0_20px_rgba(0,255,102,0.05)]">
                <h3 className="text-xs font-mono uppercase tracking-widest text-primary mb-2">Subject of the Day</h3>
                <p className="text-xl font-bold text-foreground mb-4">{day.highlightedCompound}</p>
                <Link href={`/compounds?search=${day.highlightedCompound}`}>
                  <Button variant="outline" className="w-full border-primary/50 hover:bg-primary/20">
                    Search Library
                  </Button>
                </Link>
              </div>
            )}
          </div>

        </div>

        {/* Navigation */}
        <div className="mt-20 pt-8 border-t border-border flex justify-between">
          {dayNumber > 1 ? (
            <Link href={`/playbook/${dayNumber - 1}`}>
              <Button variant="ghost" className="font-mono text-muted-foreground">
                <ArrowLeft className="mr-2 w-4 h-4" /> Day {dayNumber - 1}
              </Button>
            </Link>
          ) : <div />}
          
          {dayNumber < 7 && (
            <Link href={`/playbook/${dayNumber + 1}`}>
              <Button variant="default" className="font-mono shadow-[0_0_15px_rgba(0,255,102,0.3)]">
                Day {dayNumber + 1} <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
