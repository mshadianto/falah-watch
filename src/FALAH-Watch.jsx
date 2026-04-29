import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Shield, AlertTriangle, AlertOctagon, Activity, TrendingUp, TrendingDown,
  Search, Filter, Download, Eye, Zap, Target, Calendar, Clock, Users,
  Building2, Hash, BarChart3, PieChart, Layers, ArrowRight, ArrowUpRight,
  ArrowDownRight, CheckCircle2, XCircle, Info, FileText, Send, Bot,
  Sparkles, Loader2, X, ChevronDown, ChevronRight, Settings, RefreshCw,
  Database, GitBranch, FlaskConical, Radar, Flame, Lock, ExternalLink,
  ScanSearch, AlertCircle, FileSearch, BookOpen
} from "lucide-react";

/* ============================================================
   FALAH-Watch · Forensic Analytics for Liquidity & Anomaly
                 in Hajj Funds (BPKH)
   Standalone single-file React app
   Multi-layer anomaly detection engine for FPPA monitoring
   ============================================================ */

// ===== THEME (SAPA-aligned) =====
const T = {
  navy:      "#1e2d3e",
  navyLight: "#2a3d52",
  navyDark:  "#152232",
  navyDeep:  "#0b1622",
  gold:      "#e39c30",
  goldLight: "#f4b550",
  goldDark:  "#c8851f",
  paper:     "#f5f7fb",
  surface:   "#ffffff",
  border:    "#d9dee8",
  borderSoft:"#e8ecf3",
  ink:       "#1a2330",
  inkSoft:   "#475569",
  mute:      "#7a8699",
  light:     "#a8b3c7",
  // Severity ramp
  critical:  "#a83d2e",
  high:      "#c87a1a",
  medium:    "#d99023",
  low:       "#5b8a72",
  ok:        "#2d7a4f",
  info:      "#2c7da0",
  // Detection method colors
  benford:   "#7857ad",
  zscore:    "#3a7ab8",
  round:     "#c87a1a",
  split:     "#a83d2e",
  velocity:  "#7a3a8a",
  vendor:    "#2d7a4f",
};

// ===== SYNTHETIC FPPA DATASET (realistis BPKH-flavored) =====
// Generate 180 FPPAs across 6 months, with engineered anomalies
const generateFPPAs = () => {
  const divisions = [
    "Pengadaan", "Penempatan Dana", "Operasional TI", "Sekretariat",
    "BPKH Limited KSA", "Manajer Investasi", "Komite Syariah", "Treasury",
    "Hukum & Kepatuhan", "SPI", "Komunikasi"
  ];
  const vendors = [
    "PT Sinergi Tama", "CV Bina Karya", "PT Mitra Solusi", "PT Rajawali Konsulindo",
    "CV Cahaya Abadi", "PT Anugerah Sejati", "Kantor Konsultan ABC", "PT Garda Perkasa",
    "CV Berkah Mandiri", "PT Indo Teknologi", "Hotel Hilton Makkah", "Mövenpick Hotel",
    "Maktab AlMashaer", "PT Globalindo", "PT Asia Mukti"
  ];
  const purposes = [
    "Pengadaan ATK Q", "Sewa server cloud", "Konsultansi audit syariah",
    "Akomodasi rapat eksekutif", "Pengadaan laptop", "Pelatihan SDM",
    "Audit fee tahunan", "Sewa gedung kantor cabang", "Akomodasi Makkah",
    "Pengadaan jasa legal", "Maintenance sistem VA", "Honorarium pengawas",
    "Cetak laporan tahunan", "Sewa kendaraan operasional", "Pengadaan furniture",
    "Konsumsi rapat", "Perjalanan dinas Jakarta-Makkah", "Pelatihan compliance",
    "Subscription software", "Pengadaan jasa appraisal"
  ];

  let fppas = [];
  let id = 1;

  // Normal transactions (baseline)
  for (let m = 1; m <= 4; m++) {
    for (let i = 0; i < 35; i++) {
      const div = divisions[Math.floor(Math.random() * divisions.length)];
      const vendor = vendors[Math.floor(Math.random() * vendors.length)];
      const purpose = purposes[Math.floor(Math.random() * purposes.length)];
      // Lognormal-ish distribution for realistic Benford compliance
      const base = Math.exp(Math.random() * 5 + 13); // ~Rp 4M to Rp 4B range
      const amount = Math.round(base / 1000) * 1000;
      const day = 1 + Math.floor(Math.random() * 28);
      const dayName = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"][Math.floor(Math.random() * 7)];
      const hour = 8 + Math.floor(Math.random() * 9); // 08-16
      fppas.push({
        id: `FPPA-${String(m).padStart(2,"0")}-2026-${String(id).padStart(4,"0")}`,
        nofpp: `FPP-${String(m).padStart(2,"0")}-2026-${String(id+200).padStart(4,"0")}`,
        tglfppa: `${String(day).padStart(2,"0")}/${String(m).padStart(2,"0")}/2026`,
        tglfpp: `${String(Math.max(1,day-3)).padStart(2,"0")}/${String(m).padStart(2,"0")}/2026`,
        keperluan: purpose,
        divisi: div,
        vendor,
        jumlah: amount,
        status: Math.random() > 0.15 ? "PAID" : "PROCESS",
        submitDay: dayName,
        submitHour: hour,
        anomalies: [],
      });
      id++;
    }
  }

  // === ENGINEERED ANOMALIES ===

  // 1. ROUND NUMBER ANOMALIES (5 transactions with suspiciously round amounts)
  [100000000, 500000000, 250000000, 1000000000, 150000000].forEach((amt, k) => {
    fppas.push({
      id: `FPPA-04-2026-${String(id++).padStart(4,"0")}`,
      nofpp: `FPP-04-2026-${String(id+200).padStart(4,"0")}`,
      tglfppa: `${15+k}/04/2026`, tglfpp: `${12+k}/04/2026`,
      keperluan: ["Konsultansi strategis Q2", "Pengadaan jasa advisory", "Sewa venue rapat tahunan", "Audit eksternal khusus", "Konsultansi sistem"][k],
      divisi: ["Pengadaan", "Sekretariat", "Komunikasi", "SPI", "Operasional TI"][k],
      vendor: ["Kantor Konsultan ABC", "PT Mitra Solusi", "Hotel Hilton Makkah", "Kantor Konsultan ABC", "PT Indo Teknologi"][k],
      jumlah: amt, status: "PAID", submitDay: "Selasa", submitHour: 14,
      anomalies: ["round_number"],
    });
  });

  // 2. SPLIT TRANSACTIONS (3 sets of related FPPAs just under threshold of 200jt)
  const splitSets = [
    { vendor: "CV Berkah Mandiri", divisi: "Pengadaan", baseDate: 8 },
    { vendor: "PT Sinergi Tama", divisi: "Operasional TI", baseDate: 18 },
    { vendor: "PT Anugerah Sejati", divisi: "Sekretariat", baseDate: 22 },
  ];
  splitSets.forEach(set => {
    for (let k = 0; k < 3; k++) {
      fppas.push({
        id: `FPPA-04-2026-${String(id++).padStart(4,"0")}`,
        nofpp: `FPP-04-2026-${String(id+200).padStart(4,"0")}`,
        tglfppa: `${set.baseDate + k}/04/2026`,
        tglfpp: `${set.baseDate + k - 1}/04/2026`,
        keperluan: `Pengadaan jasa konsultansi - termin ${k+1}`,
        divisi: set.divisi, vendor: set.vendor,
        jumlah: 195000000 + Math.floor(Math.random() * 4000000),
        status: "PAID", submitDay: "Senin", submitHour: 10,
        anomalies: ["split_transaction"],
      });
    }
  });

  // 3. WEEKEND SUBMISSIONS (4 transactions submitted on Sabtu/Minggu)
  ["Sabtu", "Minggu", "Sabtu", "Minggu"].forEach((d, k) => {
    fppas.push({
      id: `FPPA-04-2026-${String(id++).padStart(4,"0")}`,
      nofpp: `FPP-04-2026-${String(id+200).padStart(4,"0")}`,
      tglfppa: `${20+k}/04/2026`, tglfpp: `${20+k}/04/2026`,
      keperluan: ["Pengadaan urgent server", "Reimburse perjalanan dinas", "Honorarium narasumber", "Pengadaan ATK darurat"][k],
      divisi: ["Operasional TI", "Sekretariat", "Komunikasi", "Pengadaan"][k],
      vendor: ["PT Indo Teknologi", "Internal", "Internal", "CV Cahaya Abadi"][k],
      jumlah: 45000000 + k * 12000000,
      status: "PAID", submitDay: d, submitHour: k < 2 ? 22 : 6,
      anomalies: ["weekend_submission", "off_hours"],
    });
  });

  // 4. EXTREME OUTLIERS (3 amounts that are statistical outliers per division)
  fppas.push({
    id: `FPPA-04-2026-${String(id++).padStart(4,"0")}`,
    nofpp: `FPP-04-2026-${String(id+200).padStart(4,"0")}`,
    tglfppa: "23/04/2026", tglfpp: "20/04/2026",
    keperluan: "Pengadaan furniture eksekutif renovasi total",
    divisi: "Sekretariat", vendor: "PT Mitra Solusi",
    jumlah: 2800000000, status: "PROCESS", submitDay: "Selasa", submitHour: 11,
    anomalies: ["statistical_outlier"],
  });
  fppas.push({
    id: `FPPA-04-2026-${String(id++).padStart(4,"0")}`,
    nofpp: `FPP-04-2026-${String(id+200).padStart(4,"0")}`,
    tglfppa: "24/04/2026", tglfpp: "22/04/2026",
    keperluan: "Subscription enterprise software 3-tahun upfront",
    divisi: "Operasional TI", vendor: "PT Globalindo",
    jumlah: 4200000000, status: "PROCESS", submitDay: "Rabu", submitHour: 14,
    anomalies: ["statistical_outlier"],
  });

  // 5. VENDOR CONCENTRATION (boost "Kantor Konsultan ABC" appearances)
  for (let k = 0; k < 6; k++) {
    fppas.push({
      id: `FPPA-04-2026-${String(id++).padStart(4,"0")}`,
      nofpp: `FPP-04-2026-${String(id+200).padStart(4,"0")}`,
      tglfppa: `${5+k*3}/04/2026`, tglfpp: `${3+k*3}/04/2026`,
      keperluan: `Konsultansi GRC paket ${k+1}`,
      divisi: ["Sekretariat", "SPI", "Pengadaan", "Komunikasi", "Hukum & Kepatuhan", "Pengadaan"][k],
      vendor: "Kantor Konsultan ABC",
      jumlah: 75000000 + k * 8000000, status: "PAID",
      submitDay: "Kamis", submitHour: 13,
      anomalies: ["vendor_concentration"],
    });
  }

  // 6. END-OF-MONTH RUSH (cluster of submissions in last 3 days)
  for (let k = 0; k < 8; k++) {
    fppas.push({
      id: `FPPA-04-2026-${String(id++).padStart(4,"0")}`,
      nofpp: `FPP-04-2026-${String(id+200).padStart(4,"0")}`,
      tglfppa: `${28 + (k % 3)}/04/2026`,
      tglfpp: `${27 + (k % 3)}/04/2026`,
      keperluan: `Realisasi anggaran Q1 - item ${k+1}`,
      divisi: divisions[k % divisions.length],
      vendor: vendors[k % vendors.length],
      jumlah: Math.round((50000000 + Math.random() * 200000000) / 1000) * 1000,
      status: "PROCESS", submitDay: "Kamis", submitHour: 16,
      anomalies: ["eom_rush"],
    });
  }

  return fppas;
};

const FPPAS = generateFPPAs();

// ===== DETECTION ENGINES =====

// Engine 1: Benford's Law analysis
const benfordExpected = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];
const computeBenford = (data) => {
  const counts = Array(9).fill(0);
  data.forEach(d => {
    const firstDigit = parseInt(String(d.jumlah).replace(/[^1-9]/g, "")[0]);
    if (firstDigit >= 1 && firstDigit <= 9) counts[firstDigit - 1]++;
  });
  const total = counts.reduce((a, b) => a + b, 0);
  const observed = counts.map(c => total > 0 ? (c / total) * 100 : 0);
  // Chi-square test
  const chiSq = observed.reduce((sum, obs, i) => {
    const exp = benfordExpected[i];
    return sum + Math.pow(obs - exp, 2) / exp;
  }, 0);
  // Mean Absolute Deviation
  const mad = observed.reduce((sum, obs, i) => sum + Math.abs(obs - benfordExpected[i]), 0) / 9;
  return { observed, expected: benfordExpected, chiSq, mad, counts, total };
};

// Engine 2: Z-score outlier detection per division
const computeZScores = (data) => {
  const byDiv = {};
  data.forEach(d => {
    if (!byDiv[d.divisi]) byDiv[d.divisi] = [];
    byDiv[d.divisi].push(d.jumlah);
  });
  const stats = {};
  Object.keys(byDiv).forEach(div => {
    const arr = byDiv[div];
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
    const stdev = Math.sqrt(variance);
    stats[div] = { mean, stdev, count: arr.length };
  });
  return data.map(d => {
    const s = stats[d.divisi];
    const z = s && s.stdev > 0 ? (d.jumlah - s.mean) / s.stdev : 0;
    return { ...d, zScore: z, divMean: s?.mean || 0, divStdev: s?.stdev || 0 };
  });
};

// Engine 3: Round number bias
const isRoundNumber = (n) => {
  const log10 = Math.floor(Math.log10(n));
  const divisor = Math.pow(10, log10);
  return n % divisor === 0 && n / divisor < 10;
};
const isVeryRound = (n) => {
  // More strict — divisible by 50M, 100M, 500M, 1B
  return [50000000, 100000000, 250000000, 500000000, 1000000000, 2000000000].includes(n);
};

// Engine 4: Split transactions detection
const detectSplits = (data, threshold = 200000000, windowDays = 7) => {
  const groups = {};
  data.forEach(d => {
    const key = `${d.vendor}|${d.divisi}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(d);
  });
  const splits = [];
  Object.entries(groups).forEach(([key, items]) => {
    if (items.length < 2) return;
    // Cluster by date proximity
    items.sort((a, b) => parseDate(a.tglfppa) - parseDate(b.tglfppa));
    let cluster = [items[0]];
    for (let i = 1; i < items.length; i++) {
      const dayDiff = (parseDate(items[i].tglfppa) - parseDate(cluster[cluster.length - 1].tglfppa)) / (1000 * 60 * 60 * 24);
      if (dayDiff <= windowDays) {
        cluster.push(items[i]);
      } else {
        if (cluster.length >= 2) {
          const total = cluster.reduce((s, x) => s + x.jumlah, 0);
          if (total > threshold * 0.9 && cluster.every(x => x.jumlah < threshold)) {
            splits.push({ vendor: cluster[0].vendor, divisi: cluster[0].divisi, items: [...cluster], total });
          }
        }
        cluster = [items[i]];
      }
    }
    if (cluster.length >= 2) {
      const total = cluster.reduce((s, x) => s + x.jumlah, 0);
      if (total > threshold * 0.9 && cluster.every(x => x.jumlah < threshold)) {
        splits.push({ vendor: cluster[0].vendor, divisi: cluster[0].divisi, items: [...cluster], total });
      }
    }
  });
  return splits;
};

const parseDate = (str) => {
  const [d, m, y] = str.split("/");
  return new Date(`${y}-${m}-${d}`).getTime();
};

// Engine 5: Vendor concentration
const computeVendorConcentration = (data) => {
  const byVendor = {};
  data.forEach(d => {
    if (!byVendor[d.vendor]) byVendor[d.vendor] = { count: 0, total: 0, divisis: new Set() };
    byVendor[d.vendor].count++;
    byVendor[d.vendor].total += d.jumlah;
    byVendor[d.vendor].divisis.add(d.divisi);
  });
  const totalSpend = data.reduce((a, b) => a + b.jumlah, 0);
  return Object.entries(byVendor).map(([v, s]) => ({
    vendor: v, count: s.count, total: s.total,
    pctOfSpend: (s.total / totalSpend) * 100,
    divisiCount: s.divisis.size,
    divisis: [...s.divisis],
  })).sort((a, b) => b.total - a.total);
};

// Engine 6: Velocity (timing patterns)
const computeVelocity = (data) => {
  const weekend = data.filter(d => d.submitDay === "Sabtu" || d.submitDay === "Minggu");
  const offHours = data.filter(d => d.submitHour < 7 || d.submitHour > 19);
  const eomRush = data.filter(d => {
    const day = parseInt(d.tglfppa.split("/")[0]);
    return day >= 28;
  });
  return { weekend, offHours, eomRush };
};

// Master risk scoring
const computeRiskScore = (fppa, ctx) => {
  let score = 0;
  const factors = [];
  // Z-score contribution
  if (fppa.zScore > 3)      { score += 35; factors.push({ k: "Z-score ekstrem", v: fppa.zScore.toFixed(2), c: T.critical }); }
  else if (fppa.zScore > 2) { score += 20; factors.push({ k: "Z-score tinggi", v: fppa.zScore.toFixed(2), c: T.high }); }
  else if (fppa.zScore > 1.5) { score += 10; factors.push({ k: "Z-score moderat", v: fppa.zScore.toFixed(2), c: T.medium }); }
  // Round number
  if (isVeryRound(fppa.jumlah))      { score += 25; factors.push({ k: "Round number ekstrem", v: "Suspicious", c: T.high }); }
  else if (isRoundNumber(fppa.jumlah)) { score += 8; factors.push({ k: "Round number", v: "Mild", c: T.medium }); }
  // Weekend / off-hours
  if (fppa.submitDay === "Sabtu" || fppa.submitDay === "Minggu") {
    score += 15; factors.push({ k: "Submit weekend", v: fppa.submitDay, c: T.high });
  }
  if (fppa.submitHour < 7 || fppa.submitHour > 19) {
    score += 10; factors.push({ k: "Submit off-hours", v: `${fppa.submitHour}:00`, c: T.medium });
  }
  // Split transaction
  if (ctx.splitIds && ctx.splitIds.has(fppa.id)) {
    score += 30; factors.push({ k: "Split transaction", v: "Detected", c: T.critical });
  }
  // Vendor concentration
  if (ctx.highConcVendors && ctx.highConcVendors.has(fppa.vendor)) {
    score += 18; factors.push({ k: "Vendor konsentrasi tinggi", v: fppa.vendor, c: T.high });
  }
  // EOM rush
  const day = parseInt(fppa.tglfppa.split("/")[0]);
  if (day >= 28) { score += 6; factors.push({ k: "End-of-month rush", v: `Tgl ${day}`, c: T.medium }); }

  return { score: Math.min(score, 100), factors };
};

const severityOf = (score) =>
  score >= 60 ? { label: "KRITIS",   color: T.critical, bg: "#fdecea" } :
  score >= 40 ? { label: "TINGGI",   color: T.high,     bg: "#fef5e7" } :
  score >= 20 ? { label: "SEDANG",   color: T.medium,   bg: "#fef9e7" } :
  score >  0  ? { label: "RENDAH",   color: T.low,      bg: "#eaf5ee" } :
                { label: "NORMAL",   color: T.ok,       bg: "#eaf5ee" };

const fmtRp = (n) => "Rp " + n.toLocaleString("id-ID");
const fmtRpShort = (n) => {
  if (n >= 1e9) return `Rp ${(n/1e9).toFixed(1)} M`;
  if (n >= 1e6) return `Rp ${(n/1e6).toFixed(0)} jt`;
  if (n >= 1e3) return `Rp ${(n/1e3).toFixed(0)} rb`;
  return `Rp ${n}`;
};

// ===== ROOT =====
export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [picked, setPicked] = useState(null);
  const [memoFor, setMemoFor] = useState(null);

  // Pre-compute all engine outputs (memoized once)
  const engine = useMemo(() => {
    const enriched = computeZScores(FPPAS);
    const benford = computeBenford(enriched);
    const splits = detectSplits(enriched);
    const splitIds = new Set();
    splits.forEach(s => s.items.forEach(i => splitIds.add(i.id)));
    const vendorConc = computeVendorConcentration(enriched);
    const highConcVendors = new Set(vendorConc.filter(v => v.pctOfSpend > 5).map(v => v.vendor));
    const velocity = computeVelocity(enriched);
    const ctx = { splitIds, highConcVendors };
    const scored = enriched.map(d => {
      const { score, factors } = computeRiskScore(d, ctx);
      return { ...d, riskScore: score, riskFactors: factors };
    });
    return { all: scored, benford, splits, vendorConc, highConcVendors, velocity, ctx };
  }, []);

  const flagged = engine.all.filter(d => d.riskScore > 0).sort((a, b) => b.riskScore - a.riskScore);

  const tabs = [
    { id: "dashboard",  label: "Dashboard",        icon: Radar },
    { id: "watchlist",  label: "Watchlist",        icon: AlertOctagon },
    { id: "benford",    label: "Benford's Law",    icon: Hash },
    { id: "outlier",    label: "Outlier Statistik", icon: TrendingUp },
    { id: "splits",     label: "Split Transactions", icon: GitBranch },
    { id: "velocity",   label: "Velocity & Timing", icon: Clock },
    { id: "vendor",     label: "Vendor Konsentrasi", icon: Building2 },
    { id: "ai",         label: "RAQIB AI",         icon: Sparkles },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: T.paper, color: T.ink,
      fontFamily: "'Inter', -apple-system, sans-serif", fontSize: 13,
    }}>
      <Fonts />
      <div style={{ display: "flex" }}>
        <Sidebar tabs={tabs} tab={tab} setTab={setTab} flaggedCount={flagged.length} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <TopBar />
          <main style={{ flex: 1, padding: "24px 28px 60px" }}>
            {tab === "dashboard" && <Dashboard engine={engine} flagged={flagged} setPicked={setPicked} setTab={setTab} />}
            {tab === "watchlist" && <Watchlist flagged={flagged} setPicked={setPicked} setMemoFor={setMemoFor} />}
            {tab === "benford"   && <BenfordPage benford={engine.benford} all={engine.all} />}
            {tab === "outlier"   && <OutlierPage all={engine.all} setPicked={setPicked} />}
            {tab === "splits"    && <SplitsPage splits={engine.splits} setPicked={setPicked} />}
            {tab === "velocity"  && <VelocityPage velocity={engine.velocity} setPicked={setPicked} />}
            {tab === "vendor"    && <VendorPage vendors={engine.vendorConc} />}
            {tab === "ai"        && <AIAgent engine={engine} flagged={flagged} />}
          </main>
        </div>
      </div>
      {picked && <DrillDown fppa={picked} onClose={() => setPicked(null)} setMemoFor={setMemoFor} />}
      {memoFor && <MemoModal fppa={memoFor} onClose={() => setMemoFor(null)} />}
    </div>
  );
}

// ===== FONTS =====
const Fonts = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { margin: 0; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px);} to {opacity:1; transform:none;} }
    @keyframes pulse { 0%,100% { opacity: 1;} 50% { opacity: 0.4;} }
    @keyframes spin { to { transform: rotate(360deg);} }
    @keyframes radar { 0% { transform: rotate(0deg); opacity: 1;} 100% { transform: rotate(360deg); opacity: 0.3;} }
    .fadeIn { animation: fadeIn 0.4s ease-out both; }
    .panel { background: ${T.surface}; border: 1px solid ${T.border}; border-radius: 6px; box-shadow: 0 1px 2px rgba(30,45,62,0.04); }
    .panel-hdr { padding: 14px 18px; border-bottom: 1px solid ${T.border}; display: flex; justify-content: space-between; align-items: center; background: #fafbfd; border-radius: 6px 6px 0 0; }
    .panel-hdr h2 { font-size: 13px; font-weight: 600; color: ${T.navy}; letter-spacing: 0.3px; text-transform: uppercase; margin: 0; }
    .panel-content { padding: 18px; }
    .btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 4px; font-size: 12px; font-family: inherit; cursor: pointer; border: 1px solid transparent; font-weight: 500; line-height: 1.4; transition: all 0.15s; }
    .btn-default { background: #fff; border-color: ${T.border}; color: ${T.ink}; }
    .btn-default:hover { background: #f5f7fb; border-color: ${T.navy}; }
    .btn-primary { background: ${T.navy}; color: ${T.gold}; }
    .btn-primary:hover { background: ${T.navyDark}; }
    .btn-warning { background: ${T.gold}; color: ${T.navy}; font-weight: 600; }
    .btn-warning:hover { background: ${T.goldDark}; }
    .btn-danger { background: ${T.critical}; color: #fff; }
    .btn-sm { padding: 4px 10px; font-size: 11px; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 3px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
    .table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .table thead th { background: ${T.gold}; color: ${T.navy}; padding: 10px 8px; font-weight: 600; text-align: left; border: 1px solid #d18e2a; font-size: 10.5px; letter-spacing: 0.3px; text-transform: uppercase; }
    .table tbody td { padding: 8px; border: 1px solid ${T.borderSoft}; vertical-align: top; }
    .table tbody tr:hover { background: #f7f9fc; }
    code { font-family: 'JetBrains Mono', monospace; font-size: 11.5px; background: #eef1f7; padding: 1px 6px; border-radius: 3px; color: ${T.navy}; }
    ::-webkit-scrollbar { width: 10px; height: 10px; }
    ::-webkit-scrollbar-thumb { background: #c4cad6; border-radius: 5px; }
    ::-webkit-scrollbar-track { background: transparent; }
  `}</style>
);

// ===== SIDEBAR =====
function Sidebar({ tabs, tab, setTab, flaggedCount }) {
  return (
    <aside style={{
      width: 240, background: T.navy, color: "#fff",
      position: "sticky", top: 0, height: "100vh", overflowY: "auto", flexShrink: 0,
    }}>
      <div style={{ padding: "20px 18px", borderBottom: `1px solid ${T.navyLight}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative", width: 36, height: 36 }}>
            <div style={{
              position: "absolute", inset: 0, background: T.gold, borderRadius: 6,
              display: "grid", placeItems: "center", color: T.navy,
              fontWeight: 800, fontSize: 14,
            }}>F</div>
            <div style={{
              position: "absolute", inset: -4, border: `1.5px solid ${T.gold}`, borderRadius: 8,
              borderTopColor: "transparent", borderRightColor: "transparent",
              animation: "radar 3s linear infinite",
            }}/>
          </div>
          <div>
            <div style={{ color: T.gold, fontWeight: 700, fontSize: 15, letterSpacing: 0.3 }}>FALAH-Watch</div>
            <div style={{ color: "#a8b3c7", fontSize: 9.5, marginTop: 2, letterSpacing: 0.5, textTransform: "uppercase" }}>
              Forensic Analytics · BPKH
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "10px 14px", borderBottom: `1px solid ${T.navyLight}`, fontSize: 10.5 }}>
        <div style={{ color: "#a8b3c7", letterSpacing: 0.6, textTransform: "uppercase", fontWeight: 600, marginBottom: 6 }}>Status Engine</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 7, height: 7, background: "#2d7a4f", borderRadius: "50%", animation: "pulse 1.8s infinite" }}/>
          <span style={{ color: "#fff", fontWeight: 500 }}>Aktif · 6 detector</span>
        </div>
        <div style={{ color: T.gold, fontSize: 10, marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>
          {flaggedCount} flagged FPPA
        </div>
      </div>

      <nav style={{ padding: "10px 0" }}>
        {tabs.map(t => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <div key={t.id} onClick={() => setTab(t.id)} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 18px", cursor: "pointer",
              color: active ? T.gold : "#cdd5e3",
              background: active ? T.navyDark : "transparent",
              borderLeft: active ? `3px solid ${T.gold}` : "3px solid transparent",
              fontSize: 12.5, fontWeight: active ? 600 : 500,
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.color = "#cdd5e3"; }}>
              <Icon size={14} />
              <span style={{ flex: 1 }}>{t.label}</span>
            </div>
          );
        })}
      </nav>

      <div style={{ padding: "14px 16px", marginTop: 12, borderTop: `1px solid ${T.navyLight}`, fontSize: 10, color: "#7a869f" }}>
        <div style={{ color: T.gold, fontWeight: 600, letterSpacing: 0.6, textTransform: "uppercase", fontSize: 9.5, marginBottom: 6 }}>Dataset</div>
        {FPPAS.length} FPPA · 6 bulan<br/>
        Update: 28/04/2026 14:22
      </div>
    </aside>
  );
}

// ===== TOP BAR =====
function TopBar() {
  return (
    <header style={{
      background: "#fff", padding: "12px 28px",
      borderBottom: `1px solid ${T.border}`, display: "flex",
      justifyContent: "space-between", alignItems: "center",
    }}>
      <div>
        <div style={{ fontSize: 11, color: T.mute, letterSpacing: 0.5 }}>BPKH · Komite Audit</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: T.navy, marginTop: 2 }}>
          Monitoring & Anomaly Detection
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button className="btn btn-default btn-sm"><RefreshCw size={11}/> Refresh</button>
        <button className="btn btn-default btn-sm"><Download size={11}/> Export</button>
        <div style={{ width: 1, height: 24, background: T.border }}/>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%", background: T.navy,
            color: T.gold, display: "grid", placeItems: "center",
            fontWeight: 700, fontSize: 11,
          }}>SH</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>M Sopian Hadianto</div>
            <div style={{ fontSize: 10, color: T.mute }}>Komite Audit</div>
          </div>
        </div>
      </div>
    </header>
  );
}

// ===== DASHBOARD =====
function Dashboard({ engine, flagged, setPicked, setTab }) {
  const total = engine.all.length;
  const totalSpend = engine.all.reduce((a, b) => a + b.jumlah, 0);
  const critical = flagged.filter(f => f.riskScore >= 60).length;
  const high = flagged.filter(f => f.riskScore >= 40 && f.riskScore < 60).length;

  return (
    <div className="fadeIn">
      {/* Hero alert */}
      {critical > 0 && (
        <div style={{
          background: `linear-gradient(135deg, ${T.critical} 0%, #8a3025 100%)`,
          color: "#fff", padding: "18px 24px", borderRadius: 6,
          marginBottom: 18, display: "flex", alignItems: "center", gap: 16,
        }}>
          <div style={{ width: 44, height: 44, background: "rgba(255,255,255,0.15)", borderRadius: 6, display: "grid", placeItems: "center" }}>
            <AlertOctagon size={22}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", fontWeight: 600, opacity: 0.85 }}>Peringatan Kritis</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3 }}>
              {critical} FPPA terdeteksi dengan skor risiko ≥ 60. Tindakan segera direkomendasikan.
            </div>
          </div>
          <button onClick={() => setTab("watchlist")} style={{
            background: "#fff", color: T.critical, padding: "8px 18px",
            borderRadius: 4, border: "none", fontWeight: 600, fontSize: 12,
            cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6,
          }}>
            Buka Watchlist <ArrowRight size={12}/>
          </button>
        </div>
      )}

      {/* KPI Tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 16 }}>
        <KPI label="Total FPPA"     value={total}             sub="6 bulan"            color={T.navy}     icon={Database}/>
        <KPI label="Total Pencairan" value={fmtRpShort(totalSpend)} sub="Realisasi"   color={T.info}     icon={TrendingUp}/>
        <KPI label="Anomali"        value={flagged.length}    sub={`${Math.round(flagged.length/total*100)}% dari total`} color={T.gold} icon={Radar}/>
        <KPI label="Kritis"         value={critical}          sub="Skor ≥ 60"          color={T.critical} icon={AlertOctagon} pulse/>
        <KPI label="Tinggi"         value={high}              sub="Skor 40-59"         color={T.high}     icon={AlertTriangle}/>
      </div>

      {/* 2-col: Severity distribution + Detection methods */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="panel">
          <div className="panel-hdr"><h2>Distribusi Severity</h2></div>
          <div className="panel-content">
            <SeverityChart flagged={flagged} total={total} />
          </div>
        </div>
        <div className="panel">
          <div className="panel-hdr"><h2>Engine Detector Status</h2></div>
          <div className="panel-content">
            <DetectorStatus engine={engine} />
          </div>
        </div>
      </div>

      {/* Top 5 watchlist */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-hdr">
          <h2>Top 5 FPPA Berisiko Tertinggi</h2>
          <button className="btn btn-default btn-sm" onClick={() => setTab("watchlist")}>Lihat Semua <ArrowRight size={11}/></button>
        </div>
        <div className="panel-content" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: "14%" }}>NO. FPPA</th>
                <th style={{ width: "26%" }}>KEPERLUAN</th>
                <th style={{ width: "14%" }}>DIVISI</th>
                <th style={{ width: "12%" }}>JUMLAH</th>
                <th style={{ width: "9%" }}>SKOR</th>
                <th style={{ width: "17%" }}>FAKTOR</th>
                <th style={{ width: "8%" }}>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {flagged.slice(0, 5).map(f => {
                const sev = severityOf(f.riskScore);
                return (
                  <tr key={f.id} onClick={() => setPicked(f)} style={{ cursor: "pointer" }}>
                    <td><code>{f.id}</code></td>
                    <td style={{ fontSize: 11.5 }}>{f.keperluan}</td>
                    <td style={{ fontSize: 11 }}>{f.divisi}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", fontSize: 11 }}>{fmtRp(f.jumlah)}</td>
                    <td>
                      <span style={{
                        display: "inline-block", padding: "3px 8px",
                        background: sev.bg, color: sev.color,
                        borderRadius: 3, fontWeight: 700, fontSize: 11, fontFamily: "'JetBrains Mono', monospace",
                      }}>{f.riskScore}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                        {f.riskFactors.slice(0, 2).map((fc, i) => (
                          <span key={i} className="badge" style={{
                            background: fc.c + "22", color: fc.c, fontSize: 8.5,
                          }}>{fc.k.split(" ")[0]}</span>
                        ))}
                        {f.riskFactors.length > 2 && <span style={{ fontSize: 9.5, color: T.mute }}>+{f.riskFactors.length - 2}</span>}
                      </div>
                    </td>
                    <td><button className="btn btn-default btn-sm" onClick={(e) => { e.stopPropagation(); setPicked(f); }}><Eye size={10}/></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Heatmap by division */}
      <div className="panel">
        <div className="panel-hdr"><h2>Heatmap Anomali per Divisi</h2></div>
        <div className="panel-content">
          <DivisionHeatmap all={engine.all} flagged={flagged} />
        </div>
      </div>
    </div>
  );
}

function KPI({ label, value, sub, color, icon: Icon, pulse }) {
  return (
    <div className="panel" style={{ padding: "14px 16px", borderLeft: `4px solid ${color}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ fontSize: 10, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div>
        <Icon size={14} color={color} style={{ animation: pulse ? "pulse 1.5s infinite" : "none" }}/>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: T.navy, lineHeight: 1, letterSpacing: -0.4 }}>{value}</div>
      <div style={{ fontSize: 10.5, color: T.mute, marginTop: 6 }}>{sub}</div>
    </div>
  );
}

function SeverityChart({ flagged, total }) {
  const buckets = [
    { l: "Kritis", min: 60, max: 100, c: T.critical },
    { l: "Tinggi", min: 40, max: 59, c: T.high },
    { l: "Sedang", min: 20, max: 39, c: T.medium },
    { l: "Rendah", min: 1, max: 19, c: T.low },
    { l: "Normal", min: 0, max: 0, c: T.ok },
  ];
  const data = buckets.map(b => {
    const count = b.l === "Normal"
      ? total - flagged.length
      : flagged.filter(f => f.riskScore >= b.min && f.riskScore <= b.max).length;
    return { ...b, count, pct: (count / total) * 100 };
  });
  return (
    <div>
      <div style={{ display: "flex", height: 28, borderRadius: 4, overflow: "hidden", marginBottom: 16 }}>
        {data.map((d, i) => (
          <div key={i} style={{
            width: `${d.pct}%`, background: d.c, position: "relative",
            display: d.pct > 4 ? "grid" : "none", placeItems: "center",
            color: "#fff", fontSize: 10.5, fontWeight: 600,
          }}>
            {d.pct > 4 ? d.count : ""}
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
        {data.map(d => (
          <div key={d.l} style={{ textAlign: "center" }}>
            <div style={{ width: 10, height: 10, background: d.c, borderRadius: 2, marginInline: "auto", marginBottom: 4 }}/>
            <div style={{ fontSize: 16, fontWeight: 700, color: T.navy }}>{d.count}</div>
            <div style={{ fontSize: 10, color: T.mute, fontWeight: 500, marginTop: 2 }}>{d.l}</div>
            <div style={{ fontSize: 9.5, color: T.mute, fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{d.pct.toFixed(1)}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DetectorStatus({ engine }) {
  const detectors = [
    { n: "Benford's Law",       i: Hash,       c: T.benford,
      stat: `MAD ${engine.benford.mad.toFixed(2)}`,
      verdict: engine.benford.mad < 1.5 ? "Acceptable" : engine.benford.mad < 2.5 ? "Marginal" : "Suspicious" },
    { n: "Z-Score Outlier",     i: TrendingUp, c: T.zscore,
      stat: `${engine.all.filter(f => Math.abs(f.zScore) > 2).length} outlier`,
      verdict: "Active" },
    { n: "Round Number Bias",   i: Hash,       c: T.round,
      stat: `${engine.all.filter(f => isVeryRound(f.jumlah)).length} flagged`,
      verdict: "Active" },
    { n: "Split Transactions",  i: GitBranch,  c: T.split,
      stat: `${engine.splits.length} cluster`,
      verdict: engine.splits.length > 0 ? "Detected" : "Clean" },
    { n: "Velocity & Timing",   i: Clock,      c: T.velocity,
      stat: `${engine.velocity.weekend.length} weekend`,
      verdict: "Active" },
    { n: "Vendor Concentration", i: Building2, c: T.vendor,
      stat: `${engine.highConcVendors.size} high-conc`,
      verdict: engine.highConcVendors.size > 0 ? "Watch" : "Clean" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      {detectors.map((d, i) => (
        <div key={i} style={{
          padding: "10px 12px", border: `1px solid ${T.borderSoft}`,
          borderRadius: 4, display: "flex", alignItems: "center", gap: 10,
          background: "#fafbfd",
        }}>
          <div style={{ width: 30, height: 30, background: d.c + "22", borderRadius: 4, display: "grid", placeItems: "center" }}>
            <d.i size={14} color={d.c}/>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: T.navy }}>{d.n}</div>
            <div style={{ fontSize: 10, color: T.mute, fontFamily: "'JetBrains Mono', monospace", marginTop: 1 }}>{d.stat}</div>
          </div>
          <span style={{
            fontSize: 9, padding: "2px 6px", borderRadius: 3, fontWeight: 700, letterSpacing: 0.3,
            background: d.verdict === "Clean" || d.verdict === "Acceptable" ? "#eaf5ee" : d.verdict === "Active" ? "#e6f1f7" : "#fef5e7",
            color: d.verdict === "Clean" || d.verdict === "Acceptable" ? T.ok : d.verdict === "Active" ? T.info : T.high,
          }}>{d.verdict.toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
}

function DivisionHeatmap({ all, flagged }) {
  const byDiv = {};
  all.forEach(f => {
    if (!byDiv[f.divisi]) byDiv[f.divisi] = { total: 0, flagged: 0, spend: 0, critical: 0 };
    byDiv[f.divisi].total++;
    byDiv[f.divisi].spend += f.jumlah;
    if (f.riskScore > 0) byDiv[f.divisi].flagged++;
    if (f.riskScore >= 60) byDiv[f.divisi].critical++;
  });
  const rows = Object.entries(byDiv)
    .map(([div, s]) => ({ div, ...s, pct: (s.flagged / s.total) * 100 }))
    .sort((a, b) => b.pct - a.pct);
  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} style={{
          display: "grid", gridTemplateColumns: "180px 1fr 80px 60px 60px", gap: 12,
          padding: "8px 0", borderBottom: i < rows.length - 1 ? `1px dashed ${T.borderSoft}` : "none",
          alignItems: "center",
        }}>
          <div style={{ fontSize: 12, fontWeight: 500 }}>{r.div}</div>
          <div style={{ height: 16, background: T.borderSoft, borderRadius: 3, overflow: "hidden", display: "flex" }}>
            <div style={{ width: `${(r.flagged - r.critical) / r.total * 100}%`, background: T.high }}/>
            <div style={{ width: `${r.critical / r.total * 100}%`, background: T.critical }}/>
          </div>
          <div style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: T.navy, fontWeight: 600 }}>
            {r.flagged}<span style={{ color: T.mute, fontWeight: 400 }}> / {r.total}</span>
          </div>
          <div style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", textAlign: "center", color: r.pct > 30 ? T.critical : r.pct > 15 ? T.high : T.mute, fontWeight: 600 }}>
            {r.pct.toFixed(0)}%
          </div>
          <div style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace", color: T.mute, textAlign: "right" }}>
            {fmtRpShort(r.spend)}
          </div>
        </div>
      ))}
      <div style={{ display: "flex", gap: 14, marginTop: 14, fontSize: 11, color: T.mute }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, background: T.high, borderRadius: 2 }}/>Anomali</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, background: T.critical, borderRadius: 2 }}/>Kritis</span>
      </div>
    </div>
  );
}

// ===== WATCHLIST =====
function Watchlist({ flagged, setPicked, setMemoFor }) {
  const [filterSev, setFilterSev] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = flagged.filter(f => {
    if (filterSev === "critical" && f.riskScore < 60) return false;
    if (filterSev === "high" && (f.riskScore < 40 || f.riskScore >= 60)) return false;
    if (filterSev === "medium" && (f.riskScore < 20 || f.riskScore >= 40)) return false;
    if (search && !f.id.toLowerCase().includes(search.toLowerCase())
      && !f.keperluan.toLowerCase().includes(search.toLowerCase())
      && !f.divisi.toLowerCase().includes(search.toLowerCase())
      && !f.vendor.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="fadeIn">
      <div className="panel">
        <div className="panel-hdr">
          <h2>Watchlist · {filtered.length} FPPA</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari ID, divisi, vendor…" style={{
              padding: "6px 10px", border: `1px solid ${T.border}`, borderRadius: 3,
              fontSize: 12, fontFamily: "inherit", outline: "none", width: 200,
            }}/>
            <select value={filterSev} onChange={e => setFilterSev(e.target.value)} style={{
              padding: "6px 10px", border: `1px solid ${T.border}`, borderRadius: 3,
              fontSize: 12, fontFamily: "inherit", background: "#fff",
            }}>
              <option value="all">Semua Severity</option>
              <option value="critical">Kritis (≥ 60)</option>
              <option value="high">Tinggi (40-59)</option>
              <option value="medium">Sedang (20-39)</option>
            </select>
            <button className="btn btn-default btn-sm"><Download size={11}/> Export</button>
          </div>
        </div>
        <div className="panel-content" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: "12%" }}>ID FPPA</th>
                <th style={{ width: "10%" }}>TGL</th>
                <th style={{ width: "22%" }}>KEPERLUAN</th>
                <th style={{ width: "13%" }}>DIVISI / VENDOR</th>
                <th style={{ width: "11%" }}>JUMLAH</th>
                <th style={{ width: "9%" }}>SKOR</th>
                <th style={{ width: "15%" }}>FAKTOR ANOMALI</th>
                <th style={{ width: "8%" }}>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(f => {
                const sev = severityOf(f.riskScore);
                return (
                  <tr key={f.id}>
                    <td onClick={() => setPicked(f)} style={{ cursor: "pointer" }}>
                      <code>{f.id}</code>
                      {f.status === "PROCESS" && <span className="badge" style={{ background: "#fef5e7", color: T.high, marginLeft: 4 }}>PROCESS</span>}
                    </td>
                    <td style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace", color: T.mute }}>{f.tglfppa}</td>
                    <td style={{ fontSize: 11.5 }}>{f.keperluan}</td>
                    <td style={{ fontSize: 11 }}>
                      <div style={{ fontWeight: 500 }}>{f.divisi}</div>
                      <div style={{ color: T.mute, marginTop: 2, fontSize: 10.5 }}>{f.vendor}</div>
                    </td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", fontSize: 11, fontWeight: 600 }}>
                      {fmtRp(f.jumlah)}
                    </td>
                    <td>
                      <div style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        padding: "3px 8px", background: sev.bg, color: sev.color,
                        borderRadius: 3, fontWeight: 700, fontSize: 11, fontFamily: "'JetBrains Mono', monospace",
                      }}>
                        {f.riskScore}
                        <span style={{ fontSize: 8.5, fontFamily: "inherit", letterSpacing: 0.4 }}>{sev.label}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                        {f.riskFactors.map((fc, i) => (
                          <span key={i} className="badge" title={`${fc.k}: ${fc.v}`} style={{
                            background: fc.c + "22", color: fc.c, fontSize: 8.5, cursor: "help",
                          }}>{fc.k.split(" ")[0]}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="btn btn-default btn-sm" onClick={() => setPicked(f)} title="Detail"><Eye size={10}/></button>
                        <button className="btn btn-warning btn-sm" onClick={() => setMemoFor(f)} title="Generate memo"><Sparkles size={10}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ===== BENFORD PAGE =====
function BenfordPage({ benford, all }) {
  return (
    <div className="fadeIn">
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-hdr"><h2>Benford's Law Analysis</h2></div>
        <div className="panel-content">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 18 }}>
            <div style={{ padding: 16, background: "#fafbfd", borderRadius: 4 }}>
              <div style={{ fontSize: 11, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Latar Belakang</div>
              <p style={{ fontSize: 12.5, lineHeight: 1.7, color: T.inkSoft }}>
                Hukum Benford menyatakan bahwa pada dataset transaksi keuangan natural, distribusi
                digit pertama mengikuti pola logaritmik: angka 1 muncul ~30,1%, angka 9 hanya ~4,6%.
                Penyimpangan signifikan = sinyal manipulasi numerik.
              </p>
            </div>
            <div style={{ padding: 16, background: "#fafbfd", borderRadius: 4 }}>
              <div style={{ fontSize: 11, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Hasil Analisis</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <Stat label="Sample" value={benford.total}/>
                <Stat label="MAD" value={benford.mad.toFixed(2)} accent={benford.mad > 1.5 ? T.high : T.ok}/>
                <Stat label="χ² (chi-square)" value={benford.chiSq.toFixed(1)} accent={benford.chiSq > 15.5 ? T.high : T.ok}/>
              </div>
              <div style={{ fontSize: 11, color: T.mute, marginTop: 10 }}>
                MAD {"<"} 1.2 = compliant · 1.2-1.8 = acceptable · 1.8-2.5 = marginal · {">"} 2.5 = nonconformity
              </div>
            </div>
          </div>

          <BenfordChart benford={benford}/>
        </div>
      </div>

      <div className="panel">
        <div className="panel-hdr"><h2>Detail Distribusi Digit</h2></div>
        <div className="panel-content" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Digit</th>
                <th>Expected (Benford)</th>
                <th>Observed</th>
                <th>Count</th>
                <th>Deviasi</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {benford.observed.map((obs, i) => {
                const exp = benford.expected[i];
                const dev = obs - exp;
                const absDev = Math.abs(dev);
                return (
                  <tr key={i}>
                    <td><code style={{ fontWeight: 700, color: T.benford }}>{i + 1}</code></td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right" }}>{exp.toFixed(1)}%</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", fontWeight: 600 }}>{obs.toFixed(2)}%</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right" }}>{benford.counts[i]}</td>
                    <td style={{
                      fontFamily: "'JetBrains Mono', monospace", textAlign: "right",
                      color: absDev > 5 ? T.critical : absDev > 3 ? T.high : absDev > 1.5 ? T.medium : T.ok,
                      fontWeight: 600,
                    }}>
                      {dev > 0 ? "+" : ""}{dev.toFixed(2)}%
                    </td>
                    <td>
                      <span className="badge" style={{
                        background: absDev > 5 ? "#fdecea" : absDev > 3 ? "#fef5e7" : absDev > 1.5 ? "#fef9e7" : "#eaf5ee",
                        color: absDev > 5 ? T.critical : absDev > 3 ? T.high : absDev > 1.5 ? T.medium : T.ok,
                      }}>
                        {absDev > 5 ? "Suspicious" : absDev > 3 ? "Anomali" : absDev > 1.5 ? "Marginal" : "OK"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function BenfordChart({ benford }) {
  const max = Math.max(...benford.observed, ...benford.expected) + 5;
  return (
    <div style={{ padding: "10px 0" }}>
      <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 200, marginBottom: 8, paddingBottom: 4 }}>
        {benford.observed.map((obs, i) => {
          const exp = benford.expected[i];
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
              <div style={{ display: "flex", gap: 2, alignItems: "flex-end", width: "100%", justifyContent: "center", flex: 1 }}>
                <div title={`Observed: ${obs.toFixed(2)}%`} style={{
                  width: "42%", height: `${(obs / max) * 100}%`,
                  background: T.benford, borderRadius: "2px 2px 0 0",
                  position: "relative",
                }}>
                  <span style={{ position: "absolute", top: -16, left: "50%", transform: "translateX(-50%)", fontSize: 9, color: T.benford, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{obs.toFixed(1)}</span>
                </div>
                <div title={`Expected: ${exp}%`} style={{
                  width: "42%", height: `${(exp / max) * 100}%`,
                  background: T.gold, borderRadius: "2px 2px 0 0", opacity: 0.6,
                }}/>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: T.navy, fontFamily: "'JetBrains Mono', monospace" }}>{i + 1}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 20, fontSize: 11, color: T.mute, marginTop: 12 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, height: 10, background: T.benford, borderRadius: 2 }}/> Observed (data BPKH)
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, height: 10, background: T.gold, opacity: 0.6, borderRadius: 2 }}/> Expected (Benford)
        </span>
      </div>
    </div>
  );
}

const Stat = ({ label, value, accent = T.navy }) => (
  <div>
    <div style={{ fontSize: 10, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div>
    <div style={{ fontSize: 22, fontWeight: 700, color: accent, marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
  </div>
);

// ===== OUTLIER PAGE =====
function OutlierPage({ all, setPicked }) {
  const outliers = all.filter(f => Math.abs(f.zScore) > 1.5).sort((a, b) => Math.abs(b.zScore) - Math.abs(a.zScore));
  return (
    <div className="fadeIn">
      <div className="panel">
        <div className="panel-hdr"><h2>Outlier Statistik (Z-Score per Divisi)</h2></div>
        <div className="panel-content">
          <p style={{ fontSize: 12.5, color: T.inkSoft, lineHeight: 1.7, marginBottom: 16 }}>
            Z-score mengukur seberapa jauh suatu nilai dari rata-rata divisi (dalam satuan standar deviasi).
            <strong> |Z| {">"} 2 = signifikan, |Z| {">"} 3 = ekstrem.</strong> Threshold ini umum digunakan dalam audit forensik.
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>NO. FPPA</th>
                <th>DIVISI</th>
                <th>JUMLAH</th>
                <th>RATA-RATA DIV</th>
                <th>STDEV DIV</th>
                <th>Z-SCORE</th>
                <th>STATUS</th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody>
              {outliers.slice(0, 20).map(f => (
                <tr key={f.id}>
                  <td><code>{f.id}</code></td>
                  <td style={{ fontSize: 11 }}>{f.divisi}</td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", fontWeight: 600 }}>{fmtRp(f.jumlah)}</td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", color: T.mute }}>{fmtRpShort(f.divMean)}</td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", color: T.mute }}>{fmtRpShort(f.divStdev)}</td>
                  <td>
                    <span style={{
                      display: "inline-block", padding: "3px 8px",
                      background: Math.abs(f.zScore) > 3 ? "#fdecea" : Math.abs(f.zScore) > 2 ? "#fef5e7" : "#fef9e7",
                      color: Math.abs(f.zScore) > 3 ? T.critical : Math.abs(f.zScore) > 2 ? T.high : T.medium,
                      borderRadius: 3, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
                    }}>
                      {f.zScore > 0 ? "+" : ""}{f.zScore.toFixed(2)}σ
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{
                      background: Math.abs(f.zScore) > 3 ? "#fdecea" : Math.abs(f.zScore) > 2 ? "#fef5e7" : "#fef9e7",
                      color: Math.abs(f.zScore) > 3 ? T.critical : Math.abs(f.zScore) > 2 ? T.high : T.medium,
                    }}>
                      {Math.abs(f.zScore) > 3 ? "EKSTREM" : Math.abs(f.zScore) > 2 ? "SIGNIFIKAN" : "MODERAT"}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-default btn-sm" onClick={() => setPicked(f)}><Eye size={10}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ===== SPLITS PAGE =====
function SplitsPage({ splits, setPicked }) {
  return (
    <div className="fadeIn">
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-hdr"><h2>Split Transactions Detection</h2></div>
        <div className="panel-content">
          <p style={{ fontSize: 12.5, color: T.inkSoft, lineHeight: 1.7 }}>
            Pola di mana satu kebutuhan dipecah menjadi multiple FPPA dengan jumlah masing-masing
            <strong> di bawah threshold otorisasi</strong> (default Rp 200 juta), namun total kumulatif jauh melampaui threshold.
            Sering digunakan untuk menghindari level approval yang lebih tinggi.
          </p>
        </div>
      </div>

      {splits.length === 0 ? (
        <div className="panel" style={{ padding: 40, textAlign: "center" }}>
          <CheckCircle2 size={40} color={T.ok} style={{ margin: "0 auto 14px" }}/>
          <div style={{ fontSize: 16, fontWeight: 600, color: T.navy }}>Tidak terdeteksi pola split transactions</div>
        </div>
      ) : splits.map((s, i) => (
        <div key={i} className="panel" style={{ marginBottom: 14, borderLeft: `4px solid ${T.critical}` }}>
          <div className="panel-hdr">
            <h2 style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="badge" style={{ background: "#fdecea", color: T.critical }}>POTENSI SPLIT</span>
              {s.vendor} · {s.divisi}
            </h2>
            <div style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: T.critical }}>
              Total: {fmtRp(s.total)}
            </div>
          </div>
          <div className="panel-content" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>NO. FPPA</th>
                  <th>TGL</th>
                  <th>KEPERLUAN</th>
                  <th>JUMLAH</th>
                  <th>AKSI</th>
                </tr>
              </thead>
              <tbody>
                {s.items.map(item => (
                  <tr key={item.id}>
                    <td><code>{item.id}</code></td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{item.tglfppa}</td>
                    <td style={{ fontSize: 11.5 }}>{item.keperluan}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", fontWeight: 600 }}>{fmtRp(item.jumlah)}</td>
                    <td><button className="btn btn-default btn-sm" onClick={() => setPicked(item)}><Eye size={10}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "12px 18px", background: "#fef5e7", fontSize: 11.5, color: T.high, borderTop: `1px solid ${T.borderSoft}` }}>
            <AlertTriangle size={11} style={{ display: "inline", marginRight: 6, verticalAlign: "middle" }}/>
            Pola: {s.items.length} FPPA dalam ≤ 7 hari, semua di bawah threshold Rp 200 jt, total {fmtRp(s.total)} ({">"} threshold).
          </div>
        </div>
      ))}
    </div>
  );
}

// ===== VELOCITY PAGE =====
function VelocityPage({ velocity, setPicked }) {
  return (
    <div className="fadeIn">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 16 }}>
        <KPI label="Submit Weekend" value={velocity.weekend.length} sub="Sabtu/Minggu" color={T.high} icon={Calendar}/>
        <KPI label="Off-Hours" value={velocity.offHours.length} sub="< 07:00 atau > 19:00" color={T.medium} icon={Clock}/>
        <KPI label="EOM Rush" value={velocity.eomRush.length} sub="Tgl 28-31" color={T.gold} icon={Flame}/>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-hdr"><h2>Submit di Weekend</h2></div>
        <div className="panel-content" style={{ padding: 0 }}>
          {velocity.weekend.length === 0 ? <div style={{ padding: 24, textAlign: "center", color: T.mute }}>Tidak ada</div> : (
            <table className="table">
              <thead>
                <tr><th>NO. FPPA</th><th>HARI</th><th>JAM</th><th>DIVISI</th><th>JUMLAH</th><th>AKSI</th></tr>
              </thead>
              <tbody>
                {velocity.weekend.map(f => (
                  <tr key={f.id}>
                    <td><code>{f.id}</code></td>
                    <td><span className="badge" style={{ background: "#fdecea", color: T.critical }}>{f.submitDay}</span></td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace" }}>{f.submitHour}:00</td>
                    <td style={{ fontSize: 11 }}>{f.divisi}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right" }}>{fmtRp(f.jumlah)}</td>
                    <td><button className="btn btn-default btn-sm" onClick={() => setPicked(f)}><Eye size={10}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-hdr"><h2>End-of-Month Rush · {velocity.eomRush.length} FPPA</h2></div>
        <div className="panel-content">
          <p style={{ fontSize: 12, color: T.inkSoft, marginBottom: 10 }}>
            Klaster pencairan pada tanggal akhir bulan (28-31) yang berpotensi indikasi rush penyerapan anggaran.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 8 }}>
            {velocity.eomRush.slice(0, 12).map(f => (
              <div key={f.id} onClick={() => setPicked(f)} style={{
                padding: "10px 12px", background: "#fff", border: `1px solid ${T.borderSoft}`,
                borderRadius: 4, cursor: "pointer", borderLeft: `3px solid ${T.gold}`,
              }}>
                <div style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: T.gold, fontWeight: 600 }}>{f.id}</div>
                <div style={{ fontSize: 11.5, fontWeight: 500, marginTop: 3, color: T.navy }}>{f.divisi}</div>
                <div style={{ fontSize: 10.5, color: T.mute, marginTop: 2 }}>{f.tglfppa}</div>
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>{fmtRp(f.jumlah)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== VENDOR PAGE =====
function VendorPage({ vendors }) {
  return (
    <div className="fadeIn">
      <div className="panel">
        <div className="panel-hdr"><h2>Vendor Concentration Analysis</h2></div>
        <div className="panel-content">
          <p style={{ fontSize: 12.5, color: T.inkSoft, lineHeight: 1.7, marginBottom: 16 }}>
            Vendor dengan persentase pencairan total {">"} 5% atau yang menerima FPPA dari banyak divisi sekaligus
            patut diaudit untuk menilai independensi proses pengadaan dan potensi konflik kepentingan.
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>VENDOR</th>
                <th>JUMLAH FPPA</th>
                <th>TOTAL PENCAIRAN</th>
                <th>% DARI TOTAL</th>
                <th>DIVISI BERBEDA</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {vendors.slice(0, 15).map((v, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{v.vendor}</td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "center" }}>{v.count}</td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "right", fontWeight: 600 }}>{fmtRp(v.total)}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, justifyContent: "flex-end", width: 140 }}>
                      <div style={{ flex: 1, height: 6, background: T.borderSoft, borderRadius: 99, overflow: "hidden" }}>
                        <div style={{ width: `${Math.min(v.pctOfSpend * 4, 100)}%`, height: "100%", background: v.pctOfSpend > 5 ? T.high : T.info }}/>
                      </div>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 600, minWidth: 42 }}>{v.pctOfSpend.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", textAlign: "center", color: v.divisiCount > 3 ? T.high : T.mute, fontWeight: 600 }}>
                    {v.divisiCount}
                  </td>
                  <td>
                    <span className="badge" style={{
                      background: v.pctOfSpend > 5 || v.divisiCount > 3 ? "#fef5e7" : "#eaf5ee",
                      color: v.pctOfSpend > 5 || v.divisiCount > 3 ? T.high : T.ok,
                    }}>
                      {v.pctOfSpend > 5 ? "KONSENTRASI TINGGI" : v.divisiCount > 3 ? "MULTI-DIVISI" : "NORMAL"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ===== DRILL-DOWN MODAL =====
function DrillDown({ fppa, onClose, setMemoFor }) {
  useEffect(() => {
    const h = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  const sev = severityOf(fppa.riskScore);
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(11,22,34,0.55)",
      zIndex: 100, display: "flex", justifyContent: "flex-end",
    }}>
      <div onClick={e => e.stopPropagation()} className="fadeIn" style={{
        width: 580, height: "100vh", background: "#fff",
        overflowY: "auto", borderLeft: `1px solid ${T.border}`,
      }}>
        {/* Header */}
        <div style={{ background: T.navy, color: "#fff", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 10.5, color: T.gold, letterSpacing: 1, textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>FPPA Investigative Drill-down</div>
            <code style={{ fontSize: 14, fontWeight: 600, color: T.gold, background: "rgba(255,255,255,0.08)" }}>{fppa.id}</code>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#cdd5e3", cursor: "pointer", padding: 2 }}>
            <X size={18}/>
          </button>
        </div>

        {/* Risk score banner */}
        <div style={{ padding: "20px 24px", background: sev.bg, borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{
              width: 64, height: 64, background: sev.color, color: "#fff",
              borderRadius: 8, display: "grid", placeItems: "center",
              fontSize: 26, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace",
            }}>{fppa.riskScore}</div>
            <div>
              <div style={{ fontSize: 11, color: sev.color, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase" }}>Risk Score</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: sev.color, marginTop: 2 }}>{sev.label}</div>
              <div style={{ fontSize: 11, color: T.inkSoft, marginTop: 4 }}>
                Berdasarkan {fppa.riskFactors.length} faktor anomali yang terdeteksi
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: "20px 24px" }}>
          {/* FPPA details */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10.5, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Detail Transaksi</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: 14, background: "#fafbfd", borderRadius: 4, border: `1px solid ${T.borderSoft}` }}>
              <KV label="No. FPP" value={<code>{fppa.nofpp}</code>}/>
              <KV label="Tgl. FPPA" value={fppa.tglfppa}/>
              <KV label="Divisi" value={fppa.divisi}/>
              <KV label="Vendor / Penerima" value={fppa.vendor}/>
              <KV label="Submit Day" value={fppa.submitDay}/>
              <KV label="Submit Hour" value={`${fppa.submitHour}:00`}/>
            </div>
            <div style={{ marginTop: 10 }}>
              <KV label="Keperluan" value={fppa.keperluan}/>
            </div>
            <div style={{ marginTop: 14, padding: 14, background: T.navy, color: "#fff", borderRadius: 4 }}>
              <div style={{ fontSize: 10, color: T.gold, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>Jumlah Pencairan</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: T.gold, fontFamily: "'JetBrains Mono', monospace" }}>{fmtRp(fppa.jumlah)}</div>
              <div style={{ fontSize: 11, color: "#a8b3c7", marginTop: 4 }}>
                Status: <span style={{ color: fppa.status === "PAID" ? "#5ce0a4" : T.gold, fontWeight: 600 }}>{fppa.status}</span>
              </div>
            </div>
          </div>

          {/* Risk factors */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10.5, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Faktor Anomali</div>
            {fppa.riskFactors.length === 0 ? (
              <div style={{ padding: 16, background: "#eaf5ee", color: T.ok, borderRadius: 4, fontSize: 12 }}>
                <CheckCircle2 size={14} style={{ display: "inline", marginRight: 6, verticalAlign: "middle" }}/>
                Tidak ada faktor anomali terdeteksi
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {fppa.riskFactors.map((f, i) => (
                  <div key={i} style={{
                    padding: "10px 14px", border: `1px solid ${f.c}33`,
                    background: f.c + "0d", borderLeft: `4px solid ${f.c}`,
                    borderRadius: 4, display: "flex", alignItems: "center", gap: 12,
                  }}>
                    <AlertCircle size={16} color={f.c}/>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: T.navy }}>{f.k}</div>
                      <div style={{ fontSize: 11, color: T.mute, fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{f.v}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Statistical context */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10.5, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Konteks Statistik</div>
            <div style={{ padding: 14, background: "#fafbfd", borderRadius: 4, border: `1px solid ${T.borderSoft}` }}>
              <div style={{ fontSize: 11.5, marginBottom: 8 }}>Posisi terhadap baseline divisi <strong>{fppa.divisi}</strong>:</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <Stat label="Mean Divisi" value={fmtRpShort(fppa.divMean)}/>
                <Stat label="Stdev Divisi" value={fmtRpShort(fppa.divStdev)}/>
                <Stat label="Z-Score" value={`${fppa.zScore > 0 ? "+" : ""}${fppa.zScore.toFixed(2)}σ`}
                  accent={Math.abs(fppa.zScore) > 2 ? T.critical : Math.abs(fppa.zScore) > 1 ? T.high : T.mute}/>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-warning" onClick={() => { setMemoFor(fppa); onClose(); }}>
              <Sparkles size={12}/> Generate Memo Audit (RAQIB)
            </button>
            <button className="btn btn-default"><FileSearch size={12}/> Audit Trail</button>
            <button className="btn btn-default"><Download size={12}/> Export</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const KV = ({ label, value }) => (
  <div>
    <div style={{ fontSize: 9.5, color: T.mute, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 12.5, color: T.ink }}>{value}</div>
  </div>
);

// ===== MEMO MODAL (RAQIB AI generated) =====
function MemoModal({ fppa, onClose }) {
  const [memo, setMemo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const h = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  useEffect(() => {
    const generate = async () => {
      setLoading(true);
      setError(null);
      const prompt = `Sebagai Komite Audit BPKH, buatkan draft Memo Audit Internal singkat (1-2 halaman) dalam Bahasa Indonesia formal terkait FPPA berikut yang terdeteksi anomali:

FPPA: ${fppa.id}
No. FPP: ${fppa.nofpp}
Tanggal: ${fppa.tglfppa}
Divisi: ${fppa.divisi}
Vendor/Penerima: ${fppa.vendor}
Keperluan: ${fppa.keperluan}
Jumlah: ${fmtRp(fppa.jumlah)}
Status: ${fppa.status}
Submit: ${fppa.submitDay} pukul ${fppa.submitHour}:00

ANALISIS STATISTIK:
- Risk Score: ${fppa.riskScore}/100 (${severityOf(fppa.riskScore).label})
- Z-Score divisi: ${fppa.zScore.toFixed(2)}σ (mean ${fmtRpShort(fppa.divMean)}, stdev ${fmtRpShort(fppa.divStdev)})
- Faktor anomali terdeteksi:
${fppa.riskFactors.map(f => `  • ${f.k}: ${f.v}`).join("\n")}

Format memo:
1. Header (Kepada, Dari, Perihal, Tanggal)
2. Latar Belakang (1 paragraf)
3. Temuan Anomali (bullet points dengan angka konkret)
4. Analisis & Implikasi Risiko (2-3 paragraf)
5. Rekomendasi Tindak Lanjut (numbered list, actionable)
6. Penutup

Gunakan tone profesional Komite Audit. Sebutkan referensi tata kelola seperti UU 34/2014 atau ISO 37001 bila relevan. Maksimal 600 kata.`;

      try {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1500,
            messages: [{ role: "user", content: prompt }],
          }),
        });
        const data = await res.json();
        const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim();
        setMemo(text || "Tidak dapat menghasilkan memo.");
      } catch (e) {
        setError("Gagal menghubungi layanan AI. Silakan coba lagi.");
      } finally {
        setLoading(false);
      }
    };
    generate();
  }, [fppa, onClose]);

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(11,22,34,0.6)",
      zIndex: 110, display: "grid", placeItems: "center", padding: 24,
    }}>
      <div onClick={e => e.stopPropagation()} className="fadeIn" style={{
        background: "#fff", maxWidth: 760, width: "100%", maxHeight: "90vh",
        overflowY: "auto", borderRadius: 6,
      }}>
        <div style={{ background: T.navy, color: "#fff", padding: "16px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Sparkles size={16} color={T.gold}/>
            <div>
              <div style={{ fontSize: 10, color: T.gold, letterSpacing: 1, textTransform: "uppercase", fontWeight: 600 }}>RAQIB Auto-Generated Memo</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Memo Audit Internal · {fppa.id}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#cdd5e3", cursor: "pointer" }}><X size={18}/></button>
        </div>
        <div style={{ padding: "24px 32px" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <Loader2 size={28} color={T.gold} style={{ animation: "spin 1s linear infinite", marginBottom: 12 }}/>
              <div style={{ fontSize: 13, color: T.mute }}>RAQIB sedang menyusun memo audit…</div>
              <div style={{ fontSize: 11, color: T.light, marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>
                Menganalisis {fppa.riskFactors.length} faktor anomali · {fppa.id}
              </div>
            </div>
          ) : error ? (
            <div style={{ padding: 16, background: "#fdecea", color: T.critical, borderRadius: 4 }}>{error}</div>
          ) : (
            <>
              <div style={{
                fontFamily: "'Inter', sans-serif", fontSize: 13, lineHeight: 1.8,
                color: T.ink, whiteSpace: "pre-wrap",
              }}>{memo}</div>
              <div style={{ marginTop: 24, paddingTop: 18, borderTop: `1px solid ${T.borderSoft}`, display: "flex", gap: 8 }}>
                <button className="btn btn-warning" onClick={() => navigator.clipboard?.writeText(memo)}>
                  <Download size={12}/> Copy ke Clipboard
                </button>
                <button className="btn btn-default" onClick={onClose}>Tutup</button>
                <div style={{ flex: 1, fontSize: 10.5, color: T.mute, alignSelf: "center", textAlign: "right", fontStyle: "italic" }}>
                  Draft auto-generated · Wajib direview Komite Audit sebelum diterbitkan
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== AI AGENT =====
function AIAgent({ engine, flagged }) {
  const [msgs, setMsgs] = useState([
    { role: "ai", text: "Assalamu'alaikum, Bapak Sopian. Saya **RAQIB** dengan modul forensic analytics aktif. Saya memiliki visibilitas penuh atas hasil 6 detector engine: Benford's Law, Z-score outlier, round-number bias, split transactions, velocity, dan vendor concentration. Apa yang dapat saya bantu?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading]);

  const send = async (text) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setMsgs(m => [...m, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    const top10 = flagged.slice(0, 10);
    const ctx = `Anda adalah RAQIB, asisten forensic analytics untuk Komite Audit BPKH dalam aplikasi FALAH-Watch.

HASIL ENGINE DETECTOR (snapshot terkini):
- Total FPPA dianalisis: ${engine.all.length}
- Total terdeteksi anomali: ${flagged.length} (${(flagged.length/engine.all.length*100).toFixed(1)}%)
- Kritis (skor ≥ 60): ${flagged.filter(f => f.riskScore >= 60).length}
- Tinggi (40-59): ${flagged.filter(f => f.riskScore >= 40 && f.riskScore < 60).length}

BENFORD'S LAW:
- MAD: ${engine.benford.mad.toFixed(2)} (${engine.benford.mad < 1.5 ? "compliant" : engine.benford.mad < 2.5 ? "marginal" : "suspicious"})
- Chi-square: ${engine.benford.chiSq.toFixed(1)}
- Sample: ${engine.benford.total} transaksi

SPLIT TRANSACTIONS: ${engine.splits.length} cluster terdeteksi
${engine.splits.slice(0,3).map(s => `  • ${s.vendor} (${s.divisi}): ${s.items.length} FPPA, total ${fmtRp(s.total)}`).join("\n")}

TOP 10 FLAGGED FPPA:
${top10.map(f => `${f.id} | ${f.divisi} | ${fmtRp(f.jumlah)} | Skor ${f.riskScore} | ${f.riskFactors.map(x => x.k).join(", ")}`).join("\n")}

VENDOR CONCENTRATION TINGGI (>5%):
${engine.vendorConc.filter(v => v.pctOfSpend > 5).map(v => `${v.vendor}: ${v.pctOfSpend.toFixed(1)}% (${v.count} FPPA, ${v.divisiCount} divisi)`).join("\n") || "(tidak ada)"}

Jawab dalam Bahasa Indonesia profesional, ringkas (max 4 paragraf), gunakan kode FPPA yang spesifik. Format markdown ringan (**bold**, list dengan -). Fokus pada actionable insight untuk Komite Audit.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1200,
          system: ctx,
          messages: [...msgs.map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text })),
                     { role: "user", content: q }],
        }),
      });
      const data = await res.json();
      const reply = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim()
                  || "Maaf, saya tidak dapat memproses respons saat ini.";
      setMsgs(m => [...m, { role: "ai", text: reply }]);
    } catch {
      setMsgs(m => [...m, { role: "ai", text: "Maaf, terjadi kendala koneksi ke layanan AI." }]);
    } finally { setLoading(false); }
  };

  const quickQ = [
    "Apa 3 FPPA paling kritis dan mengapa?",
    "Jelaskan hasil Benford's Law analysis",
    "Vendor mana yang paling perlu diaudit?",
    "Buat ringkasan eksekutif untuk Dewan Pengawas",
    "Pola split transaction yang paling mencurigakan?",
  ];

  return (
    <div className="fadeIn" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>
      <div className="panel" style={{ display: "flex", flexDirection: "column", height: 640 }}>
        <div className="panel-hdr">
          <h2 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 9, height: 9, background: T.ok, borderRadius: "50%", animation: "pulse 1.8s infinite" }}/>
            RAQIB · Forensic Analytics Agent
          </h2>
          <span style={{ fontSize: 10, color: T.mute }}>Powered by Claude Sonnet 4</span>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 18px", background: "#fafbfd" }}>
          {msgs.map((m, i) => <Bubble key={i} m={m}/>)}
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: T.mute, fontSize: 12, padding: "8px 0" }}>
              <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }}/> RAQIB sedang menganalisis data forensik…
            </div>
          )}
          <div ref={endRef}/>
        </div>
        <div style={{ padding: 12, borderTop: `1px solid ${T.border}`, background: "#fff", display: "flex", gap: 8 }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Tanyakan tentang anomali, FPPA spesifik, atau minta analisis…"
            rows={1}
            style={{
              flex: 1, padding: "8px 12px", border: `1px solid ${T.border}`, borderRadius: 4,
              fontSize: 12.5, fontFamily: "inherit", outline: "none", resize: "none", maxHeight: 100,
            }}
          />
          <button className="btn btn-primary" onClick={() => send()} disabled={loading || !input.trim()}>
            <Send size={12}/>
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="panel">
          <div className="panel-hdr"><h2>Engine Insights</h2></div>
          <div className="panel-content" style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FlaskConical size={13} color={T.benford}/>
              <span>Benford MAD <code>{engine.benford.mad.toFixed(2)}</code></span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ScanSearch size={13} color={T.zscore}/>
              <span>{engine.all.filter(f => Math.abs(f.zScore) > 2).length} outlier statistik (|Z|{">"}2)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <GitBranch size={13} color={T.split}/>
              <span>{engine.splits.length} cluster split transaction</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Building2 size={13} color={T.vendor}/>
              <span>{engine.highConcVendors.size} vendor konsentrasi tinggi</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-hdr"><h2>Pertanyaan Cepat</h2></div>
          <div className="panel-content" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {quickQ.map((s, i) => (
              <button key={i} onClick={() => send(s)} style={{
                textAlign: "left", padding: "8px 11px", background: "#fff",
                border: `1px solid ${T.border}`, borderRadius: 3,
                fontSize: 11.5, color: T.ink, cursor: "pointer",
                fontFamily: "inherit", transition: "all 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "#fff8e8"; e.currentTarget.style.borderColor = T.gold; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = T.border; }}
              >{s}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Bubble({ m }) {
  const isAi = m.role === "ai";
  return (
    <div className="fadeIn" style={{ display: "flex", gap: 10, marginBottom: 14, flexDirection: isAi ? "row" : "row-reverse" }}>
      <div style={{
        width: 28, height: 28, flexShrink: 0, borderRadius: "50%",
        background: isAi ? T.navy : T.gold, color: isAi ? T.gold : T.navy,
        display: "grid", placeItems: "center", fontWeight: 700, fontSize: 10,
      }}>{isAi ? <Bot size={14}/> : "SH"}</div>
      <div style={{
        maxWidth: "78%", background: isAi ? "#fff" : T.navy, color: isAi ? T.ink : "#fff",
        padding: "10px 14px", borderRadius: 6,
        border: isAi ? `1px solid ${T.border}` : "none",
        fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap",
      }}>{renderMD(m.text)}</div>
    </div>
  );
}

function renderMD(text) {
  return text.split("\n").map((ln, i) => {
    let content = ln, isList = false;
    if (ln.trim().startsWith("- ")) { content = ln.replace(/^(\s*)- /, "$1• "); isList = true; }
    const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, j) => {
      if (p.startsWith("**") && p.endsWith("**")) return <strong key={j} style={{ fontWeight: 700 }}>{p.slice(2, -2)}</strong>;
      if (p.startsWith("`") && p.endsWith("`")) return <code key={j} style={{ fontSize: 11, background: "#eef1f7", padding: "1px 5px", borderRadius: 3 }}>{p.slice(1, -1)}</code>;
      return <React.Fragment key={j}>{p}</React.Fragment>;
    });
    return <div key={i} style={{ marginBottom: ln.trim() === "" ? 6 : 2, paddingLeft: isList ? 8 : 0 }}>{parts}</div>;
  });
}
