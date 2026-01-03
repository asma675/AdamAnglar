"use client";

import React, { useState } from "react";
import { BookOpen, Loader2, Sparkles } from "lucide-react";
import { fishSpecies, seasons, waterTypes } from "@/lib/fish-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BaitGuidePage() {
  const [species, setSpecies] = useState("");
  const [location, setLocation] = useState("");
  const [waterType, setWaterType] = useState("");
  const [season, setSeason] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");

  async function getBait() {
    setLoading(true);
    setAnswer("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "bait",
          species,
          location,
          waterType,
          season
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Request failed");
      setAnswer(data.answer);
    } catch (e) {
      setAnswer("Sorry — I couldn't reach the AI service. Add OPENAI_API_KEY to your environment and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 dark:bg-emerald-950/40 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <BookOpen className="h-4 w-4" />
          AI Bait Advisor
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Bait & Lure Guide</h1>
        <p className="text-slate-600 dark:text-slate-400">Find the perfect bait for your target fish</p>
      </div>

      <Card className="border-slate-200/60 dark:border-slate-800/60">
        <CardContent className="p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="space-y-2">
              <Label>Target Fish</Label>
              <Select value={species} onValueChange={setSpecies}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a fish species" />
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
              <Label>Location (optional)</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Toronto, Lake Ontario, Georgian Bay..." />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Water Type (optional)</Label>
                <Select value={waterType} onValueChange={setWaterType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select water type" />
                  </SelectTrigger>
                  <SelectContent>
                    {waterTypes.map((w) => (
                      <SelectItem key={w} value={w}>
                        {w}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Season (optional)</Label>
                <Select value={season} onValueChange={setSeason}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select season" />
                  </SelectTrigger>
                  <SelectContent>
                    {seasons.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={getBait}
              disabled={!species || loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
              Get Bait Recommendations
            </Button>

            {answer && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50 dark:bg-slate-900/40">
                <div className="prose prose-slate dark:prose-invert max-w-none whitespace-pre-wrap">{answer}</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
