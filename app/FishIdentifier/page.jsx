"use client";

import React, { useMemo, useState } from "react";
import { Camera, Loader2, Sparkles, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { Textarea } from "@/components/ui/textarea";

export default function FishIdentifierPage() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [location, setLocation] = useState("");
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");

  const canSave = useMemo(() => !!result?.species, [result]);

  async function onPickFile(f) {
    setFile(f);
    setResult(null);
    setNotes("");
    if (f) setPreviewUrl(URL.createObjectURL(f));
  }

  async function identify() {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch("/api/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, location })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Identify failed");
      setResult(data);
      toast({ title: "Fish identified", description: `${data.species} (confidence: ${data.confidence ?? "—"})` });
    } catch (e) {
      toast({ title: "Identification failed", description: String(e.message || e), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function saveCatch() {
    try {
      const base64 = file ? await fileToBase64(file) : null;
      const payload = {
        species: result?.species || "",
        scientificName: result?.scientificName || "",
        location: location || "",
        weightLbs: weight ? Number(weight) : null,
        date: new Date().toISOString(),
        notes: notes || "",
        imageBase64: base64
      };
      const res = await fetch("/api/catches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Save failed");
      toast({ title: "Saved to My Catches", description: "You can view it in your fishing log." });
    } catch (e) {
      toast({ title: "Could not save", description: String(e.message || e), variant: "destructive" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 dark:bg-emerald-950/40 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <Sparkles className="h-4 w-4" />
          AI-Powered Identification
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Fish Identifier</h1>
        <p className="text-slate-600 dark:text-slate-400">Upload a photo of your catch and let AI identify it instantly</p>
      </div>

      <Card className="border-slate-200/60 dark:border-slate-800/60">
        <CardContent className="p-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="border-2 border-dashed border-emerald-200 dark:border-emerald-800 rounded-2xl p-10 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
                  <Camera className="h-7 w-7 text-white" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">Upload Fish Photo</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Click to select (JPG, PNG, WEBP)</p>
                <input
                  className="mt-4 w-full"
                  type="file"
                  accept="image/*"
                  onChange={(e) => onPickFile(e.target.files?.[0] || null)}
                />
              </div>

              {previewUrl && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <img src={previewUrl} alt="Preview" className="w-full h-64 object-cover" />
                </div>
              )}

              <div className="space-y-2">
                <Label>Your location (optional)</Label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Mississauga, Lake Simcoe" />
              </div>

              <Button
                onClick={identify}
                disabled={!file || loading}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                Identify Fish
              </Button>
            </div>

            <div className="space-y-4">
              <Card className="border-slate-200/60 dark:border-slate-800/60">
                <CardContent className="p-6">
                  <h2 className="font-semibold text-slate-900 dark:text-white">Result</h2>
                  {!result ? (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                      Upload a fish photo and click Identify to see species, confidence, and tips.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Species</p>
                        <p className="text-xl font-bold text-slate-900 dark:text-white">{result.species}</p>
                        {result.scientificName && (
                          <p className="text-sm italic text-slate-600 dark:text-slate-400">{result.scientificName}</p>
                        )}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <Info label="Confidence" value={result.confidence ?? "—"} />
                        <Info label="Typical Habitat" value={result.habitat ?? "—"} />
                        <Info label="Best Bait" value={result.bestBait ?? "—"} />
                        <Info label="Season" value={result.bestSeason ?? "—"} />
                      </div>
                      {result.summary && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                          {result.summary}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200/60 dark:border-slate-800/60">
                <CardContent className="p-6 space-y-3">
                  <h2 className="font-semibold text-slate-900 dark:text-white">Save to My Catches</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Weight (lbs)</Label>
                      <Input value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g., 4.2" />
                    </div>
                    <div className="space-y-2">
                      <Label>Notes</Label>
                      <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., caught on spinner" />
                    </div>
                  </div>
                  <Button onClick={saveCatch} disabled={!canSave} variant="outline" className="w-full">
                    <Save className="h-4 w-4 mr-2" />
                    Save Catch
                  </Button>
                  {!canSave && <p className="text-xs text-slate-500">Identify a fish first to enable saving.</p>}
                </CardContent>
              </Card>

              {result?.careTips && (
                <Card className="border-slate-200/60 dark:border-slate-800/60">
                  <CardContent className="p-6">
                    <h2 className="font-semibold text-slate-900 dark:text-white">Handling & Care Tips</h2>
                    <Textarea readOnly value={result.careTips} className="mt-3" />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-900 dark:text-white">{value}</p>
    </div>
  );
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
