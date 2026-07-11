import { useState } from "react"
import { useScreenCompound } from "@workspace/api-client-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  FlaskConical, AlertTriangle, CheckCircle, Copy,
  Info, ExternalLink, BarChart2, Atom
} from "lucide-react"

const EXAMPLES = [
  { name: "Berberine", smiles: "COc1ccc2c(c1OC)[n+]1ccc3cc4c(cc3c1CC2)OCO4" },
  { name: "Quercetin", smiles: "O=c1c(O)c(-c2ccc(O)c(O)c2)oc2cc(O)cc(O)c12" },
  { name: "EGCG",      smiles: "O=C(OC1Cc2c(O)cc(O)cc2OC1c1ccc(O)c(O)c1)c1cc(O)c(O)c(O)c1" },
]

const schema = z.object({
  smiles: z.string().min(1, "SMILES string is required"),
  name: z.string().optional(),
})

export function Screener() {
  const mutation = useScreenCompound()
  const [copiedSmiles, setCopiedSmiles] = useState(false)

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { smiles: "", name: "" },
  })

  const onSubmit = (v: z.infer<typeof schema>) => mutation.mutate({ data: v })
  const result = mutation.data

  const handleCopySmiles = () => {
    const s = form.getValues("smiles")
    if (s) {
      navigator.clipboard.writeText(s)
      setCopiedSmiles(true)
      setTimeout(() => setCopiedSmiles(false), 2000)
    }
  }

  return (
    <div className="min-h-screen">

      {/* Header */}
      <div className="border-b border-border bg-card/20">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <h1 className="text-2xl font-bold flex items-center gap-2 mb-1">
            <FlaskConical className="w-5 h-5 text-primary" />
            In Silico Screener
          </h1>
          <p className="text-sm text-muted-foreground font-mono">
            Rapid virtual screening of phytochemicals for GLP-1 receptor binding affinity and oral bioavailability
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid lg:grid-cols-5 gap-8">

          {/* Input panel */}
          <div className="lg:col-span-2 space-y-5">

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="smiles" className="text-sm font-semibold">SMILES Structure</Label>
                  <button
                    type="button"
                    onClick={handleCopySmiles}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedSmiles ? "Copied" : "Copy current"}
                  </button>
                </div>
                <textarea
                  id="smiles"
                  rows={4}
                  className="w-full bg-black/40 border border-border rounded-md p-3 font-mono text-xs text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
                  placeholder="Paste SMILES string here…"
                  {...form.register("smiles")}
                />
                {form.formState.errors.smiles && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {form.formState.errors.smiles.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-sm font-semibold">Compound Name <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <Input
                  id="name"
                  placeholder="e.g. Isolate A-7"
                  className="h-9 text-sm bg-background"
                  {...form.register("name")}
                />
              </div>

              <Button type="submit" className="w-full gap-2" disabled={mutation.isPending}>
                <FlaskConical className="w-4 h-4" />
                {mutation.isPending ? "Running analysis…" : "Run Screening"}
              </Button>
            </form>

            {/* Quick-load examples */}
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2">Load example</p>
              <div className="flex flex-col gap-1.5">
                {EXAMPLES.map(({ name, smiles }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => { form.setValue("smiles", smiles); form.setValue("name", name) }}
                    className="flex items-center justify-between px-3 py-2 rounded-md border border-border bg-card/40 hover:border-primary/40 hover:bg-muted/30 transition-colors text-left group"
                  >
                    <span className="text-sm font-mono">{name}</span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>

            {/* SMILES explainer */}
            <div className="rounded-md border border-border bg-muted/10 p-4">
              <h4 className="text-xs font-semibold flex items-center gap-1.5 mb-2">
                <Info className="w-3.5 h-3.5 text-primary" /> About SMILES
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                SMILES (Simplified Molecular Input Line Entry System) encodes molecular topology
                as a text string. Source SMILES from PubChem, ChemSpider, or COCONUT. The screener
                parses ring systems, functional groups, and atom counts to compute Lipinski
                properties and GLP-1 pharmacophore overlap.
              </p>
            </div>
          </div>

          {/* Results panel */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {mutation.isPending ? (
                <motion.div key="loading"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full min-h-80 border border-border rounded-lg bg-card/20 flex flex-col items-center justify-center gap-4"
                >
                  <FlaskConical className="w-8 h-8 text-primary animate-pulse" />
                  <div className="text-center">
                    <p className="font-mono text-sm text-primary">Analysing structure…</p>
                    <p className="text-xs text-muted-foreground mt-1">Computing Lipinski properties and binding score</p>
                  </div>
                </motion.div>

              ) : !result ? (
                <motion.div key="empty"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="h-full min-h-80 border border-dashed border-border rounded-lg flex flex-col items-center justify-center text-muted-foreground gap-2"
                >
                  <Atom className="w-8 h-8 opacity-20" />
                  <p className="font-mono text-sm">Awaiting SMILES input</p>
                </motion.div>

              ) : (
                <motion.div key="result"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="border border-border rounded-lg overflow-hidden"
                >
                  {/* Result header */}
                  <div className="px-6 py-5 border-b border-border bg-card/40 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <Badge variant={
                          result.verdict === "promising" ? "default"
                          : result.verdict === "moderate" ? "secondary" : "destructive"
                        } className="text-xs font-mono uppercase">
                          {result.verdict}
                        </Badge>
                        {result.properties.lipinskiCompliant ? (
                          <Badge variant="outline" className="text-xs font-mono border-primary/40 text-primary gap-1">
                            <CheckCircle className="w-3 h-3" /> Lipinski Compliant
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs font-mono border-destructive/40 text-destructive gap-1">
                            <AlertTriangle className="w-3 h-3" /> Lipinski Violation
                          </Badge>
                        )}
                      </div>
                      <h2 className="text-xl font-bold font-mono">{result.name || "Unnamed Compound"}</h2>
                      <p className="text-xs text-muted-foreground mt-0.5 font-mono">MW {result.molecularWeight} g/mol</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-0.5">GLP-1 Score</div>
                      <div className="text-4xl font-bold font-mono text-primary leading-none">{result.glp1Score}</div>
                      <div className="text-xs text-muted-foreground font-mono">/ 100</div>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="px-6 py-3 border-b border-border bg-background/30">
                    <Progress value={result.glp1Score} className="h-2" />
                    <div className="flex justify-between text-xs font-mono text-muted-foreground mt-1">
                      <span>0</span>
                      <span className="text-yellow-500">50 — Moderate threshold</span>
                      <span>100</span>
                    </div>
                  </div>

                  {/* Lipinski properties */}
                  <div className="px-6 py-5 border-b border-border">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-1.5">
                      <BarChart2 className="w-3.5 h-3.5" /> Physicochemical Properties
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: "MW", value: `${result.molecularWeight}`, unit: "g/mol", rule: result.molecularWeight <= 500 },
                        { label: "LogP", value: result.properties.logP.toFixed(2), unit: "", rule: result.properties.logP <= 5 },
                        { label: "HBD", value: String(result.properties.hBondDonors), unit: "donors", rule: result.properties.hBondDonors <= 5 },
                        { label: "HBA", value: String(result.properties.hBondAcceptors), unit: "acceptors", rule: result.properties.hBondAcceptors <= 10 },
                      ].map(({ label, value, unit, rule }) => (
                        <div key={label} className="border border-border rounded-md p-3 text-center bg-muted/10">
                          <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
                          <div className="text-lg font-bold font-mono">{value}</div>
                          <div className="text-[10px] text-muted-foreground">{unit}</div>
                          <div className={`text-[10px] font-mono mt-1 ${rule ? "text-primary" : "text-destructive"}`}>
                            {rule ? "within range" : "out of range"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interpretation */}
                  <div className="px-6 py-5">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">Computational Interpretation</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{result.notes}</p>
                    <Separator className="my-4" />
                    <p className="text-xs text-muted-foreground/60 italic">
                      This is a computational prediction only. Scores reflect in silico pharmacophore
                      modelling and should be confirmed by wet-lab binding assays before any clinical application.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
