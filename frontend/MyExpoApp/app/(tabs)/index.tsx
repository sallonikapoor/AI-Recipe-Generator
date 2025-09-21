import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
  ImageBackground,
  Image,
  SafeAreaView,
} from "react-native";

// ── CONFIG ────────────────────────────────────────────────────────────────────
const YOUR_PC_IP = "10.48.15.11"; // ← change if your IP is different

const API_BASE =
  Platform.OS === "web"
    ? "http://localhost:3001" // laptop browser
    : `http://${YOUR_PC_IP}:3001`; // physical iOS/Android phone


const PALETTE = {
  bg: "#fffdf8",
  card: "#ffffff",
  primary: "#356859", // basil green
  primaryDark: "#2a5447",
  accent: "#FD5523", // tomato orange
  text: "#1b1f23",
  subtext: "#6b7280",
  chip: "#eef6f3",
  border: "#ece7e1",
};

// Top banner image
const HERO_IMAGE =
  "https://images.unsplash.com/reserve/EnF7DhHROS8OMEp2pCkx_Dufer%20food%20overhead%20hig%20res.jpg?q=80&w=1756&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

// ── CURATED FOOD IMAGES (guaranteed food-y) ──────────────────────────────────
const CURATED_IMAGES: Record<string, string> = {
  pancake:
    "https://images.unsplash.com/photo-1565299543923-37dd37887442?q=80&w=962&auto=format&fit=crop&ixlib=rb-4.1.0",
  tomato:
    "https://images.unsplash.com/photo-1616170687881-32188ae1b6d7?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
  butter:
    "https://plus.unsplash.com/premium_photo-1667621220861-5f297728dd39?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
  omelette:
    "https://images.unsplash.com/photo-1510693206972-df098062cb71?q=80&w=1298&auto=format&fit=crop&ixlib=rb-4.1.0",
  salad:
    "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
  pasta:
    "https://plus.unsplash.com/premium_photo-1677000666741-17c3c57139a2?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
  pizza:
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=962&auto=format&fit=crop&ixlib=rb-4.1.0",
  taco:
    "https://plus.unsplash.com/premium_photo-1681406995059-972cf4e86568?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
  soup:
    "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=1400&auto=format&fit=crop",
  curry:
    "https://plus.unsplash.com/premium_photo-1700752343056-e89926bf5ff9?q=80&w=1742&auto=format&fit=crop&ixlib=rb-4.1.0",
  sandwich:
    "https://images.unsplash.com/photo-1619096252214-ef06c45683e3?q=80&w=1450&auto=format&fit=crop&ixlib=rb-4.1.0",
  stir:
    "https://images.unsplash.com/photo-1509460913899-35f7e439e87e?q=80&w=1400&auto=format&fit=crop",
  rice:
    "https://plus.unsplash.com/premium_photo-1673108852141-e8c3c22a4a22?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0",
  beans:
    "https://plus.unsplash.com/premium_photo-1726729279950-224b83ae7a75?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0",
  chicken:
    "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
  beef:
    "https://images.unsplash.com/photo-1615937657715-bc7b4b7962c1?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0",
  fish:
    "https://images.unsplash.com/photo-1716816211582-ef70b1cd2e70?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0",
  egg:
    "https://plus.unsplash.com/premium_photo-1672363353897-ae5a81a1ab57?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
  breakfast:
    "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0",
  dessert:
    "https://images.unsplash.com/photo-1610219171722-87b3f4170557?q=80&w=830&auto=format&fit=crop&ixlib=rb-4.1.0",
  cookie:
    "https://plus.unsplash.com/premium_photo-1667621220861-5f297728dd39?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0",
};

// Try to find a curated image by scanning title and ingredient names.
function findCuratedImage(title: string, ingredients: any[] = []) {
  const hay = `${title} ${ingredients.map((i) => i.item).join(" ")}`.toLowerCase();
  for (const key of Object.keys(CURATED_IMAGES)) {
    if (hay.includes(key)) return CURATED_IMAGES[key];
  }
  return null;
}

// Build a relevant Unsplash search URL (no API key needed via source endpoint)
function unsplashQuery(title: string, ingredients: any[] = [], seed = 0) {
  const extras = ingredients.slice(0, 2).map((i) => i.item).join(", ");
  const q = `${title} ${extras} food meal recipe`.trim();
  const sig = (seed % 10000) + 1; // small cache-buster so different cards vary
  return `https://source.unsplash.com/1200x800/?${encodeURIComponent(q)}&sig=${sig}`;
}

// Final candidate list in priority order: curated → unsplash → static fallback
function imageCandidates(title: string, ingredients: any[] = [], seed = 0) {
  const curated = findCuratedImage(title, ingredients);
  return [
    curated || undefined,
    unsplashQuery(title, ingredients, seed),
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1400&auto=format&fit=crop", // fallback
  ].filter(Boolean) as string[];
}

// ── CHILD: RecipeCard (handles image fallback safely) ────────────────────────
function RecipeCard({ r, index }: { r: any; index: number }) {
  const candidates = [r.image, ...imageCandidates(r.title, r.ingredients, index)].filter(
    Boolean
  ) as string[];

  const [imgIdx, setImgIdx] = useState(0);
  const currentUri = candidates[Math.min(imgIdx, candidates.length - 1)];

  return (
    <View style={styles.recipeCard}>
      <View style={{ width: "100%", height: 180, backgroundColor: "#ddd" }}>
        <Image
          key={currentUri}
          source={{ uri: currentUri }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
          onError={() => {
            setImgIdx((prev) => Math.min(prev + 1, candidates.length - 1));
          }}
        />
      </View>

      <View style={{ padding: 14 }}>
        <Text style={styles.recipeTitle}>{r.title}</Text>
        <Text style={styles.meta}>
          ⏱ {r.ready_in_minutes} min   •   👩‍🍳 {r.difficulty}   •   🍽 {r.servings}
        </Text>

        {!!r.tags?.length && (
          <View style={[styles.wrapRow, { marginBottom: 8 }]}>
            {r.tags.slice(0, 4).map((t: string, j: number) => (
              <View key={j} style={styles.chipSmall}>
                <Text style={styles.chipSmallText}>{t}</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.subhead}>Ingredients</Text>
        {r.ingredients?.map((ing: any, j: number) => (
          <Text key={j} style={styles.li}>
            • {ing.amount} {ing.item}
          </Text>
        ))}

        <Text style={styles.subhead}>Steps</Text>
        {r.steps?.map((s: string, k: number) => (
          <Text key={k} style={styles.li}>
            {k + 1}. {s}
          </Text>
        ))}

        {r.notes ? <Text style={styles.notes}>Notes: {r.notes}</Text> : null}
      </View>
    </View>
  );
}

// ── SCREEN ───────────────────────────────────────────────────────────────────
export default function Home() {
  const [ingredients, setIngredients] = useState("eggs, spinach, cheese");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<any>(null);

  const placeholderChips = useMemo(
    () => ["breakfast", "quick", "stovetop", "vegetarian"],
    []
  );

  const findRecipes = async () => {
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await fetch(`${API_BASE}/api/recipes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients,
          servings: 2,
          skill: "beginner",
          timeLimit: 20,
        }),
      });
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Request failed");
      setData(json);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Hero header with subtle overlay */}
        <ImageBackground
          source={{ uri: HERO_IMAGE }}
          resizeMode="cover"
          style={styles.hero}
          imageStyle={{ opacity: 0.9 }}
        >
          <View style={styles.heroOverlay} />
          <Text style={styles.appTitle}>What’s in My Fridge?</Text>
          <Text style={styles.appSubtitle}>
            Type ingredients. Get cozy, quick recipes. 🍳
          </Text>

          {/* Search bar area */}
          <View style={styles.searchRow}>
            <TextInput
              style={styles.input}
              value={ingredients}
              onChangeText={setIngredients}
              placeholder="eggs, spinach, cheddar…"
              placeholderTextColor="#9aa4ad"
              autoCapitalize="none"
            />
            <Pressable
              onPress={findRecipes}
              disabled={loading}
              style={({ pressed }) => [
                styles.cta,
                pressed && { transform: [{ scale: 0.98 }] },
                loading && { opacity: 0.6 },
              ]}
            >
              <Text style={styles.ctaText}>
                {loading ? "Thinking…" : "Find Recipes"}
              </Text>
            </Pressable>
          </View>

          {/* Cute chips */}
          <View style={styles.chipsRow}>
            {placeholderChips.map((c) => (
              <View key={c} style={styles.chip}>
                <Text style={styles.chipText}>#{c}</Text>
              </View>
            ))}
          </View>
        </ImageBackground>

        {/* Errors */}
        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Uh-oh</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Shopping suggestions */}
        {data?.shopping_suggestions?.length ? (
          <View style={[styles.card, { marginTop: 16 }]}>
            <Text style={styles.sectionTitle}>Shopping suggestions</Text>
            <View style={styles.wrapRow}>
              {data.shopping_suggestions.map((s: string, i: number) => (
                <View key={i} style={[styles.chip, { backgroundColor: "#fef3c7" }]}>
                  <Text style={[styles.chipText, { color: "#92400e" }]}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Recipes */}
        {data?.recipes?.map((r: any, i: number) => {
          // 🔒 Force the 2nd recipe (index 1) to your Betty Crocker image
          if (i === 1) {
            r.image =
              "https://www.bettycrocker.com/-/media/GMI/Core-Sites/BC/Images/BC/content/how-to/tipslibrary/finding-your-inner-betty/Bright---Part-1--Cooking-Confidence-Basics-800x450.jpg?sc_lang=en";
          }
          return <RecipeCard key={i} r={r} index={i} />;
        })}

        {!data && !error && (
          <View style={[styles.card, { marginTop: 16 }]}>
            <Text style={styles.sectionTitle}>Tip</Text>
            <Text style={{ color: PALETTE.subtext }}>
              Try:{" "}
              <Text style={{ fontWeight: "700", color: PALETTE.text }}>
                chicken, black beans, cheese
              </Text>{" "}
              or{" "}
              <Text style={{ fontWeight: "700", color: PALETTE.text }}>
                eggs, onion, cilantro, cheese
              </Text>
              .
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  hero: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 18,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  appTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: PALETTE.primaryDark,
    textShadowColor: "rgba(255,255,255,0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  appSubtitle: {
    marginTop: 4,
    color: PALETTE.primaryDark,
    opacity: 0.85,
    fontWeight: "500",
  },
  searchRow: { marginTop: 12, gap: 10 },
  input: {
    backgroundColor: "#ffffff",
    borderColor: PALETTE.border,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    fontSize: 16,
  },
  cta: {
    backgroundColor: PALETTE.primary,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  ctaText: {
    color: "white",
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  chipsRow: { flexDirection: "row", gap: 8, marginTop: 10, flexWrap: "wrap" },
  chip: {
    backgroundColor: PALETTE.chip,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
  },
  chipText: { color: PALETTE.primaryDark, fontWeight: "600" },
  wrapRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },

  card: {
    marginHorizontal: 16,
    backgroundColor: PALETTE.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  sectionTitle: {
    fontWeight: "800",
    color: PALETTE.text,
    marginBottom: 6,
  },
  errorCard: {
    marginTop: 16,
    marginHorizontal: 16,
    backgroundColor: "#fff1f2",
    borderColor: "#fecdd3",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  errorTitle: { fontWeight: "800", color: "#9f1239", marginBottom: 4 },
  errorText: { color: "#9f1239" },

  recipeCard: {
    marginTop: 16,
    marginHorizontal: 16,
    backgroundColor: PALETTE.card,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: PALETTE.border,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  recipeImg: { width: "100%", height: 180, backgroundColor: "#f2f2f2" },
  recipeTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: PALETTE.text,
    marginBottom: 4,
  },
  meta: { color: PALETTE.subtext, marginBottom: 8 },
  subhead: {
    fontWeight: "800",
    marginTop: 6,
    marginBottom: 4,
    color: PALETTE.text,
  },
  li: { color: PALETTE.text, lineHeight: 20 },
  notes: { marginTop: 8, color: PALETTE.subtext },
  chipSmall: {
    backgroundColor: "#eef2ff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipSmallText: { color: "#3730a3", fontWeight: "700", fontSize: 12 },
});
