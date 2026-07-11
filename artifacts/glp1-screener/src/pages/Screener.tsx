import { useState } from "react"
import { useScreenCompound } from "@workspace/api-client-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Terminal, Fingerprint, Activity, AlertTriangle, CheckCircle, ChevronRight, Copy } from "lucide-react"

const BERBERINE_SMILES = "COC1=C(C2=C(C=C1)C3=C(C=C2)C[N+]4=C(C3)C5=CC6=C(C=C5CC4)OCO6)OC"

const formSchema = z.object({
  smiles: z.string().min(1, "SMILES string is required"),
  name: z.string().optional()
})

export function Screener() {
  const screenMutation = useScreenCompound()
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { smiles: "", name: "" }
  })

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    screenMutation.mutate({ data: values })
  }

  const result = screenMutation.data

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,rgba(0,255,102,0.05),transparent_50%)]">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="mb-12">
          <h1 className="text-4xl font-bold font-mono text-primary flex items-center gap-3">
            <Terminal className="w-8 h-8" /> Neural Screener
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl font-mono">
            Input a compound's SMILES string to predict its GLP-1 receptor binding affinity using our open-source neural network model.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-card border border-primary/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,255,102,0.05)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 to-accent/50" />
              
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="smiles" className="text-primary flex justify-between">
                    SMILES String
                    <button 
                      type="button" 
                      onClick={() => form.setValue("smiles", BERBERINE_SMILES)}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" /> Load Berberine
                    </button>
                  </Label>
                  <textarea
                    id="smiles"
                    className="w-full h-32 bg-black/60 border border-border rounded-md p-4 font-mono text-sm text-primary/80 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none shadow-[inset_0_0_20px_rgba(0,0,0,1)]"
                    placeholder="e.g. CC1=C(C=C(C=C1)NC(=O)C2=CC=C(C=C2)CN3CCN(CC3)C)NC4=NC=CC(=N4)C5=CN=CC=C5"
                    {...form.register("smiles")}
                  />
                  {form.formState.errors.smiles && (
                    <p className="text-sm text-destructive font-mono flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4" /> {form.formState.errors.smiles.message}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="name">Compound Name (Optional)</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Custom Isolate X-1" 
                    className="bg-black/60 border-border font-mono text-primary/80"
                    {...form.register("name")}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg font-mono tracking-widest shadow-[0_0_15px_rgba(0,255,102,0.3)] hover:shadow-[0_0_25px_rgba(0,255,102,0.5)] transition-all relative overflow-hidden group"
                  disabled={screenMutation.isPending}
                >
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)] -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                  {screenMutation.isPending ? "Analyzing Sequence..." : "Run Screening"}
                </Button>
              </form>
            </div>
            
            <div className="bg-card/50 border border-border rounded-xl p-5 text-sm font-mono text-muted-foreground">
              <h4 className="text-foreground font-bold mb-2 flex items-center gap-2"><Fingerprint className="w-4 h-4" /> What is SMILES?</h4>
              <p className="mb-2">Simplified Molecular-Input Line-Entry System (SMILES) is a specification in form of a line notation for describing the structure of chemical species.</p>
              <p>You can find SMILES strings for known plants and compounds on PubChem or DrugBank.</p>
            </div>
          </div>

          {/* Results Area */}
          <div className="lg:col-span-7">
            {screenMutation.isPending ? (
              <div className="h-full min-h-[400px] border border-border rounded-2xl bg-card/30 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/matrix.png')] opacity-5" />
                <Activity className="w-16 h-16 text-primary animate-pulse mb-6 drop-shadow-[0_0_15px_rgba(0,255,102,0.8)]" />
                <h3 className="text-xl font-mono text-primary animate-pulse tracking-widest">DECODING STRUCTURE</h3>
                <div className="mt-8 space-y-2 w-64">
                  <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                    <div className="h-full bg-primary animate-[indeterminate_1.5s_infinite_linear]" style={{ width: '50%' }} />
                  </div>
                  <p className="text-xs text-center text-muted-foreground font-mono">Calculating Lipinski Properties...</p>
                </div>
              </div>
            ) : !result ? (
              <div className="h-full min-h-[400px] border border-dashed border-border rounded-2xl flex flex-col items-center justify-center text-muted-foreground">
                <Terminal className="w-12 h-12 mb-4 opacity-20" />
                <p className="font-mono">Awaiting input sequence...</p>
              </div>
            ) : (
              <div className="border border-primary/20 rounded-2xl bg-card/80 backdrop-blur-sm p-8 shadow-[0_0_40px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in duration-500">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <Badge variant={
                      result.verdict === 'promising' ? 'default' : 
                      result.verdict === 'moderate' ? 'teal' : 'destructive'
                    } className="mb-4">
                      Verdict: {result.verdict}
                    </Badge>
                    <h2 className="text-3xl font-bold font-mono text-foreground">
                      {result.name || "Unknown Isolate"}
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono text-muted-foreground uppercase mb-1">GLP-1 Affinity Score</div>
                    <div className="text-5xl font-bold font-mono text-primary drop-shadow-[0_0_10px_rgba(0,255,102,0.3)]">
                      {result.glp1Score}
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <Progress value={result.glp1Score} className="h-3 bg-secondary" indicatorClassName={result.glp1Score > 75 ? "bg-primary" : result.glp1Score > 40 ? "bg-accent" : "bg-destructive"} />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <PropertyBox label="Weight" value={result.molecularWeight} unit="g/mol" />
                  <PropertyBox label="LogP" value={result.properties.logP.toFixed(2)} />
                  <PropertyBox label="H-Donors" value={result.properties.hBondDonors} />
                  <PropertyBox label="H-Acceptors" value={result.properties.hBondAcceptors} />
                </div>

                <div className="bg-black/40 rounded-xl p-6 border border-border">
                  <div className="flex items-center gap-3 mb-4">
                    {result.properties.lipinskiCompliant ? (
                      <CheckCircle className="w-6 h-6 text-primary" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-destructive" />
                    )}
                    <h3 className="text-lg font-bold font-mono">Lipinski's Rule of 5</h3>
                  </div>
                  <p className="text-muted-foreground font-mono text-sm leading-relaxed mb-4">
                    {result.properties.lipinskiCompliant 
                      ? "This compound complies with Lipinski's Rule of 5, indicating it has a high probability of being orally active in humans."
                      : "This compound violates one or more of Lipinski's rules, suggesting poor oral bioavailability."}
                  </p>
                  
                  {result.notes && (
                    <div className="p-4 border-l-2 border-primary bg-primary/5 text-primary/90 text-sm font-mono">
                      {result.notes}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function PropertyBox({ label, value, unit }: any) {
  return (
    <div className="bg-background/50 border border-border p-3 rounded-lg text-center">
      <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">{label}</div>
      <div className="text-xl font-bold text-foreground">
        {value} {unit && <span className="text-sm text-muted-foreground font-normal ml-1">{unit}</span>}
      </div>
    </div>
  )
}
