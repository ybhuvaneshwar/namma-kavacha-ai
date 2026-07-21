import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCases, type CaseRecord, type CaseStatus, type Gender } from "@/lib/data-store";
import { downloadTemplate, exportCasesToExcel, importCasesFromFile } from "@/lib/excel";
import { toast } from "sonner";
import { Download, FileSpreadsheet, Plus, Upload, RotateCcw } from "lucide-react";

const STATUSES: CaseStatus[] = ["Under Investigation", "Chargesheet Filed", "Closed"];
const GENDERS: Gender[] = ["M", "F"];
const DISTRICTS = ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi"];

export function DataToolbar() {
  const { cases, replaceAll, addCase, reset } = useCases();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const handleFile = async (f: File) => {
    try {
      const rows = await importCasesFromFile(f);
      if (!rows.length) {
        toast.error("No rows found. Use the template as a starting point.");
        return;
      }
      replaceAll(rows);
      toast.success(`Imported ${rows.length} cases from ${f.name}`);
    } catch (e) {
      console.error(e);
      toast.error("Could not read that file. Check the format.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
      <Button variant="outline" size="sm" onClick={() => downloadTemplate()}>
        <FileSpreadsheet className="mr-1.5 h-4 w-4" /> Template
      </Button>
      <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
        <Upload className="mr-1.5 h-4 w-4" /> Import Excel
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          exportCasesToExcel(cases);
          toast.success(`Exported ${cases.length} cases`);
        }}
      >
        <Download className="mr-1.5 h-4 w-4" /> Export
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={async () => {
          await reset();
          toast("Reset to seeded dataset");
        }}
      >
        <RotateCcw className="mr-1.5 h-4 w-4" /> Reset
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm" className="bg-primary text-primary-foreground">
            <Plus className="mr-1.5 h-4 w-4" /> New Case
          </Button>
        </DialogTrigger>
        <NewCaseDialog
          onCreate={(c) => {
            addCase(c);
            toast.success(`FIR ${c.crimeNo} added`);
            setOpen(false);
          }}
        />
      </Dialog>
    </div>
  );
}

function NewCaseDialog({ onCreate }: { onCreate: (c: Omit<CaseRecord, "id">) => void }) {
  const [form, setForm] = useState<Omit<CaseRecord, "id">>({
    crimeNo: "",
    caseNo: "",
    registeredDate: new Date().toISOString().slice(0, 10),
    district: "Bengaluru",
    policeStation: "Police Station 1",
    officer: "",
    crimeCategory: "Cyber Fraud",
    crimeSubType: "Cyber Fraud",
    status: "Under Investigation",
    briefFacts: "",
    latitude: 12.9716,
    longitude: 77.5946,
    victimName: "",
    victimAge: 0,
    victimGender: "M",
    accusedName: "",
    accusedAge: 0,
    accusedGender: "M",
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Register new FIR</DialogTitle>
      </DialogHeader>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Crime No">
          <Input value={form.crimeNo} onChange={(e) => set("crimeNo", e.target.value)} />
        </Field>
        <Field label="Case No">
          <Input value={form.caseNo} onChange={(e) => set("caseNo", e.target.value)} />
        </Field>
        <Field label="Registered Date">
          <Input type="date" value={form.registeredDate} onChange={(e) => set("registeredDate", e.target.value)} />
        </Field>
        <Field label="Officer">
          <Input value={form.officer} onChange={(e) => set("officer", e.target.value)} />
        </Field>
        <Field label="District">
          <Select value={form.district} onValueChange={(v) => set("district", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {DISTRICTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Police Station">
          <Input value={form.policeStation} onChange={(e) => set("policeStation", e.target.value)} />
        </Field>
        <Field label="Crime Category">
          <Input value={form.crimeCategory} onChange={(e) => set("crimeCategory", e.target.value)} />
        </Field>
        <Field label="Sub-type">
          <Input value={form.crimeSubType} onChange={(e) => set("crimeSubType", e.target.value)} />
        </Field>
        <Field label="Status">
          <Select value={form.status} onValueChange={(v) => set("status", v as CaseStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <div />
        <Field label="Latitude">
          <Input type="number" step="0.0001" value={form.latitude} onChange={(e) => set("latitude", parseFloat(e.target.value) || 0)} />
        </Field>
        <Field label="Longitude">
          <Input type="number" step="0.0001" value={form.longitude} onChange={(e) => set("longitude", parseFloat(e.target.value) || 0)} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Brief Facts">
            <Textarea rows={2} value={form.briefFacts} onChange={(e) => set("briefFacts", e.target.value)} />
          </Field>
        </div>
        <Field label="Victim Name">
          <Input value={form.victimName} onChange={(e) => set("victimName", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Age">
            <Input type="number" value={form.victimAge} onChange={(e) => set("victimAge", parseInt(e.target.value) || 0)} />
          </Field>
          <Field label="Gender">
            <Select value={form.victimGender} onValueChange={(v) => set("victimGender", v as Gender)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {GENDERS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <Field label="Accused Name">
          <Input value={form.accusedName} onChange={(e) => set("accusedName", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Age">
            <Input type="number" value={form.accusedAge} onChange={(e) => set("accusedAge", parseInt(e.target.value) || 0)} />
          </Field>
          <Field label="Gender">
            <Select value={form.accusedGender} onValueChange={(v) => set("accusedGender", v as Gender)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {GENDERS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </div>
      <DialogFooter>
        <Button
          onClick={() => {
            if (!form.crimeNo || !form.caseNo) {
              toast.error("Crime No and Case No are required");
              return;
            }
            onCreate(form);
          }}
        >
          Register FIR
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
