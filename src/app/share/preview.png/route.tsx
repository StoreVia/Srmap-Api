import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { preview } from "@/config/metadata";

export const dynamic = "force-static";

export async function GET() {
  const logo = await readFile(join(process.cwd(), "public/icons/192x192.png"));
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#070b13",
        backgroundImage: "radial-gradient(ellipse at center, #1c3356, #070b13)",
      }}
    >
      <img src={`data:image/png;base64,${logo.toString("base64")}`} width={108} height={108} alt="SRMAPI" />
    </div>,
    preview,
  );
}
