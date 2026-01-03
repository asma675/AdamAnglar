"use client";

import React, { useState } from "react";
import { MessageCircle, Send, Loader2, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

export default function OntarioFishingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const popularQuestions = [
    "What are the best times to fish for walleye in Ontario?",
    "Where can I catch muskie near Toronto?",
    "What fishing license do I need in Ontario?",
    "Best ice fishing spots in Ontario?",
    "What are the bass fishing regulations in Ontario?"
  ];

  async function ask(q) {
    const trimmed = q.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setConversation((prev) => [...prev, { type: "question", text: trimmed }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "ontario",
          message: trimmed
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Request failed");
      setConversation((prev) => [...prev, { type: "answer", text: data.answer }]);
      setQuestion("");
    } catch (e) {
      setConversation((prev) => [
        ...prev,
        { type: "answer", text: "Sorry — I couldn't reach the AI service. Add OPENAI_API_KEY to your environment and try again." }
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full">
      {!isOpen ? (
        <Card
          className="border-2 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => setIsOpen(true)}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg">
                  <MessageCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2">
                    Ask Ontario Fishing AI
                    <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Get instant answers about Ontario fish species, regulations, best spots, and more
                  </p>
                </div>
              </div>
              <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                Ask Now
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-2 border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900">
          <CardContent className="p-0">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white/20">
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Ontario Fishing Assistant</h3>
                  <p className="text-xs text-emerald-100">Ask me anything about fishing in Ontario</p>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6 max-h-96 overflow-y-auto space-y-4">
              {conversation.length === 0 && (
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">Popular questions:</p>
                  <div className="space-y-2">
                    {popularQuestions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => ask(q)}
                        className="w-full text-left p-3 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors text-sm text-slate-700 dark:text-slate-300"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <AnimatePresence>
                {conversation.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={msg.type === "question" ? "flex justify-end" : "flex justify-start"}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl p-3 ${
                        msg.type === "question"
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-3">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask about Ontario fishing..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && ask(question)}
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  onClick={() => ask(question)}
                  disabled={!question.trim() || isLoading}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
