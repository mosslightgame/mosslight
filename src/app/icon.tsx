import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d1110",
          borderRadius: "112px",
        }}
      >
        <div
          style={{
            width: "260px",
            height: "260px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle at 45% 40%, #d4a373 0%, #6b9080 58%, #1a221f 100%)",
            boxShadow: "0 0 80px rgba(107, 144, 128, 0.45)",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
