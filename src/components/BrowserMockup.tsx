import { theme } from "../brand/theme";

/**
 * Παράθυρο browser για "αναπαράσταση" ιστοσελίδων.
 * Βάλε μέσα ό,τι θέλεις να δείξεις (wireframes, screenshots, animations).
 */
export const BrowserMockup: React.FC<{
  url?: string;
  width?: number;
  height?: number;
  children?: React.ReactNode;
}> = ({ url = "valpum.gr", width = 900, height = 1100, children }) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 32,
        overflow: "hidden",
        background: "#FFFFFF",
        boxShadow: "0 40px 120px rgba(0,0,0,0.55)",
        display: "flex",
        flexDirection: "column",
        fontFamily: theme.fontFamily,
      }}
    >
      <div
        style={{
          height: 80,
          background: "#E9EDF3",
          display: "flex",
          alignItems: "center",
          padding: "0 28px",
          gap: 14,
        }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div
            key={c}
            style={{ width: 22, height: 22, borderRadius: 11, background: c }}
          />
        ))}
        <div
          style={{
            marginLeft: 20,
            flex: 1,
            height: 46,
            borderRadius: 23,
            background: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            padding: "0 24px",
            fontSize: 26,
            color: "#475569",
          }}
        >
          🔒 {url}
        </div>
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
};
