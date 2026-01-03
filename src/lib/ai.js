import OpenAI from "openai";

function getClient() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

export async function generateFishingText({ mode, message, species, location, waterType, season, query }) {
  const client = getClient();
  if (!client) {
    return {
      answer:
        "AI is not configured yet. Set OPENAI_API_KEY in your environment. (For Vercel: Project → Settings → Environment Variables.)"
    };
  }

  const system = `You are AdamAngler, an expert fishing assistant. Be practical, concise, and safety-aware.
If asked about regulations, give general guidance and suggest checking local rules for the specific zone/date.
When you list spots, give types of water/structures, not secret/private locations.
Format: short bullets + a short concluding tip.`;

  let user = "";
  switch (mode) {
    case "ontario":
      user = `Ontario fishing question: ${message}`;
      break;
    case "spots":
      user = `Find fishing spots for target species: ${species}.
Location context (optional): ${location || "None provided"}.
Return: 1) best water types/structures, 2) 3-6 suggested regions/landmarks (public), 3) timing/weather notes, 4) gear/bait quick picks.`;
      break;
    case "bait":
      user = `Recommend bait and lures for: ${species}.
Location context: ${location || "None"}.
Water type: ${waterType || "Unknown"}.
Season: ${season || "Unknown"}.
Return: best 3-5 options (with sizes/colors generally), rigs, retrieve style, and 2 common mistakes to avoid.`;
      break;
    case "encyclopedia":
      user = `Fish encyclopedia entry for: ${query}. 
Return: overview, ID tips, habitat/range, diet, size, best season, best baits, and handling/ethical notes.`;
      break;
    default:
      user = message || "Hello";
  }

  const resp = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    temperature: 0.5,
    max_tokens: 600
  });

  return { answer: resp.choices?.[0]?.message?.content?.trim() || "" };
}

export async function identifyFishFromImage({ imageBase64, location }) {
  const client = getClient();
  if (!client) {
    return {
      species: "AI not configured",
      confidence: "—",
      summary:
        "Set OPENAI_API_KEY to enable image-based fish identification.",
      habitat: "—",
      bestBait: "—",
      bestSeason: "—",
      scientificName: "",
      careTips:
        "Handle fish with wet hands, support the body, and follow local regulations."
    };
  }

  const system = `You are a fisheries biologist. Identify the fish in the image as best as possible.
If uncertain, give top 2 candidates and mark confidence low. Avoid hallucinating precise locations.
Return JSON with keys: species, scientificName, confidence, habitat, bestBait, bestSeason, summary, careTips.`;

  const user = [
    { type: "text", text: `Identify this fish. Location context: ${location || "None"}.` },
    { type: "image_url", image_url: { url: imageBase64 } }
  ];

  const resp = await client.chat.completions.create({
    model: process.env.OPENAI_VISION_MODEL || process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    temperature: 0.2,
    max_tokens: 600,
    response_format: { type: "json_object" }
  });

  const txt = resp.choices?.[0]?.message?.content || "{}";
  let data;
  try {
    data = JSON.parse(txt);
  } catch {
    data = { species: "Unknown", confidence: "low", summary: txt };
  }

  // Normalize
  return {
    species: data.species || "Unknown",
    scientificName: data.scientificName || "",
    confidence: data.confidence || "",
    habitat: data.habitat || "",
    bestBait: data.bestBait || "",
    bestSeason: data.bestSeason || "",
    summary: data.summary || "",
    careTips: data.careTips || ""
  };
}
