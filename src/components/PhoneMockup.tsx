/**
 * Κινητό για σκηνές "ο πελάτης ψάχνει από το κινητό".
 */
export const PhoneMockup: React.FC<{
  width?: number;
  children?: React.ReactNode;
}> = ({ width = 520, children }) => {
  const height = width * 2.05;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: width * 0.14,
        background: "#111827",
        padding: width * 0.035,
        boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: width * 0.11,
          background: "#FFFFFF",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: width * 0.03,
            left: "50%",
            transform: "translateX(-50%)",
            width: width * 0.3,
            height: width * 0.07,
            borderRadius: 999,
            background: "#111827",
            zIndex: 2,
          }}
        />
        {children}
      </div>
    </div>
  );
};
