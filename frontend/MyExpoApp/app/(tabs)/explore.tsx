import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ImageBackground,
  SafeAreaView,
  Platform,
  Pressable,
  Linking,
} from "react-native";

// Keep visuals consistent with your Home screen
const PALETTE = {
  bg: "#fffdf8",
  card: "#ffffff",
  primary: "#356859",
  primaryDark: "#2a5447",
  text: "#1b1f23",
  subtext: "#6b7280",
  border: "#ece7e1",
  chip: "#eef6f3",
};

const HERO_IMAGE =
  "https://images.unsplash.com/reserve/EnF7DhHROS8OMEp2pCkx_Dufer%20food%20overhead%20hig%20res.jpg?q=80&w=1756&auto=format&fit=crop&ixlib=rb-4.1.0";

// If you want to deep link to your API docs or localhost quickly
const API_URL_WEB = "http://localhost:3001/health";

export default function Help() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Hero header */}
        <ImageBackground
          source={{ uri: HERO_IMAGE }}
          resizeMode="cover"
          style={styles.hero}
          imageStyle={{ opacity: 0.9 }}
        >
          <View style={styles.heroOverlay} />
          <Text style={styles.appTitle}>Help</Text>
          <Text style={styles.appSubtitle}>
            Quick tips to run the app and fix common issues. 🧑‍🍳
          </Text>
        </ImageBackground>

        {/* About */}
        <View style={[styles.card, { marginTop: 16 }]}>
          <Text style={styles.sectionTitle}>About this app</Text>
          <Text style={styles.body}>
            <Text style={styles.bold}>What’s in My Fridge?</Text> suggests quick,
            practical recipes using ingredients you have on hand. The app talks
            to a small backend at <Text style={styles.bold}>/api/recipes</Text>{" "}
            running on your computer.
          </Text>
        </View>

        {/* How to use */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>How to use</Text>
          <Bullet>Type ingredients like “eggs, spinach, cheese”.</Bullet>
          <Bullet>Tap <Text style={styles.bold}>Find Recipes</Text>.</Bullet>
          <Bullet>
            Optionally add diet, time, servings, appliance, allergies, cuisine
            (you can extend the UI later).
          </Bullet>
          <View style={styles.tip}>
            <Text style={styles.tipText}>
              Tip: Try “chicken, black beans, cheese” or “eggs, onion, cilantro,
              cheese” to see varied recipes.
            </Text>
          </View>
        </View>

        {/* Running the API */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Run the recipe API</Text>
          <Bullet>Open a PowerShell window.</Bullet>
          <Bullet>
            Go to your API folder:{" "}
            <Text style={styles.code}>cd C:\Users\kapoo\fridge-api</Text>
          </Bullet>
          <Bullet>
            Start it: <Text style={styles.code}>npm run dev</Text>
          </Bullet>
          <View style={styles.row}>
            <Pressable
              onPress={() => {
                if (Platform.OS === "web") Linking.openURL(API_URL_WEB);
              }}
              style={styles.cta}
            >
              <Text style={styles.ctaText}>Check API health</Text>
            </Pressable>
          </View>
          <Text style={styles.smallNote}>
            (On mobile, health link only opens on web. It’s optional.)
          </Text>
        </View>

        {/* Using your phone */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Use on your phone</Text>
          <Bullet>
            Connect phone and laptop to the <Text style={styles.bold}>same Wi-Fi</Text>.
          </Bullet>
          <Bullet>
            Start Expo in your app folder:{" "}
            <Text style={styles.code}>npx expo start</Text>
          </Bullet>
          <Bullet>
            Scan the QR code with Expo Go (Android) or Camera (iOS).
          </Bullet>
          <Bullet>
            In <Text style={styles.code}>app/(tabs)/index.tsx</Text>, set{" "}
            <Text style={styles.code}>YOUR_PC_IP</Text> to your computer’s IP (e.g.{" "}
            <Text style={styles.code}>10.48.15.11</Text>).
          </Bullet>
        </View>

        {/* Troubleshooting */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Troubleshooting</Text>
          <Bullet>
            <Text style={styles.bold}>No recipes?</Text> Make sure your API window
            is running (<Text style={styles.code}>npm run dev</Text>) and that{" "}
            <Text style={styles.code}>YOUR_PC_IP</Text> is set correctly on the phone.
          </Bullet>
          <Bullet>
            <Text style={styles.bold}>Images look random?</Text> We curate some
            images and fall back to food searches. You can hard-set an image by
            assigning <Text style={styles.code}>r.image</Text> for a specific card (like you did for #2).
          </Bullet>
          <Bullet>
            <Text style={styles.bold}>CORS or network errors?</Text> Keep Expo and
            the API running, and ensure the phone is on the same network.
          </Bullet>
        </View>

        {/* Where the files live */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Project files</Text>
          <Bullet>
            Frontend:{" "}
            <Text style={styles.code}>C:\Users\kapoo\MyExpoApp</Text> (your Expo
            project)
          </Bullet>
          <Bullet>
            Backend:{" "}
            <Text style={styles.code}>C:\Users\kapoo\fridge-api</Text> (Express
            server)
          </Bullet>
          <Bullet>
            Main screen code:{" "}
            <Text style={styles.code}>app/(tabs)/index.tsx</Text>
          </Bullet>
          <Bullet>
            This page: <Text style={styles.code}>app/(tabs)/explore.tsx</Text>
          </Bullet>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Small bullet component for cleaner markup
function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
      <Text style={{ color: PALETTE.primaryDark }}>•</Text>
      <Text style={styles.body}>{children}</Text>
    </View>
  );
}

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

  card: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: PALETTE.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  sectionTitle: {
    fontWeight: "800",
    color: PALETTE.text,
    marginBottom: 8,
    fontSize: 18,
  },
  body: {
    color: PALETTE.text,
    lineHeight: 20,
  },
  bold: { fontWeight: "800", color: PALETTE.text },
  code: {
    fontFamily:
      Platform.select({
        ios: "ui-monospace",
        android: "monospace",
        default: "monospace",
      }) || "monospace",
    backgroundColor: "#f6f6f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  row: { flexDirection: "row", gap: 10, marginTop: 10, flexWrap: "wrap" },
  cta: {
    backgroundColor: PALETTE.primary,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  ctaText: { color: "white", fontWeight: "800", letterSpacing: 0.3 },
  tip: {
    marginTop: 10,
    backgroundColor: PALETTE.chip,
    borderColor: "rgba(0,0,0,0.04)",
    borderWidth: 1,
    padding: 10,
    borderRadius: 12,
  },
  tipText: { color: PALETTE.primaryDark, fontWeight: "600" },
  smallNote: { color: PALETTE.subtext, marginTop: 8, fontSize: 12 },
});
