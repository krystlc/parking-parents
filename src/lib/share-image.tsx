import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import { SHARE_IMAGE_SIZE } from "./share-image-size.ts";

const read = (path: string) => readFile(join(process.cwd(), path));
const font = (name: "lato" | "cormorant", weight: 400 | 600) =>
  read(`node_modules/@fontsource/${name}/files/${name}-latin-${weight}-normal.woff`);

const [lato, cormorant, logo] = await Promise.all([font("lato", 400), font("cormorant", 600), read("public/logo.png")]);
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
        fontFamily: "Lato",
        color: "#22191b",
        backgroundColor: "#fff8f8",
        backgroundImage:
          "radial-gradient(circle at 100% 100%, rgba(226, 115, 150, 0.15), rgba(226, 115, 150, 0)), radial-gradient(circle at 0% 0%, rgba(226, 115, 150, 0.1), rgba(226, 115, 150, 0))",
      }}
    >
      <img src={logoUrl} width={96} height={96} />
      <div
        style={{
          marginTop: 28,
          maxWidth: 1000,
          fontSize: title.length > 50 ? 60 : 72,
          fontFamily: "Cormorant",
          fontWeight: 600,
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
        { name: "Lato", data: lato, weight: 400 },
        { name: "Cormorant", data: cormorant, weight: 600 },
      ],
    },
  );
  return sharp(Buffer.from(svg)).png().toBuffer();
}
