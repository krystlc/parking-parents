import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import { SHARE_IMAGE_SIZE } from "./share-image-size.ts";

const read = (path: string) => readFile(join(process.cwd(), path));
const font = (weight: 400 | 700) =>
  read(`node_modules/@fontsource/geist/files/geist-latin-${weight}-normal.woff`);

const [regular, bold, logo] = await Promise.all([font(400), font(700), read("public/logo.png")]);
const logoUrl = `data:image/png;base64,${logo.toString("base64")}`;

/** A PNG with the logo, the title and the description. */
export async function renderShareImage({ title, description }: { title: string; description: string }) {
  const svg = await satori(
    <div
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        padding: "40px 60px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        fontFamily: "Geist",
        color: "#0f172b",
        backgroundColor: "white",
        backgroundImage:
          "radial-gradient(circle at 100% 100%, rgba(34, 197, 94, 0.15), rgba(34, 197, 94, 0)), radial-gradient(circle at 0% 0%, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0))",
      }}
    >
      <img src={logoUrl} width={96} height={96} />
      <div
        style={{
          marginTop: 28,
          maxWidth: 1000,
          fontSize: title.length > 50 ? 60 : 72,
          fontWeight: 700,
          lineHeight: 1.2,
          textWrap: "balance",
        }}
      >
        {title}
      </div>
      <div style={{ marginTop: 24, maxWidth: 900, fontSize: 30, lineHeight: 1.5, opacity: 0.7 }}>{description}</div>
    </div>,
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        { name: "Geist", data: regular, weight: 400 },
        { name: "Geist", data: bold, weight: 700 },
      ],
    },
  );
  return sharp(Buffer.from(svg)).png().toBuffer();
}
