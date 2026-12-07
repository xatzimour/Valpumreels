import { interpolate, useCurrentFrame } from "remotion";
import { theme } from "../../../brand/theme";
import { Spinner } from "../../../components/Spinner";

/** Οθόνες του κινητού του Νίκου (κοινές για τις σκηνές 02 και 03). */

export const RESTAURANTS = [
  { name: "Μεζεδοπωλείο Λιμάνι", url: "limani-mezedes.gr", rating: "4,7" },
  { name: "Γεύσεις του Κάμπου", url: "gefseis-kampou.gr", rating: "4,6" },
  { name: "Ταβέρνα Ο Θανάσης", url: "thanasis-taverna.gr", rating: "4,5" },
];

// θέσεις (μέσα στην οθόνη του κινητού) για τα «πατήματα»
export const RESULT_Y = [300, 500, 700];
export const BACK = { x: 52, y: 92 };

const ink = "#0F172A";
const muted = "#64748B";

export const ResultsScreen: React.FC<{ highlight?: number }> = ({
  highlight,
}) => (
  <div style={{ padding: "70px 26px 0", fontFamily: theme.fontFamily }}>
    <div
      style={{
        border: "3px solid #E2E8F0",
        borderRadius: 999,
        padding: "18px 26px",
        fontSize: 28,
        color: ink,
        display: "flex",
        gap: 12,
      }}
    >
      <span>🔍</span>
      <span>εστιατόριο κοντά μου</span>
    </div>
    <div
      style={{
        marginTop: 40,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {RESTAURANTS.map((r, i) => (
        <div
          key={r.name}
          style={{
            height: 180,
            borderRadius: 22,
            padding: "22px 24px",
            background: highlight === i ? "#F1F5F9" : "#FFFFFF",
            border: "2px solid #E2E8F0",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ fontSize: 22, color: muted }}>{r.url}</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#1D4ED8" }}>
            {r.name}
          </div>
          <div style={{ fontSize: 24, color: muted }}>
            <span style={{ color: "#F59E0B" }}>★</span> {r.rating} · Μενού ·
            Κράτηση
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Bar: React.FC<{ url: string; progress: number; color: string }> = ({
  url,
  progress,
  color,
}) => (
  <div style={{ padding: "64px 22px 0" }}>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: "#F1F5F9",
        borderRadius: 999,
        padding: "14px 22px",
        fontSize: 24,
        color: muted,
      }}
    >
      <span style={{ fontSize: 30, color: ink }}>‹</span>
      <span>{url}</span>
    </div>
    <div
      style={{
        marginTop: 10,
        height: 6,
        borderRadius: 3,
        background: "#E2E8F0",
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: "100%",
          borderRadius: 3,
          background: color,
        }}
      />
    </div>
  </div>
);

/** Σελίδα που «κολλάει»: μπάρα που σέρνεται, κύκλος φόρτωσης, χρονόμετρο. */
export const LoadingScreen: React.FC<{
  startFrame: number;
  offsetSeconds?: number;
}> = ({ startFrame, offsetSeconds = 0 }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, (frame - startFrame) / 30 + offsetSeconds);
  const progress = 38 * (1 - Math.exp(-t / 1.6));
  const timerColor = interpolate(t, [0, 3, 6], [0, 0.5, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        fontFamily: theme.fontFamily,
        height: "100%",
        position: "relative",
      }}
    >
      <Bar url={RESTAURANTS[0].url} progress={progress} color="#3B82F6" />
      <div
        style={{
          padding: "40px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {[100, 70, 90, 55].map((w, i) => (
          <div
            key={i}
            style={{
              height: i === 0 ? 200 : 28,
              width: `${w}%`,
              borderRadius: 14,
              background: "#F1F5F9",
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 560,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
        }}
      >
        <Spinner size={110} color="#94A3B8" track="#E2E8F0" />
        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
            color: timerColor > 0.5 ? theme.colors.danger : ink,
          }}
        >
          {t.toFixed(1).replace(".", ",")}″
        </div>
      </div>
    </div>
  );
};

/** Η σελίδα που ανοίγει αμέσως. */
export const MenuScreen: React.FC<{ appear: number }> = ({ appear }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - appear, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const items = [
    ["Χωριάτικη σαλάτα", "8,50 €"],
    ["Μπιφτέκια σχάρας", "11,00 €"],
    ["Γεμιστά", "9,50 €"],
    ["Γαλακτομπούρεκο", "5,00 €"],
  ];
  return (
    <div style={{ fontFamily: theme.fontFamily, height: "100%" }}>
      <Bar
        url={RESTAURANTS[1].url}
        progress={p * 100}
        color={theme.colors.success}
      />
      <div style={{ opacity: p }}>
        <div
          style={{
            margin: "24px 22px 0",
            height: 220,
            borderRadius: 22,
            background: "linear-gradient(135deg,#F59E0B,#B45309)",
            display: "flex",
            alignItems: "flex-end",
            padding: 24,
            fontSize: 40,
            fontWeight: 800,
            color: "#FFFFFF",
          }}
        >
          {RESTAURANTS[1].name}
        </div>
        <div
          style={{
            padding: "30px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 800, color: ink }}>Μενού</div>
          {items.map(([n, price]) => (
            <div
              key={n}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 28,
                color: ink,
                borderBottom: "2px solid #F1F5F9",
                paddingBottom: 14,
              }}
            >
              <span>{n}</span>
              <span style={{ fontWeight: 700 }}>{price}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
