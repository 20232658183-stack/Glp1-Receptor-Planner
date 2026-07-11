import { useParams, Link } from "wouter"
import { useGetCompound } from "@workspace/api-client-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Dna, Activity, Zap, FlaskConical, Scale, ShieldAlert } from "lucide-react"

export function CompoundDetail() {
  const params = useParams()
  const id = Number(params.id)
  
  const { data: compound, isLoading } = useGetCompound(id, { 
    query: { enabled: !!id } 
  })

  if (isLoading || !compound) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[600px]" />
          <Skeleton className="h-[600px]" />
        </div>
      </div>
    )
  }

  const smilesUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(compound.smiles)}/PNG?record_type=2d&image_size=large`

  return (
    <div className="min-h-screen pb-24">
      {/* Header Banner */}
      <div className="border-b border-border bg-card/30">
        <div className="container mx-auto px-4 py-8">
          <Link href="/compounds">
            <Button variant="ghost" className="mb-6 -ml-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Library
            </Button>
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl md:text-6xl font-bold font-mono tracking-tight text-primary drop-shadow-[0_0_10px_rgba(0,255,102,0.3)]">
                  {compound.name}
                </h1>
              </div>
              <p className="text-xl text-muted-foreground italic font-serif">
                Derived from: {compound.sourcePlant}
              </p>
            </div>
            
            <div className="flex flex-col items-end">
              <div className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-2">GLP-1 Score</div>
              <div className="text-6xl font-bold font-mono text-primary flex items-baseline">
                {compound.glp1Score}
                <span className="text-2xl text-muted-foreground ml-1">/100</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Info Column */}
          <div className="lg:col-span-2 space-y-12">
            {/* Badges */}
            <div className="flex flex-wrap gap-4">
              <Badge variant="outline" className="text-sm px-4 py-2 border-primary/40 text-primary flex items-center gap-2">
                <Activity className="w-4 h-4" />
                {compound.mechanism.replace('_', ' ')}
              </Badge>
              <Badge variant="secondary" className="text-sm px-4 py-2 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" />
                Evidence: {compound.evidenceLevel}
              </Badge>
            </div>

            {/* Structure Image */}
            <div className="rounded-2xl border border-border bg-black/40 overflow-hidden relative">
              <div className="absolute top-4 left-4 z-10 flex gap-2">
                <Badge variant="outline" className="bg-background/80 backdrop-blur font-mono">2D Structure</Badge>
                {compound.pubchemCid && (
                  <Badge variant="outline" className="bg-background/80 backdrop-blur font-mono">CID: {compound.pubchemCid}</Badge>
                )}
              </div>
              <div className="aspect-video w-full flex items-center justify-center p-8 bg-[radial-gradient(circle_at_center,rgba(0,255,102,0.05),transparent)] relative">
                {/* Fallback pattern if image fails, but usually pubchem provides it */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                <img 
                  src={smilesUrl} 
                  alt={`Molecular structure of ${compound.name}`}
                  className="max-h-full max-w-full object-contain filter invert opacity-90 drop-shadow-[0_0_15px_rgba(0,255,102,0.4)] relative z-10 mix-blend-screen"
                  onError={(e) => {
                    // Fallback to text if API fails
                    (e.target as HTMLImageElement).style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML += `<div class="font-mono text-center text-muted-foreground break-all px-8">${compound.smiles}</div>`
                  }}
                />
              </div>
            </div>

            {/* Notes/Description */}
            {compound.notes && (
              <div>
                <h3 className="text-2xl font-bold font-mono mb-4 text-foreground flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-primary" /> Analysis Notes
                </h3>
                <div className="prose prose-invert max-w-none text-muted-foreground">
                  <p className="text-lg leading-relaxed">{compound.notes}</p>
                </div>
              </div>
            )}
            
            {/* SMILES code block */}
             <div>
                <h3 className="text-lg font-bold font-mono mb-2 text-foreground">SMILES String</h3>
                <div className="bg-black/60 border border-border p-4 rounded-lg font-mono text-sm text-primary/80 break-all select-all font-bold tracking-wider shadow-[inset_0_0_20px_rgba(0,0,0,1)]">
                  {compound.smiles}
                </div>
            </div>
          </div>

          {/* Sidebar Stats */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
              <h3 className="text-xl font-bold font-mono border-b border-border pb-4 flex items-center gap-2">
                <Dna className="w-5 h-5 text-primary" /> Clinical Metrics
              </h3>
              
              <MetricRow 
                icon={Target}
                label="HbA1c Reduction" 
                value={compound.hba1cReduction ? `-${compound.hba1cReduction}%` : "Unknown"} 
                highlight={!!compound.hba1cReduction}
              />
              <MetricRow 
                icon={Scale}
                label="Weight Loss" 
                value={compound.weightLossPct ? `-${compound.weightLossPct}%` : "Unknown"} 
                highlight={!!compound.weightLossPct}
              />
              <MetricRow 
                icon={Zap}
                label="DPP-4 Inhibition" 
                value={compound.dpp4Inhibition ? "Active" : "None"} 
              />
              <MetricRow 
                icon={Activity}
                label="Bioavailability" 
                value={compound.oralBioavailability || "Unknown"} 
              />
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
              <h3 className="text-xl font-bold font-mono border-b border-border pb-4 flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-primary" /> Chemical Properties
              </h3>
              
              <MetricRow 
                label="Molecular Weight" 
                value={`${compound.molecularWeight} g/mol`} 
              />
              <MetricRow 
                label="Formula" 
                value={compound.formula} 
                className="font-serif"
              />
              
              {compound.keyBenefit && (
                <div className="pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2 font-mono">Key Benefit</p>
                  <p className="text-foreground font-medium">{compound.keyBenefit}</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

function MetricRow({ icon: Icon, label, value, highlight = false, className = "" }: any) {
  return (
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2 text-muted-foreground">
        {Icon && <Icon className="w-4 h-4 opacity-70" />}
        <span className="text-sm font-mono">{label}</span>
      </div>
      <span className={`font-bold ${highlight ? 'text-primary' : 'text-foreground'} ${className}`}>
        {value}
      </span>
    </div>
  )
}

import { Target, BookOpen } from "lucide-react"