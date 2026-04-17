import { useState, useEffect, useRef } from "react";

// ── Data ─────────────────────────────────────────────────

const PARTY_A_DEFAULT = {
  minPrice: "50",
  talentRetention: "3",
  mustHave: "Key talent retention",
  flexible: "Lock-up period negotiable",
};
const PARTY_B_DEFAULT = {
  maxBudget: "80",
  talentRetention: "2",
  mustHave: "Non-compete clause",
  flexible: "Budget has room above $60M",
};

const MOCK_DEAL_RESULT = {
  dealFound: true,
  confidence: 94,
  proposals: [
    { price: "$62M", retention: "3 yr", extras: "Non-compete included", notes: "Conservative — max retention, lower price" },
    { price: "$65M", retention: "2.5 yr", extras: "Non-compete + advisory role", notes: "Balanced — recommended" },
    { price: "$70M", retention: "2 yr", extras: "Non-compete + earn-out", notes: "Aggressive — premium price, min retention" },
  ],
  summary: "Both parties show overlap in the $57M-$73M range with flexible retention terms.",
};

const STEP_META = [
  { label: "Seller", full: "Seller Terms" },
  { label: "Buyer", full: "Buyer Terms" },
  { label: "Seal", full: "Seal & Send" },
  { label: "Analyze", full: "TEE Analysis" },
  { label: "Result", full: "Deal Result" },
];

const NARRATIVES = [
  "Party A (Seller) submits their confidential negotiation terms.\nMinimum price, retention requirements, and flexibility areas are visible only to them.",
  "Party B (Buyer) submits their terms separately.\nThey cannot see Party A's inputs. Maximum budget, preferences, and must-have conditions stay private.",
  "Both parties' terms are now sealed with encryption.\nNeither party \u2014 nor even the server operator \u2014 can read the other side's data.",
  "Inside a Trusted Execution Environment (Intel TDX), the AI decrypts and analyzes both positions simultaneously.\nThe plaintext data never leaves the hardware enclave.",
  "The AI identified overlapping deal zones.\nThe result is cryptographically attested by the TEE, proving the computation was private, unbiased, and tamper-proof.",
];

// ── Icons (SVG only, no emoji) ───────────────────────────

function ShieldCheckIcon({ size = 24, color = "#00D4AA" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function LockIcon({ size = 20, color = "#00D4AA" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function UnlockIcon({ size = 20, color = "#8B949E" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 9.9-1" />
    </svg>
  );
}

function CheckIcon({ size = 20, color = "#00D4AA" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function ArrowIcon({ size = 16, color = "#080C14" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

// ── Step Indicator ───────────────────────────────────────

function StepIndicator({ current }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", margin: "0 auto 32px", maxWidth: 640 }}>
      {STEP_META.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", flex: i < STEP_META.length - 1 ? 1 : 0 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 56 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                background: done ? "#00D4AA" : active ? "#00D4AA20" : "#131923",
                border: `2px solid ${done ? "#00D4AA" : active ? "#00D4AA" : "#1A2332"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.4s ease",
              }}>
                {done
                  ? <CheckIcon size={14} color="#080C14" />
                  : <span style={{ fontSize: 11, fontWeight: 700, color: active ? "#00D4AA" : "#3D4450", fontFamily: "'Space Mono', monospace" }}>{i + 1}</span>
                }
              </div>
              <span style={{
                fontSize: 10, marginTop: 6, fontFamily: "'Space Mono', monospace",
                color: done ? "#00D4AA" : active ? "#E6EDF3" : "#3D4450",
                fontWeight: active ? 700 : 400, letterSpacing: 0.5,
                transition: "all 0.3s ease",
              }}>
                {s.label}
              </span>
            </div>
            {i < STEP_META.length - 1 && (
              <div style={{
                flex: 1, height: 2, marginTop: 13, marginLeft: 4, marginRight: 4,
                background: i < current ? "#00D4AA" : "#1A2332",
                borderRadius: 1, transition: "background 0.4s ease",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Narrative ────────────────────────────────────────────

function Narrative({ step }) {
  const text = NARRATIVES[step];
  if (text == null) return null;
  const lines = text.split("\n");
  return (
    <div key={step} style={{
      textAlign: "center", maxWidth: 560, margin: "0 auto 28px",
      animation: "fadeIn 0.4s ease",
    }}>
      <div style={{ fontSize: 14, color: "#C9D1D9", lineHeight: 1.7, marginBottom: 4 }}>{lines[0]}</div>
      {lines[1] && <div style={{ fontSize: 13, color: "#6E7681", lineHeight: 1.6 }}>{lines[1]}</div>}
    </div>
  );
}

// ── Field ────────────────────────────────────────────────

function Field({ label, value, last = false }) {
  return (
    <div style={{ padding: "10px 0", borderBottom: last ? "none" : "1px solid #1A2332" }}>
      <div style={{ fontSize: 10, color: "#8B949E", fontFamily: "'Space Mono', monospace", letterSpacing: 1, marginBottom: 4 }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: 14, color: "#E6EDF3", fontWeight: 500 }}>{value}</div>
    </div>
  );
}

// ── Party Card ───────────────────────────────────────────

function PartyCard({ side, state }) {
  const isA = side === "A";
  const color = isA ? "#00B4D8" : "#00D4AA";
  const data = isA ? PARTY_A_DEFAULT : PARTY_B_DEFAULT;
  const isActive = state === "active";
  const isSealed = state === "sealed";
  const isHidden = state === "hidden";

  return (
    <div style={{
      flex: 1,
      background: "#0D1117",
      borderRadius: 16,
      border: `1px solid ${isActive ? color : isSealed ? color + "40" : "#1A2332"}`,
      padding: "28px 24px",
      position: "relative",
      overflow: "hidden",
      transition: "all 0.5s ease",
      opacity: isHidden ? 0.3 : 1,
      boxShadow: isActive ? `0 0 30px ${color}12` : "none",
    }}>
      {isActive && (
        <div style={{
          position: "absolute", top: -1, left: "20%", right: "20%", height: 1,
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        }} />
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: color + "18",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {isSealed ? <LockIcon size={18} color={color} /> : <UnlockIcon size={18} color={color} />}
          </div>
          <div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color, fontWeight: 700, letterSpacing: 1 }}>
              PARTY {side}
            </div>
            <div style={{ fontSize: 11, color: "#8B949E", marginTop: 2 }}>
              {isA ? "Startup (Seller)" : "Investor (Buyer)"}
            </div>
          </div>
        </div>
        {isSealed && (
          <span style={{
            fontSize: 10, color, fontFamily: "'Space Mono', monospace", fontWeight: 700,
            background: color + "15", padding: "4px 10px", borderRadius: 6,
          }}>ENCRYPTED</span>
        )}
      </div>

      <div style={{
        filter: isSealed ? "blur(8px)" : "none",
        transition: "filter 0.6s ease",
        userSelect: isSealed ? "none" : "auto",
      }}>
        {isA ? (
          <>
            <Field label="Minimum Price" value={`$${data.minPrice}M`} />
            <Field label="Talent Retention" value={`${data.talentRetention} years required`} />
            <Field label="Must-Have" value={data.mustHave} />
            <Field label="Flexible On" value={data.flexible} last />
          </>
        ) : (
          <>
            <Field label="Maximum Budget" value={`$${data.maxBudget}M`} />
            <Field label="Talent Retention" value={`${data.talentRetention} years preferred`} />
            <Field label="Must-Have" value={data.mustHave} />
            <Field label="Flexible On" value={data.flexible} last />
          </>
        )}
      </div>

      {isSealed && (
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        }}>
          <LockIcon size={28} color={color} />
          <span style={{ fontSize: 11, color, fontFamily: "'Space Mono', monospace", letterSpacing: 2 }}>SEALED</span>
        </div>
      )}
    </div>
  );
}

// ── TEE Processing (vertical checklist) ──────────────────

function TEEProcessing({ subStep }) {
  const teeSteps = [
    { label: "Decrypting sealed terms", desc: "Both parties' data decrypted inside enclave" },
    { label: "Analyzing positions", desc: "DeepSeek V3.1 processes both parties' requirements" },
    { label: "Finding deal zone", desc: "Identifying overlapping agreement areas" },
    { label: "Generating attestation", desc: "Creating ECDSA cryptographic proof of computation" },
  ];

  return (
    <div style={{
      background: "#0D1117", borderRadius: 16,
      border: "1px solid #00D4AA40", padding: "28px 32px",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at center, #00D4AA05 0%, transparent 70%)",
      }} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24, position: "relative" }}>
        <ShieldCheckIcon size={20} color="#00D4AA" />
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "#00D4AA", letterSpacing: 2, fontWeight: 700 }}>
          TRUSTED EXECUTION ENVIRONMENT
        </span>
        <span style={{ fontSize: 10, color: "#3D4450", marginLeft: 4 }}>Intel TDX</span>
        <div style={{
          marginLeft: "auto", width: 8, height: 8, borderRadius: "50%",
          background: "#00D4AA", animation: "pulse 1s ease-in-out infinite",
        }} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative" }}>
        {teeSteps.map((s, i) => {
          const done = subStep > i;
          const active = subStep === i;
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 14, padding: "12px 16px",
              borderRadius: 10,
              background: active ? "#00D4AA08" : "transparent",
              border: `1px solid ${active ? "#00D4AA20" : "transparent"}`,
              transition: "all 0.4s ease",
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                background: done ? "#00D4AA" : active ? "#00D4AA20" : "#131923",
                border: `1.5px solid ${done ? "#00D4AA" : active ? "#00D4AA60" : "#1A2332"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.4s ease",
              }}>
                {done
                  ? <CheckIcon size={12} color="#080C14" />
                  : active
                    ? <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00D4AA", animation: "pulse 1s ease-in-out infinite" }} />
                    : null
                }
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: done || active ? "#E6EDF3" : "#3D4450", fontWeight: 600, transition: "color 0.3s" }}>
                  {s.label}
                </div>
                <div style={{ fontSize: 11, color: done || active ? "#8B949E" : "#2D333B", marginTop: 1, transition: "color 0.3s" }}>
                  {s.desc}
                </div>
              </div>
              {active && (
                <div style={{ width: 60, height: 3, borderRadius: 2, background: "#1A2332", overflow: "hidden", flexShrink: 0 }}>
                  <div style={{ width: "100%", height: "100%", background: "#00D4AA", animation: "loading 1.2s ease-in-out infinite" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Result Panel ─────────────────────────────────────────

function ResultPanel({ visible, dealResult, attestation }) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => setShowDetails(true), 400);
      return () => clearTimeout(t);
    }
    setShowDetails(false);
  }, [visible]);

  if (!visible) return null;

  const data = dealResult || MOCK_DEAL_RESULT;
  const sig = attestation?.signature;
  const truncSig = sig ? `${sig.slice(0, 10)}...${sig.slice(-4)}` : "verifying...";

  return (
    <div style={{ animation: "fadeSlideUp 0.6s ease-out" }}>
      <div style={{
        background: "linear-gradient(135deg, #0D1117 0%, #0F1A15 100%)",
        borderRadius: 16, border: "1px solid #00D4AA30",
        padding: "28px", position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -1, left: "10%", right: "10%", height: 2,
          background: "linear-gradient(90deg, transparent, #00D4AA, transparent)",
        }} />

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: "#00D4AA18",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <CheckIcon size={20} color="#00D4AA" />
          </div>
          <div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: "#00D4AA", fontWeight: 700, letterSpacing: 1 }}>
              DEAL ZONE FOUND
            </div>
            <div style={{ fontSize: 11, color: "#8B949E", marginTop: 1 }}>
              {data.confidence}% confidence — overlap detected
            </div>
          </div>
          <div style={{
            marginLeft: "auto", background: "#00D4AA15", borderRadius: 8,
            padding: "6px 14px", display: "flex", alignItems: "center", gap: 6,
          }}>
            <ShieldCheckIcon size={14} color="#00D4AA" />
            <span style={{ fontSize: 10, color: "#00D4AA", fontFamily: "'Space Mono', monospace", fontWeight: 700 }}>
              TEE VERIFIED
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          {data.proposals.map((p, i) => (
            <div key={i} style={{
              flex: 1, background: i === 1 ? "#00D4AA10" : "#0A0E17",
              borderRadius: 12, border: `1px solid ${i === 1 ? "#00D4AA40" : "#1A2332"}`,
              padding: "16px 14px",
              opacity: showDetails ? 1 : 0,
              transform: showDetails ? "translateY(0)" : "translateY(10px)",
              transition: `all 0.5s ease ${0.1 + i * 0.1}s`,
            }}>
              {i === 1 && (
                <div style={{ fontSize: 9, color: "#00D4AA", fontFamily: "'Space Mono', monospace", fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
                  RECOMMENDED
                </div>
              )}
              <div style={{ fontSize: 22, fontWeight: 800, color: "#E6EDF3", marginBottom: 4, fontFamily: "'Space Mono', monospace" }}>
                {p.price}
              </div>
              <div style={{ fontSize: 12, color: "#8B949E", marginBottom: 8 }}>Retention: {p.retention}</div>
              <div style={{ fontSize: 11, color: "#6E7681", fontStyle: "italic" }}>{p.notes}</div>
            </div>
          ))}
        </div>

        <div style={{
          background: "#0A0E17", borderRadius: 10, padding: "12px 16px",
          display: "flex", alignItems: "center", gap: 12,
          opacity: showDetails ? 1 : 0, transition: "opacity 0.5s ease 0.5s",
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
            background: attestation ? "#00D4AA" : "#FFD93D",
            animation: attestation ? "none" : "pulse 1s ease-in-out infinite",
          }} />
          <div style={{ fontSize: 11, color: "#8B949E", fontFamily: "'Space Mono', monospace" }}>
            Attestation:
            <span style={{ color: "#6E7681", marginLeft: 6 }}>
              {truncSig} • Model: deepseek-v3.1 • TEE: {attestation?.tee_type || "Intel TDX"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Intro Screen ─────────────────────────────────────────

function IntroScreen({ onStart }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      minHeight: "80vh", textAlign: "center", animation: "fadeIn 0.6s ease",
    }}>
      <div style={{ marginBottom: 32 }}>
        <ShieldCheckIcon size={48} color="#00D4AA" />
      </div>
      <h1 style={{
        fontFamily: "'Space Mono', monospace", fontSize: 36, fontWeight: 700,
        color: "#E6EDF3", letterSpacing: 6, marginBottom: 12,
      }}>
        VEIL
      </h1>
      <p style={{ fontSize: 16, color: "#8B949E", marginBottom: 32, maxWidth: 440, lineHeight: 1.7 }}>
        Confidential AI Negotiation on NEAR
      </p>

      <div style={{
        background: "#0D1117", borderRadius: 16, border: "1px solid #1A2332",
        padding: "32px 40px", maxWidth: 480, marginBottom: 40, textAlign: "left",
      }}>
        <div style={{ fontSize: 14, color: "#C9D1D9", lineHeight: 1.8, marginBottom: 16 }}>
          Two parties need to negotiate a deal.
          But revealing their bottom line gives the other side leverage.
        </div>
        <div style={{ fontSize: 14, color: "#8B949E", lineHeight: 1.8 }}>
          VEIL uses an AI mediator inside a
          <span style={{ color: "#00D4AA", fontWeight: 600 }}> Trusted Execution Environment </span>
          to find the optimal deal — without either party revealing their cards.
        </div>
      </div>

      <button onClick={onStart} style={{
        fontFamily: "'Space Mono', monospace", fontSize: 14, fontWeight: 700,
        letterSpacing: 2, color: "#080C14",
        background: "linear-gradient(135deg, #00D4AA, #00B4D8)",
        border: "none", borderRadius: 10, padding: "16px 48px",
        cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
        transition: "all 0.3s ease",
      }}>
        START DEMO
        <ArrowIcon size={16} color="#080C14" />
      </button>

      <div style={{ marginTop: 20, fontSize: 11, color: "#3D4450", fontFamily: "'Space Mono', monospace" }}>
        Press Space or Arrow Right to advance
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────

export default function VEILDemo() {
  // step: -1 = intro, 0 = partyA, 1 = partyB, 2 = sealed, 3 = processing, 4 = result
  const [step, setStep] = useState(-1);
  const [teeSubStep, setTeeSubStep] = useState(-1);

  const [dealResult, setDealResult] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [attestation, setAttestation] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  const stepRef = useRef(step);
  stepRef.current = step;

  // Card states derived from step
  const partyAState = step < 0 ? "hidden" : step === 0 ? "active" : "sealed";
  const partyBState = step < 1 ? "hidden" : step === 1 ? "active" : "sealed";

  // Status label
  const statusLabel = step < 0 ? "STANDBY" : step <= 1 ? "INPUT" : step === 2 ? "SEALED" : step === 3 ? "TEE ACTIVE" : "VERIFIED";
  const statusColor = step === 3 ? "#FFD93D" : step === 4 ? "#00D4AA" : "#3D4450";

  // ── TEE auto-animation when step === 3 ──
  useEffect(() => {
    if (step !== 3) return;

    fetch("/api/negotiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partyA: PARTY_A_DEFAULT, partyB: PARTY_B_DEFAULT }),
    })
      .then((r) => r.json())
      .then((data) => { setDealResult(data.result); setChatId(data.chatId); })
      .catch(() => { setDealResult(MOCK_DEAL_RESULT); setDemoMode(true); });

    setTeeSubStep(0);
    const t1 = setTimeout(() => setTeeSubStep(1), 1200);
    const t2 = setTimeout(() => setTeeSubStep(2), 2400);
    const t3 = setTimeout(() => setTeeSubStep(3), 3600);
    const t4 = setTimeout(() => { setTeeSubStep(4); setStep(4); }, 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [step]);

  // ── Fetch attestation on result ──
  useEffect(() => {
    if (step === 4 && chatId) {
      fetch(`/api/verify/${chatId}`)
        .then((r) => r.json())
        .then(setAttestation)
        .catch(() => {});
    }
  }, [step, chatId]);

  // ── Keyboard navigation ──
  useEffect(() => {
    const handleKey = (e) => {
      const s = stepRef.current;
      if ((e.key === "ArrowRight" || e.key === " ") && s >= -1 && s <= 2) {
        e.preventDefault();
        setStep(s + 1);
      }
      if ((e.key === "r" || e.key === "R") && s === 4) {
        e.preventDefault();
        resetDemo();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const advance = () => {
    if (step >= -1 && step <= 2) setStep(step + 1);
  };

  const resetDemo = () => {
    setStep(-1);
    setTeeSubStep(-1);
    setDealResult(null);
    setChatId(null);
    setAttestation(null);
    setDemoMode(false);
  };

  const buttonLabels = [
    "Seal Party A\u2019s Terms",
    "Seal Party B\u2019s Terms",
    "Begin Confidential Analysis",
  ];

  return (
    <div style={{
      minHeight: "100vh", background: "#080C14", color: "#E6EDF3",
      fontFamily: "'DM Sans', -apple-system, sans-serif",
      position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700&family=Space+Mono:wght@400;700&display=swap');
        @keyframes pulse { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes loading { 0%{transform:translateX(-100%)} 50%{transform:translateX(0)} 100%{transform:translateX(100%)} }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        *{box-sizing:border-box;margin:0;padding:0}
      `}</style>

      {/* Intro */}
      {step === -1 && <IntroScreen onStart={() => setStep(0)} />}

      {/* Main demo flow */}
      {step >= 0 && (
        <>
          {/* Header */}
          <div style={{
            padding: "20px 32px", display: "flex", alignItems: "center",
            justifyContent: "space-between", position: "relative", zIndex: 10,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <ShieldCheckIcon size={22} color="#00D4AA" />
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 18, fontWeight: 700, color: "#E6EDF3", letterSpacing: 5 }}>
                VEIL
              </span>
            </div>
            <div style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "#131923", borderRadius: 8, padding: "6px 12px",
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%", background: statusColor,
                animation: step === 3 ? "pulse 1s ease-in-out infinite" : "none",
              }} />
              <span style={{ fontSize: 11, color: "#8B949E", fontFamily: "'Space Mono', monospace" }}>
                {statusLabel}
              </span>
            </div>
          </div>

          {/* Content */}
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px 40px", position: "relative", zIndex: 10 }}>

            {/* Step indicator */}
            <StepIndicator current={step} />

            {/* Narrative */}
            <Narrative step={step} />

            {/* Cards (steps 0-2) */}
            {step <= 2 && (
              <div style={{ display: "flex", gap: 16, marginBottom: 24, animation: step === 0 ? "fadeIn 0.5s ease" : "none" }}>
                <PartyCard side="A" state={partyAState} />
                <div style={{
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  width: 40, flexShrink: 0,
                }}>
                  <div style={{
                    width: 2, flex: 1, borderRadius: 1,
                    background: step >= 2 ? "linear-gradient(to bottom, #00B4D8, #00D4AA)" : "#1A2332",
                    transition: "background 0.6s ease",
                  }} />
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%", margin: "8px 0",
                    background: step >= 2 ? "#00D4AA18" : "#131923",
                    border: `1px solid ${step >= 2 ? "#00D4AA40" : "#1A2332"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.5s ease",
                  }}>
                    <LockIcon size={14} color={step >= 2 ? "#00D4AA" : "#3D4450"} />
                  </div>
                  <div style={{
                    width: 2, flex: 1, borderRadius: 1,
                    background: step >= 2 ? "linear-gradient(to bottom, #00D4AA, #00B4D8)" : "#1A2332",
                    transition: "background 0.6s ease",
                  }} />
                </div>
                <PartyCard side="B" state={partyBState} />
              </div>
            )}

            {/* TEE Processing (step 3) */}
            {step === 3 && (
              <div style={{ marginBottom: 24, animation: "fadeSlideUp 0.5s ease" }}>
                <TEEProcessing subStep={teeSubStep} />
              </div>
            )}

            {/* Results (step 4) */}
            {step === 4 && (
              <div style={{ marginBottom: 24 }}>
                <ResultPanel visible={true} dealResult={dealResult} attestation={attestation} />
              </div>
            )}

            {/* Action Button */}
            <div style={{ textAlign: "center", marginTop: 8 }}>
              {step >= 0 && step <= 2 && (
                <button onClick={advance} style={{
                  fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700,
                  letterSpacing: 2, color: "#080C14",
                  background: "linear-gradient(135deg, #00D4AA, #00B4D8)",
                  border: "none", borderRadius: 10, padding: "14px 36px",
                  cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 10,
                  transition: "all 0.3s ease",
                }}>
                  {buttonLabels[step]}
                  <ArrowIcon size={14} color="#080C14" />
                </button>
              )}
              {step === 4 && (
                <button onClick={resetDemo} style={{
                  fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700,
                  letterSpacing: 2, color: "#8B949E", background: "transparent",
                  border: "1px solid #1A2332", borderRadius: 10, padding: "12px 32px",
                  cursor: "pointer", transition: "all 0.3s ease",
                }}>
                  RESET DEMO
                </button>
              )}
            </div>

            {/* Keyboard hint */}
            {step <= 2 && (
              <div style={{ textAlign: "center", marginTop: 16, fontSize: 10, color: "#2D333B", fontFamily: "'Space Mono', monospace" }}>
                Press Space or Arrow Right to advance
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
