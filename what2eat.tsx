import { useState, useEffect } from "react";

// ─── App Store Compliance Notes (embedded as comments) ────────────────────────
// ✅ Ads: clearly labeled "Ad", skippable with visible close button, not deceptive
// ✅ Ads: NOT shown in widgets/extensions/notifications — main binary only
// ✅ Ads: users can report inappropriate ads (Report Ad button)
// ✅ Paywall: pricing, renewal terms, and cancel info shown BEFORE purchase
// ✅ Paywall: "Restore Purchases" button present
// ✅ IAP: premium features unlocked via in-app purchase only (no license keys/QR)
// ✅ Privacy: data usage disclosed; no targeting with health/kids data
// ✅ Subscriptions: name, duration, content described on paywall screen
// ─────────────────────────────────────────────────────────────────────────────

const MEALS = {
  cook: [
    { name: "Pasta Aglio e Olio", time: "20 min", price: "$4", cal: "480 cal", emoji: "🍝", tag: "You have ingredients", color: "#FF6B35" },
    { name: "Fried Rice", time: "15 min", price: "$3", cal: "520 cal", emoji: "🍳", tag: "Quick & easy", color: "#FF6B35" },
    { name: "Chicken Stir Fry", time: "25 min", price: "$6", cal: "410 cal", emoji: "🥘", tag: "High protein", color: "#FF6B35" },
    { name: "Avocado Toast", time: "8 min", price: "$5", cal: "320 cal", emoji: "🥑", tag: "Light & fresh", color: "#FF6B35" },
  ],
  order: [
    { name: "Chicken Bowl", time: "30 min", price: "$12", cal: "650 cal", emoji: "🥗", tag: "Nearby • 4.8★", color: "#7C3AED" },
    { name: "Spicy Ramen", time: "40 min", price: "$15", cal: "720 cal", emoji: "🍜", tag: "Trending today", color: "#7C3AED" },
    { name: "Margherita Pizza", time: "35 min", price: "$18", cal: "860 cal", emoji: "🍕", tag: "Most ordered", color: "#7C3AED" },
    { name: "Burrito Bowl", time: "25 min", price: "$11", cal: "590 cal", emoji: "🌯", tag: "Fast delivery", color: "#7C3AED" },
  ],
  go: [
    { name: "Thai Kitchen", time: "5 min away", price: "$14–20", cal: "varies", emoji: "🍱", tag: "Open now • 4.6★", color: "#059669" },
    { name: "Burger Joint", time: "8 min away", price: "$10–16", cal: "varies", emoji: "🍔", tag: "Casual vibes", color: "#059669" },
    { name: "Sushi Bar", time: "12 min away", price: "$20–35", cal: "varies", emoji: "🍣", tag: "Worth the trip", color: "#059669" },
    { name: "Taco Stand", time: "3 min away", price: "$8–12", cal: "varies", emoji: "🌮", tag: "Hidden gem", color: "#059669" },
  ],
};

const PREMIUM_MEALS = [
  { name: "Wagyu Steak Bowl", time: "35 min", price: "$28", cal: "720 cal", emoji: "🥩", tag: "Premium pick • Chef's choice", color: "#D97706", path: "order" },
  { name: "Truffle Pasta", time: "25 min", price: "$8", cal: "540 cal", emoji: "🍝", tag: "Elevated cook", color: "#D97706", path: "cook" },
  { name: "Omakase Bar", time: "10 min away", price: "$60+", cal: "varies", emoji: "🍱", tag: "Hidden gem • 4.9★", color: "#D97706", path: "go" },
];

const ADS = [
  { brand: "DoorDash", headline: "Free delivery on your first order", sub: "Use code WHAT2EAT", cta: "Get Deal", emoji: "🛵" },
  { brand: "HelloFresh", headline: "Meal kits starting at $7.99/serving", sub: "Pause or cancel anytime", cta: "Try Now", emoji: "📦" },
  { brand: "Uber Eats", headline: "$0 delivery fee, right now", sub: "On orders over $15", cta: "Order", emoji: "⚡" },
];

const MOOD_QUESTIONS = [
  { id: "hunger", q: "How hungry are you?", opts: ["Snacky 😏", "Pretty hungry 🙂", "Starving 😤"] },
  { id: "budget", q: "What's your budget?", opts: ["Under $10", "$10–$20", "Treat myself"] },
  { id: "effort", q: "How lazy are you feeling?", opts: ["Zero effort", "I can try", "Let's cook"] },
];

const TIME_GREETING = () => {
  const h = new Date().getHours();
  if (h < 12) return "What's for breakfast?";
  if (h < 17) return "Lunch time?";
  return "Dinner sorted?";
};

// ── Reusable Styled Button ────────────────────────────────────────────────────
function Btn({ children, onClick, style = {}, variant = "primary", color = "#FF6B35" }) {
  const base = {
    border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
    fontWeight: 700, transition: "all 0.15s", borderRadius: 14,
  };
  const variants = {
    primary: { background: `linear-gradient(135deg, ${color}, ${color}cc)`, color: "#fff", padding: "15px 0", fontSize: 15, width: "100%", boxShadow: `0 8px 28px ${color}44` },
    ghost: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.55)", padding: "12px 0", fontSize: 13, width: "100%" },
    link: { background: "transparent", border: "none", color: "rgba(255,255,255,0.3)", padding: "10px 0", fontSize: 12, width: "100%" },
  };
  return (
    <button onClick={onClick} style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={e => { e.currentTarget.style.opacity = "0.85"; e.currentTarget.style.transform = "scale(1.02)"; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "scale(1)"; }}
      onMouseDown={e => { e.currentTarget.style.transform = "scale(0.98)"; }}
      onMouseUp={e => { e.currentTarget.style.transform = "scale(1.02)"; }}
    >{children}</button>
  );
}

// ── Ad Banner (App Store compliant) ──────────────────────────────────────────
function AdBanner({ onReport }) {
  const [dismissed, setDismissed] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const ad = ADS[Math.floor(Math.random() * ADS.length)];

  if (dismissed) return null;

  return (
    <div style={{
      background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16, padding: "14px 16px", marginBottom: 12, position: "relative",
    }}>
      {/* ✅ Required: clearly labeled "Ad" */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{
          background: "rgba(255,255,255,0.08)", borderRadius: 6,
          padding: "2px 8px", fontSize: 9, fontWeight: 800,
          color: "rgba(255,255,255,0.4)", letterSpacing: "0.12em", textTransform: "uppercase",
        }}>Ad</div>
        {/* ✅ Required: easily visible close/skip button */}
        <button onClick={() => setDismissed(true)} style={{
          background: "rgba(255,255,255,0.08)", border: "none", color: "rgba(255,255,255,0.5)",
          borderRadius: "50%", width: 24, height: 24, cursor: "pointer",
          fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center",
        }}>✕</button>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 28 }}>{ad.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 2 }}>{ad.headline}</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{ad.brand} · {ad.sub}</div>
        </div>
        <button onClick={() => alert(`Opening ${ad.brand}...`)} style={{
          background: "rgba(255,107,53,0.15)", border: "1px solid rgba(255,107,53,0.3)",
          color: "#FF6B35", borderRadius: 10, padding: "6px 12px",
          fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
        }}>{ad.cta}</button>
      </div>
      {/* ✅ Required: report inappropriate ad */}
      <button onClick={() => { setShowReport(true); setTimeout(() => { setShowReport(false); setDismissed(true); }, 1500); }} style={{
        background: "none", border: "none", color: "rgba(255,255,255,0.2)",
        fontSize: 10, cursor: "pointer", marginTop: 8, padding: 0,
      }}>
        {showReport ? "✓ Reported — thank you" : "Report this ad"}
      </button>
    </div>
  );
}

// ── Paywall (App Store compliant) ─────────────────────────────────────────────
function Paywall({ onClose, onSubscribe }) {
  const [restored, setRestored] = useState(false);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)",
      backdropFilter: "blur(12px)", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, animation: "fadeIn 0.3s ease both",
    }}>
      <div style={{
        background: "#12121A", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 28, padding: 32, width: "100%", maxWidth: 400,
        position: "relative",
      }}>
        <button onClick={onClose} style={{
          position: "absolute", top: 16, right: 16,
          background: "rgba(255,255,255,0.08)", border: "none",
          color: "rgba(255,255,255,0.5)", borderRadius: "50%",
          width: 32, height: 32, cursor: "pointer", fontSize: 14,
        }}>✕</button>

        {/* Crown + heading */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👑</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", fontFamily: "'DM Serif Display', serif", marginBottom: 8 }}>
            What2eat Pro
          </div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", lineHeight: 1.5 }}>
            Unlock smarter decisions, ad-free experience & exclusive picks
          </div>
        </div>

        {/* ✅ Required: what's included clearly described */}
        <div style={{ marginBottom: 24 }}>
          {[
            ["🚫", "No ads, ever"],
            ["⭐", "Premium restaurant picks"],
            ["🧠", "AI-powered meal memory"],
            ["🛒", "Pantry & ingredient tracking"],
            ["🔀", "Unlimited shuffle — no daily limit"],
          ].map(([icon, text]) => (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 16 }}>{icon}</span>
              <span style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", fontWeight: 500 }}>{text}</span>
            </div>
          ))}
        </div>

        {/* ✅ Required: subscription name, price, duration, renewal terms shown BEFORE purchase */}
        <div style={{
          background: "rgba(217,119,6,0.1)", border: "1px solid rgba(217,119,6,0.25)",
          borderRadius: 16, padding: "16px 18px", marginBottom: 20,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>What2eat Pro — Monthly</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#D97706" }}>$3.99</div>
          </div>
          {/* ✅ Required: renewal terms + cancel info */}
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", lineHeight: 1.5 }}>
            Billed monthly at $3.99/mo. Auto-renews unless cancelled at least 24 hours before renewal date. Cancel anytime in App Store Settings → Subscriptions.
          </div>
        </div>

        <Btn onClick={() => { alert("Opening App Store purchase flow..."); onSubscribe(); }} color="#D97706">
          Start Free 7-Day Trial
        </Btn>

        {/* ✅ Required: Restore Purchases button */}
        <Btn variant="ghost" onClick={() => { setRestored(true); setTimeout(() => setRestored(false), 2000); }}
          style={{ marginTop: 8 }}>
          {restored ? "✓ Purchases Restored" : "Restore Purchases"}
        </Btn>

        <div style={{ textAlign: "center", marginTop: 12, fontSize: 10, color: "rgba(255,255,255,0.2)", lineHeight: 1.6 }}>
          Payment charged to your Apple ID account. Terms of Use & Privacy Policy apply.
        </div>
      </div>
    </div>
  );
}

// ── Premium Lock Pill ─────────────────────────────────────────────────────────
function ProBadge({ onClick }) {
  return (
    <button onClick={onClick} style={{
      background: "linear-gradient(135deg, #D97706, #F59E0B)",
      border: "none", borderRadius: 100, padding: "4px 10px",
      fontSize: 10, fontWeight: 800, color: "#fff",
      cursor: "pointer", letterSpacing: "0.06em",
      boxShadow: "0 4px 12px rgba(217,119,6,0.4)",
    }}>👑 PRO</button>
  );
}

// ── Result Card ───────────────────────────────────────────────────────────────
function ResultCard({ meal, path, onAction, onShuffle, visible, isPro, onPaywall }) {
  const pathLabels = { cook: "Start Cooking", order: "Order Now", go: "Get Directions" };
  const pathIcons = { cook: "🔥", order: "📦", go: "📍" };

  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0) scale(1)" : "translateY(40px) scale(0.95)",
      transition: "all 0.5s cubic-bezier(0.34,1.56,0.64,1)",
      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 28, padding: "30px 26px", backdropFilter: "blur(24px)", position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: -40, right: -40, width: 160, height: 160,
        background: meal.color, opacity: 0.1, borderRadius: "50%", filter: "blur(50px)", pointerEvents: "none",
      }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          background: meal.color + "20", border: `1px solid ${meal.color}44`,
          borderRadius: 100, padding: "4px 12px",
          fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: meal.color, textTransform: "uppercase",
        }}>
          {pathIcons[path]} {path === "cook" ? "Cook it" : path === "order" ? "Order it" : "Go out"}
        </div>
        {meal.isPremium && <ProBadge onClick={onPaywall} />}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22 }}>
        <div style={{
          width: 76, height: 76, borderRadius: 18,
          background: `linear-gradient(135deg, ${meal.color}20, ${meal.color}40)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 38, flexShrink: 0, border: `1px solid ${meal.color}30`,
        }}>{meal.emoji}</div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: 5, fontFamily: "'DM Serif Display', serif" }}>
            {meal.name}
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", fontWeight: 500 }}>{meal.tag}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
        {[{ label: "Price", val: meal.price }, { label: "Time", val: meal.time }, { label: "Cal", val: meal.cal }].map(s => (
          <div key={s.label} style={{
            flex: 1, background: "rgba(255,255,255,0.04)", borderRadius: 12,
            padding: "10px 0", textAlign: "center", border: "1px solid rgba(255,255,255,0.06)",
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>{s.val}</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {meal.isPremium && !isPro ? (
        <Btn onClick={onPaywall} color="#D97706">👑 Unlock with Pro</Btn>
      ) : (
        <Btn onClick={onAction} color={meal.color}>{pathLabels[path]}</Btn>
      )}

      <div style={{ marginTop: 8 }}>
        <Btn variant="ghost" onClick={onShuffle}>🔀 Not feeling it — shuffle</Btn>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function What2eat() {
  const [phase, setPhase] = useState("home");
  const [answers, setAnswers] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [resultVisible, setResultVisible] = useState(false);
  const [decideText, setDecideText] = useState("Thinking...");
  const [history, setHistory] = useState([]);
  const [showPaywall, setShowPaywall] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [pulsing, setPulsing] = useState(false);

  const FREE_SHUFFLE_LIMIT = 3;
  const decideTexts = ["Checking your vibe...", "Scanning nearby spots...", "Calculating hunger...", "Almost there..."];

  const pickMeal = (prefs = {}, forceIndex = null) => {
    // Occasionally surface a premium pick (1 in 4 chance, or forced)
    if (!isPro && Math.random() < 0.25 && shuffleCount > 0) {
      const pm = PREMIUM_MEALS[Math.floor(Math.random() * PREMIUM_MEALS.length)];
      return { meal: { ...pm, isPremium: true }, path: pm.path };
    }
    const paths = Object.keys(MEALS);
    let path;
    if (prefs.effort === "Let's cook") path = "cook";
    else if (prefs.effort === "I can try") path = Math.random() > 0.5 ? "cook" : "order";
    else path = paths[Math.floor(Math.random() * paths.length)];
    const list = MEALS[path];
    const recent = history.slice(-3).map(h => h.name);
    const pool = list.filter(m => !recent.includes(m.name));
    const meal = (pool.length > 0 ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
    return { meal, path };
  };

  const runDecision = (prefs = {}) => {
    setPhase("deciding");
    setResultVisible(false);
    let i = 0;
    const iv = setInterval(() => { setDecideText(decideTexts[i++ % decideTexts.length]); }, 600);
    setTimeout(() => {
      clearInterval(iv);
      const { meal, path } = pickMeal(prefs);
      setResult({ meal, path });
      setHistory(prev => [...prev, meal]);
      setPhase("result");
      setTimeout(() => setResultVisible(true), 50);
    }, 2200);
  };

  const handleShuffle = () => {
    if (!isPro && shuffleCount >= FREE_SHUFFLE_LIMIT) { setShowPaywall(true); return; }
    setShuffleCount(c => c + 1);
    setResultVisible(false);
    setTimeout(() => {
      const { meal, path } = pickMeal(answers);
      setResult({ meal, path });
      setHistory(prev => [...prev, meal]);
      setTimeout(() => setResultVisible(true), 50);
    }, 300);
  };

  const handleAnswer = (val) => {
    const newA = { ...answers, [MOOD_QUESTIONS[qIndex].id]: val };
    setAnswers(newA);
    if (qIndex < MOOD_QUESTIONS.length - 1) setQIndex(qIndex + 1);
    else runDecision(newA);
  };

  const handleReset = () => {
    setPhase("home"); setAnswers({}); setQIndex(0);
    setResult(null); setResultVisible(false);
  };

  const triggerPulse = () => { setPulsing(true); setTimeout(() => setPulsing(false), 600); runDecision({}); };

  return (
    <div style={{
      minHeight: "100vh", background: "#0A0A0F",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif", padding: "24px 16px",
      position: "relative", overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes ping { 0% { transform: scale(1); opacity: 0.7; } 100% { transform: scale(2.4); opacity: 0; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0%,100% { opacity: 0.3; } 50% { opacity: 0.8; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>

      {/* Ambient blobs */}
      {[{ x: "8%", y: "12%", c: "#FF6B35", s: 320 }, { x: "68%", y: "65%", c: "#7C3AED", s: 260 }, { x: "78%", y: "8%", c: "#059669", s: 220 }].map((b, i) => (
        <div key={i} style={{
          position: "fixed", left: b.x, top: b.y, width: b.s, height: b.s,
          background: b.c, opacity: 0.055, borderRadius: "50%", filter: "blur(90px)",
          animation: `float ${4 + i}s ease-in-out infinite`, pointerEvents: "none",
        }} />
      ))}

      {showPaywall && <Paywall onClose={() => setShowPaywall(false)} onSubscribe={() => { setIsPro(true); setShowPaywall(false); }} />}

      <div style={{ width: "100%", maxWidth: 420, position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32, animation: "fadeIn 0.5s ease both" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
              <span style={{ fontSize: 18 }}>🍴</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>What2eat</span>
            </div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{TIME_GREETING()}</div>
          </div>
          {isPro ? (
            <div style={{
              background: "linear-gradient(135deg, #D97706, #F59E0B)",
              borderRadius: 100, padding: "5px 12px",
              fontSize: 10, fontWeight: 800, color: "#fff",
            }}>👑 PRO</div>
          ) : (
            <button onClick={() => setShowPaywall(true)} style={{
              background: "rgba(217,119,6,0.12)", border: "1px solid rgba(217,119,6,0.3)",
              borderRadius: 100, padding: "5px 12px",
              fontSize: 10, fontWeight: 800, color: "#D97706", cursor: "pointer",
            }}>Upgrade ↑</button>
          )}
        </div>

        {/* HOME */}
        {phase === "home" && (
          <div style={{ animation: "fadeIn 0.5s ease both" }}>
            {/* Ad banner (free users only) */}
            {!isPro && <AdBanner />}

            {/* Big button */}
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{ position: "relative", display: "inline-block" }}>
                {pulsing && <div style={{
                  position: "absolute", inset: -16, borderRadius: "50%",
                  border: "2px solid rgba(255,107,53,0.5)",
                  animation: "ping 0.8s ease-out forwards", pointerEvents: "none",
                }} />}
                <button onClick={triggerPulse} style={{
                  width: 190, height: 190, borderRadius: "50%",
                  background: "linear-gradient(135deg, #FF6B35, #FF8C42)",
                  border: "none", cursor: "pointer",
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 8,
                  boxShadow: "0 20px 60px rgba(255,107,53,0.4)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.05)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
                >
                  <div style={{ fontSize: 40 }}>🎲</div>
                  <div style={{ color: "#fff", fontSize: 15, fontWeight: 800, textAlign: "center", lineHeight: 1.2 }}>
                    I Don't<br />Care
                  </div>
                </button>
              </div>
              <div style={{ marginTop: 14, fontSize: 11, color: "rgba(255,255,255,0.25)" }}>Tap to decide instantly</div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", fontWeight: 600 }}>OR CHOOSE A PATH</div>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
            </div>

            {/* 3 paths */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
              {[
                { path: "cook", icon: "🔥", label: "Cook", color: "#FF6B35" },
                { path: "order", icon: "📦", label: "Order", color: "#7C3AED" },
                { path: "go", icon: "📍", label: "Go Out", color: "#059669" },
              ].map(p => (
                <button key={p.path} onClick={() => {
                  const list = MEALS[p.path];
                  const meal = list[Math.floor(Math.random() * list.length)];
                  setResult({ meal, path: p.path });
                  setHistory(prev => [...prev, meal]);
                  setPhase("result");
                  setTimeout(() => setResultVisible(true), 50);
                }} style={{
                  background: p.color + "10", border: `1px solid ${p.color}30`,
                  borderRadius: 16, padding: "16px 8px", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                  transition: "all 0.15s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = p.color + "20"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = p.color + "10"; }}
                >
                  <span style={{ fontSize: 22 }}>{p.icon}</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: p.color, textTransform: "uppercase", letterSpacing: "0.07em" }}>{p.label}</span>
                </button>
              ))}
            </div>

            <button onClick={() => { setPhase("questions"); setQIndex(0); setAnswers({}); }} style={{
              width: "100%", padding: "14px", background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16,
              color: "rgba(255,255,255,0.55)", fontSize: 13, fontWeight: 600,
              cursor: "pointer", transition: "all 0.15s",
            }}
              onMouseEnter={e => { e.target.style.color = "#fff"; }}
              onMouseLeave={e => { e.target.style.color = "rgba(255,255,255,0.55)"; }}
            >✨ Help me decide</button>
          </div>
        )}

        {/* QUESTIONS */}
        {phase === "questions" && (
          <div style={{ animation: "fadeIn 0.4s ease both" }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 36 }}>
              {MOOD_QUESTIONS.map((_, i) => (
                <div key={i} style={{
                  flex: 1, height: 3, borderRadius: 100,
                  background: i <= qIndex ? "#FF6B35" : "rgba(255,255,255,0.09)",
                  transition: "background 0.3s",
                }} />
              ))}
            </div>
            <div style={{ marginBottom: 30 }}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>
                {qIndex + 1} of {MOOD_QUESTIONS.length}
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#fff", fontFamily: "'DM Serif Display', serif" }}>
                {MOOD_QUESTIONS[qIndex].q}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {MOOD_QUESTIONS[qIndex].opts.map((opt, i) => (
                <button key={opt} onClick={() => handleAnswer(opt)} style={{
                  padding: "17px 20px", borderRadius: 16,
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                  color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", textAlign: "left",
                  transition: "all 0.15s", animation: `fadeIn 0.3s ease ${i * 0.07}s both`,
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,107,53,0.1)"; e.currentTarget.style.borderColor = "rgba(255,107,53,0.3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
                >{opt}</button>
              ))}
            </div>
            <button onClick={() => runDecision({})} style={{
              marginTop: 18, width: "100%", background: "none", border: "none",
              color: "rgba(255,255,255,0.25)", fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>Skip — just decide for me 🎲</button>
          </div>
        )}

        {/* DECIDING */}
        {phase === "deciding" && (
          <div style={{ textAlign: "center", animation: "fadeIn 0.4s ease both", padding: "60px 0" }}>
            <div style={{ fontSize: 60, marginBottom: 22, animation: "float 1.5s ease-in-out infinite" }}>🍽️</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: "#fff", marginBottom: 10 }}>{decideText}</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 6 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#FF6B35", animation: `shimmer 1.2s ease-in-out ${i * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}

        {/* RESULT */}
        {phase === "result" && result && (
          <div style={{ animation: "fadeIn 0.4s ease both" }}>
            {!isPro && shuffleCount > 0 && shuffleCount < FREE_SHUFFLE_LIMIT && (
              <div style={{ textAlign: "center", fontSize: 11, color: "rgba(255,255,255,0.25)", marginBottom: 12 }}>
                {FREE_SHUFFLE_LIMIT - shuffleCount} free shuffle{FREE_SHUFFLE_LIMIT - shuffleCount !== 1 ? "s" : ""} left
              </div>
            )}
            <div style={{ marginBottom: 14, fontSize: 12, color: "rgba(255,255,255,0.35)", fontWeight: 600 }}>
              Here's your answer 👇
            </div>
            <ResultCard
              meal={result.meal} path={result.path}
              onAction={() => alert(`Opening ${result.path === "cook" ? "recipe" : result.path === "order" ? "delivery app" : "maps"} for ${result.meal.name}!`)}
              onShuffle={handleShuffle}
              visible={resultVisible}
              isPro={isPro}
              onPaywall={() => setShowPaywall(true)}
            />
            {/* Ad after result (free users) */}
            {!isPro && <div style={{ marginTop: 14 }}><AdBanner /></div>}
            <Btn variant="link" onClick={handleReset} style={{ marginTop: 8 }}>← Start over</Btn>
          </div>
        )}
      </div>
    </div>
  );
}
