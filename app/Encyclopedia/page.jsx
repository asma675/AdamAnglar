"use client";

import React, { useState } from "react";
import { BookOpen, Loader2, Search } from "lucide-react";
import { fishSpecies } from "@/lib/fish-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const quick = ["Largemouth Bass", "Rainbow Trout", "Salmon", "Walleye", "Catfish", "Bluegill", "Northern Pike", "Redfish", "Snapper", "Tuna"];

const categories = [
  { title: "Freshwater Bass", desc: "Largemouth & Smallmouth bass and similar species" },
  { title: "Trout Species", desc: "Rainbow, brook, lake trout and steelhead" },
  { title: "Saltwater Game Fish", desc: "Tuna, snapper, redfish and more" },
  { title: "Panfish", desc: "Bluegill, perch, crappie and more" },
  { title: "Catfish", desc: "Channel, blue, flathead catfish and more" },
  { title: "Pike & Muskie", desc: "Northern pike and muskie information" }
];

export default function EncyclopediaPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");

  async function search(q) {
    const term = (q ?? query).trim();
    if (!term) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "encyclopedia", query: term })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed");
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
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 dark:bg-indigo-950/40 px-4 py-2 text-sm font-medium text-indigo-700 dark:text-indigo-300">
          <BookOpen className="h-4 w-4" />
          Fish Encyclopedia
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Fish Encyclopedia</h1>
        <p className="text-slate-600 dark:text-slate-400">Learn everything about your favorite fish species</p>
      </div>

      <Card className="border-slate-200/60 dark:border-slate-800/60">
        <CardContent className="p-6 space-y-4">
          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for any fish species..."
              onKeyDown={(e) => e.key === "Enter" && search()}
            />
            <Button onClick={() => search()} disabled={loading || !query.trim()} className="bg-indigo-600 hover:bg-indigo-700">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => {
                  setQuery(q);
                  search(q);
                }}
                className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-slate-200 dark:border-slate-700"
              >
                {q}
              </button>
            ))}
          </div>

          {answer && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50 dark:bg-slate-900/40">
              <div className="prose prose-slate dark:prose-invert max-w-none whitespace-pre-wrap">{answer}</div>
            </div>
          )}
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Browse by Category</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <Card key={c.title} className="border-slate-200/60 dark:border-slate-800/60 hover:shadow-md transition-shadow">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{c.desc}</p>
                </div>
                <span className="text-slate-400">→</span>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
