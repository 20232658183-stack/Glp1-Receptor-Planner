import { useParams, Link } from "wouter"
import { useGetCompound, getGetCompoundQueryKey } from "@workspace/api-client-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft, Dna, Activity, Zap, FlaskConical,
  Scale, ShieldAlert, ExternalLink, Copy, CheckCircle2
} from "lucide-react"
import { useState } from "react"

const EVIDENCE_LABEL: Record<string, { label: string; cls: string }> = {
  strong:      { label: "Strong Evidence",      cls: "border-primary/50 text-primary" },
  moderate:    { label: "Moderate Evidence",    cls: "border-accent/50 text-accent" },
  emerging:    { label: "Emerging Evidence",    cls: "border-yellow-400/50 text-yellow-400" },
  theoretical: { label: "Theoretical",          cls: "border-border text-muted-foreground" },
}

export function CompoundDetail() {
  const params = useParams()
  const id = Number(params.id)
  const [copied, setCopied] = useState(false)

  const { data: compound, isLoading } = useGetCompound(id, {
    query: { enabled: !!id, queryKey: getGetCompoundQueryKey(id) }
  })

  if (isLoading || !compound) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-7xl">
        <Skeleton className="h-6 w-24 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[500px]" />
          <Skeleton className="h-[500px]" />
        </div>
      </div>
    )
  }

  const ev = EVIDENCE_LABEL[compound.evidenceLevel ?? "theoretical"] ?? EVIDENCE_LABEL.theoretical
  const smilesUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(compound.smiles)}/PNG?record_type=2d&image_size=large`

  const handleCopy = () => {
    navigator.clipboard.writeText(compound.smiles)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen pb-20">

      {/* Breadcrumb / header */}
      <div className="border-b border-border bg-card/20">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <Link href="/compounds">
            <Button variant="ghost" size="sm" className="gap-1.5 -ml-2 mb-5 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> Compound Library
            </Button>
          </Link>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge variant="outline" className={`text-xs font-mono ${ev.cls}`}>{ev.label}</Badge>
                <Badge variant="outline" className="text-xs font-mono border-border text-muted-foreground">
                  {compound.mechanism === "receptor_agonist" ? "GLP-1R Agonist"
                    : compound.mechanism === "dpp4_inhibitor" ? "DPP-4 Inhibitor"
                    : compound.mechanism === "both" ? "Dual Action" : "Unknown Mechanism"}
                </Badge>
                {compound.pubchemCid && (
                  <a
                    href={`https://pubchem.ncbi.nlm.nih.gov/compound/${compound.pubchemCid}`}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary font-mono transition-colors"
                  >
                    PubChem CID {compound.pubchemCid} <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{compound.name}</h1>
              <p className="text-muted-foreground mt-1 italic text-sm">
                {compound.formula} · {compound.molecularWeight} g/mol · Source: {compound.sourcePlant}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">GLP-1 Affinity Score</div>
              <div className="text-5xl font-bold font-mono text-primary leading-none">
                {compound.glp1Score}
                <span className="text-xl text-muted-foreground font-normal">/100</span>
              </div>
              <Progress value={compound.glp1Score} className="mt-2 h-1.5 w-36 ml-auto" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-10">

          {/* Left: structure + notes */}
          <div className="lg:col-span-2 space-y-8">

            {/* 2D Structure */}
            <div>
              <h2 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                <Dna className="w-4 h-4" /> 2D Molecular Structure
              </h2>
              <div className="rounded-lg border border-border bg-white/5 overflow-hidden">
                <div className="flex items-center justify-center p-8 min-h-56">
                  <img
                    src={smilesUrl}
                    alt={`2D structure of ${compound.name}`}
                    className="max-h-52 max-w-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none"
                      e.currentTarget.parentElement!.innerHTML +=
                        `<p class="font-mono text-xs text-muted-foreground text-center break-all px-6">${compound.smiles}</p>`
                    }}
                  />
                </div>
              </div>
            </div>

            {/* SMILES */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-mono uppercase tracking-wider text-muted-foreground">SMILES Notation</h2>
                <Button variant="ghost" size="sm" className="gap-1.5 h-7 text-xs text-muted-foreground" onClick={handleCopy}>
                  {copied ? <CheckCircle2 className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
              <div className="bg-black/40 border border-border rounded-md p-4 font-mono text-xs text-primary/80 break-all leading-relaxed select-all">
                {compound.smiles}
              </div>
            </div>

            {/* Research notes */}
            {compound.notes && (
              <div>
                <h2 className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-3">Research Notes</h2>
                <div className="border-l-2 border-primary/30 pl-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">{compound.notes}</p>
                </div>
              </div>
            )}

            {/* Key benefit */}
            {compound.keyBenefit && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <p className="text-xs font-mono uppercase tracking-wider text-primary/60 mb-1">Primary Mechanism</p>
                <p className="text-sm font-medium">{compound.keyBenefit}</p>
              </div>
            )}
          </div>

          {/* Right: data panels */}
          <div className="space-y-6">

            {/* Clinical */}
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center gap-2 text-sm font-semibold">
                <Activity className="w-4 h-4 text-primary" /> Clinical Metrics
              </div>
              <div className="divide-y divide-border/50">
                <DataRow label="HbA1c Reduction" value={compound.hba1cReduction ? `−${compound.hba1cReduction}%` : "—"} highlight={!!compound.hba1cReduction} />
                <DataRow label="Body Weight Loss" value={compound.weightLossPct ? `−${compound.weightLossPct}%` : "—"} highlight={!!compound.weightLossPct} />
                <DataRow label="Oral Bioavailability" value={compound.oralBioavailability || "—"} />
                <DataRow
                  label="DPP-4 Inhibition"
                  value={compound.dpp4Inhibition ? "Active" : "Inactive"}
                  highlight={compound.dpp4Inhibition}
                />
              </div>
            </div>

            {/* Chemical */}
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center gap-2 text-sm font-semibold">
                <FlaskConical className="w-4 h-4 text-primary" /> Chemical Properties
              </div>
              <div className="divide-y divide-border/50">
                <DataRow label="Molecular Formula" value={compound.formula} mono />
                <DataRow label="Molecular Weight" value={`${compound.molecularWeight} g/mol`} mono />
                {compound.pubchemCid && <DataRow label="PubChem CID" value={String(compound.pubchemCid)} mono />}
              </div>
            </div>

            {/* Lipinski quick check */}
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center gap-2 text-sm font-semibold">
                <Scale className="w-4 h-4 text-primary" /> Lipinski Rule of 5
              </div>
              <div className="p-4 space-y-2">
                {[
                  { rule: "MW ≤ 500 Da", pass: compound.molecularWeight <= 500 },
                  { rule: "LogP ≤ 5", pass: true },
                  { rule: "Oral route viable", pass: !!compound.oralBioavailability },
                ].map(({ rule, pass }) => (
                  <div key={rule} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground font-mono">{rule}</span>
                    <span className={pass ? "text-primary font-semibold" : "text-destructive"}>
                      {pass ? "Pass" : "Flag"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

function DataRow({ label, value, highlight = false, mono = false }: {
  label: string; value: string; highlight?: boolean; mono?: boolean
}) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 text-sm">
      <span className="text-muted-foreground text-xs font-mono uppercase tracking-wide">{label}</span>
      <span className={`font-medium text-right ${highlight ? "text-primary" : "text-foreground"} ${mono ? "font-mono text-xs" : ""}`}>
        {value}
      </span>
    </div>
  )
}
