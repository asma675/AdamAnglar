"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Plus, Loader2, Trash2 } from "lucide-react";
import { fishSpecies } from "@/lib/fish-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";

export default function MyCatchesPage() {
  const [loading, setLoading] = useState(true);
  const [catches, setCatches] = useState([]);

  const stats = useMemo(() => {
    const total = catches.length;
    const species = new Set(catches.map((c) => c.species)).size;
    const locations = new Set(catches.map((c) => c.location).filter(Boolean)).size;
    const thisMonth = catches.filter((c) => {
      const d = new Date(c.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return { total, species, locations, thisMonth };
  }, [catches]);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch("/api/catches", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load");
      setCatches(data.items || []);
    } catch (e) {
      toast({ title: "Could not load catches", description: String(e.message || e), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function remove(id) {
    try {
      const res = await fetch(`/api/catches?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Delete failed");
      setCatches((prev) => prev.filter((c) => c.id !== id));
      toast({ title: "Deleted" });
    } catch (e) {
      toast({ title: "Delete failed", description: String(e.message || e), variant: "destructive" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Catches</h1>
          <p className="text-slate-600 dark:text-slate-400">Your personal fishing log</p>
        </div>

        <AddCatchDialog onAdded={(item) => setCatches((prev) => [item, ...prev])} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard value={stats.total} label="Total Catches" />
        <StatCard value={stats.species} label="Species Caught" />
        <StatCard value={stats.locations} label="Locations" />
        <StatCard value={stats.thisMonth} label="This Month" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading...
        </div>
      ) : catches.length === 0 ? (
        <Card className="border-slate-200/60 dark:border-slate-800/60">
          <CardContent className="p-10 text-center text-slate-600 dark:text-slate-400">
            No catches yet. Add your first catch!
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {catches.map((c) => (
            <Card key={c.id} className="overflow-hidden border-slate-200/60 dark:border-slate-800/60">
              <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-800">
                {c.imageBase64 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.imageBase64} alt={c.species} className="h-44 w-full object-cover" />
                ) : (
                  <div className="h-44 w-full flex items-center justify-center text-slate-400 text-sm">No photo</div>
                )}
              </div>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{c.species}</h3>
                    {c.scientificName && (
                      <p className="text-xs italic text-slate-500">{c.scientificName}</p>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => remove(c.id)} className="text-slate-500 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 text-sm text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
                  <span>{formatDate(c.date)}</span>
                  {c.location && <span>• {c.location}</span>}
                  {typeof c.weightLbs === "number" && <span>• {c.weightLbs} lbs</span>}
                </div>
                {c.notes && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{c.notes}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <Card className="border-slate-200/60 dark:border-slate-800/60">
      <CardContent className="p-5 text-center">
        <div className="text-2xl font-bold text-emerald-600">{value}</div>
        <div className="text-sm text-slate-600 dark:text-slate-400">{label}</div>
      </CardContent>
    </Card>
  );
}

function AddCatchDialog({ onAdded }) {
  const [open, setOpen] = useState(false);
  const [species, setSpecies] = useState("");
  const [scientificName, setScientificName] = useState("");
  const [location, setLocation] = useState("");
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    setSaving(true);
    try {
      const imageBase64 = imageFile ? await fileToBase64(imageFile) : null;
      const payload = {
        species,
        scientificName,
        location,
        weightLbs: weight ? Number(weight) : null,
        notes,
        date: new Date().toISOString(),
        imageBase64
      };
      const res = await fetch("/api/catches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Save failed");
      onAdded?.(data.item);
      setOpen(false);
      setSpecies("");
      setScientificName("");
      setLocation("");
      setWeight("");
      setNotes("");
      setImageFile(null);
      toast({ title: "Catch added" });
    } catch (e) {
      toast({ title: "Could not add catch", description: String(e.message || e), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-teal-600 hover:bg-teal-700">
          <Plus className="h-4 w-4 mr-2" />
          Add New Catch
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add a Catch</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Species</Label>
              <Select value={species} onValueChange={setSpecies}>
                <SelectTrigger>
                  <SelectValue placeholder="Select species" />
                </SelectTrigger>
                <SelectContent>
                  {fishSpecies.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Weight (lbs)</Label>
              <Input value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g., 10" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Mississauga" />
            </div>
            <div className="space-y-2">
              <Label>Scientific Name (optional)</Label>
              <Input value={scientificName} onChange={(e) => setScientificName(e.target.value)} placeholder="e.g., Oncorhynchus mykiss" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., spoon lure near rocks" />
          </div>

          <div className="space-y-2">
            <Label>Photo (optional)</Label>
            <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </div>

          <Button onClick={submit} disabled={!species || saving} className="bg-teal-600 hover:bg-teal-700">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Catch
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

async function fileToBase64(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return String(dataUrl);
}
