import Link from "next/link";
import { Camera, MapPin, BookOpen, ClipboardList, Fish, Sparkles } from "lucide-react";
import OntarioFishingAssistant from "@/components/OntarioFishingAssistant";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    title: "Identify Fish",
    description: "Upload a photo and get AI-powered fish identification with care tips.",
    icon: Camera,
    href: "/FishIdentifier",
    color: "from-purple-500 to-purple-600"
  },
  {
    title: "Find Fishing Spots",
    description: "Discover top locations to catch your target fish based on conditions.",
    icon: MapPin,
    href: "/FishingSpots",
    color: "from-blue-500 to-blue-600"
  },
  {
    title: "Bait & Lure Guide",
    description: "Get personalized bait recommendations for any fish and season.",
    icon: BookOpen,
    href: "/BaitGuide",
    color: "from-emerald-500 to-emerald-600"
  },
  {
    title: "My Catches",
    description: "Track catches, locations, and stats in your personal fishing log.",
    icon: ClipboardList,
    href: "/MyCatches",
    color: "from-orange-500 to-orange-600"
  },
  {
    title: "Fish Encyclopedia",
    description: "Learn about your favorite fish species with a searchable guide.",
    icon: Fish,
    href: "/Encyclopedia",
    color: "from-indigo-500 to-indigo-600"
  }
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border border-slate-200/60 dark:border-slate-800/60 p-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-medium text-purple-700 dark:text-purple-300">
            <Sparkles className="h-4 w-4" />
            AI-Powered Fishing Assistant
          </div>
          <h1 className="mt-6 text-4xl sm:text-5xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Your Smart Fishing
            </span>{" "}
            <span className="text-slate-900 dark:text-white">Companion</span>
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300 text-lg">
            Identify fish instantly, discover the best fishing spots, and learn expert techniques — all powered by AI to help you catch more fish.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              <Link href="/FishIdentifier">
                <Camera className="h-4 w-4 mr-2" />
                Identify a Fish
              </Link>
            </Button>
            <Button asChild variant="outline" className="border-slate-300 dark:border-slate-700">
              <Link href="/FishingSpots">
                <MapPin className="h-4 w-4 mr-2" />
                Find Fishing Spots
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Everything You Need</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} className="hover:shadow-lg transition-shadow border-slate-200/60 dark:border-slate-800/60">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center shadow-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900 dark:text-white text-lg">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.description}</p>
                  <Button asChild variant="ghost" className="mt-4 px-0 text-purple-700 dark:text-purple-300">
                    <Link href={f.href}>Open →</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Fishing in Ontario</h2>
        <OntarioFishingAssistant />
      </section>
    </div>
  );
}
