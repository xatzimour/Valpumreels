import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { BrowserMockup } from "../../../components/BrowserMockup";
import { Cursor } from "../../../components/Cursor";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";

const SERVICES = [
  { name: "Κούρεμα", price: "15€" },
  { name: "Βαφή", price: "35€" },
  { name: "Χτένισμα", price: "20€" },
];

export const Visit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const servicesAt = useWordFrame("υπηρεσίες", 70);
  const pricesAt = useWordFrame("τιμές", 95);
  const bookAt = useWordFrame("ραντεβού", 140);

  const page = spring({ frame, fps, config: { damping: 200 } });
  const btn = spring({
    frame: frame - bookAt + 20,
    fps,
    config: { damping: 200 },
  });
  const pressed = frame >= bookAt && frame < bookAt + 6;
  const booked = spring({
    frame: frame - bookAt - 6,
    fps,
    config: { damping: 12 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: theme.stageOffset,
      }}
    >
      <div style={{ position: "relative", opacity: page }}>
        <BrowserMockup url="studiohair.gr">
          <div
            style={{
              padding: 50,
              fontFamily: theme.fontFamily,
              color: "#0F172A",
            }}
          >
            <div style={{ fontSize: 56, fontWeight: 800 }}>Studio Hair</div>
            <div style={{ fontSize: 30, color: "#64748B", marginTop: 10 }}>
              Κομμωτήριο · Αθήνα
            </div>
            {SERVICES.map((s, i) => {
              const p = spring({
                frame: frame - servicesAt - i * 5,
                fps,
                config: { damping: 200 },
              });
              const price = spring({
                frame: frame - pricesAt - i * 4,
                fps,
                config: { damping: 200 },
              });
              return (
                <div
                  key={s.name}
                  style={{
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
                    fontSize: 34,
                    padding: "24px 0",
                    borderBottom: "2px solid #E2E8F0",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>{s.name}</span>
                  <span
                    style={{
                      opacity: price,
                      fontWeight: 800,
                      color: theme.colors.bg,
                      transform: `scale(${interpolate(price, [0, 1], [1.4, 1])})`,
                    }}
                  >
                    {s.price}
                  </span>
                </div>
              );
            })}
            <div
              style={{
                marginTop: 50,
                opacity: btn,
                background: theme.colors.primary,
                color: theme.colors.onPrimary,
                fontSize: 38,
                fontWeight: 800,
                textAlign: "center",
                padding: "30px 0",
                borderRadius: 20,
                transform: `scale(${pressed ? 0.96 : 1})`,
              }}
            >
              Κλείσε ραντεβού
            </div>
            <div
              style={{
                marginTop: 36,
                textAlign: "center",
                fontSize: 38,
                fontWeight: 800,
                color: theme.colors.success,
                opacity: booked,
              }}
            >
              ✓ Το ραντεβού κλείστηκε
            </div>
          </div>
        </BrowserMockup>
        <Cursor
          path={[
            { x: 820, y: 1050, at: 0 },
            { x: 700, y: 400, at: Math.max(1, servicesAt) },
            { x: 450, y: 800, at: Math.max(2, bookAt), click: true },
          ]}
        />
      </div>
      {SERVICES.map((s, i) => (
        <Sfx key={s.name} name="tick" at={servicesAt + i * 5} />
      ))}
      {SERVICES.map((s, i) => (
        <Sfx
          key={`p${s.name}`}
          name="tick"
          at={pricesAt + i * 4}
          volume={0.7}
        />
      ))}
      <Sfx name="success" at={bookAt + 6} />
    </AbsoluteFill>
  );
};
