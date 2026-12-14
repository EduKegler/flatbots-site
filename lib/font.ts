import { Rubik } from "next/font/google";

/** The game's display face, served from the site itself (next/font downloads it at build time). */
export const rubik = Rubik({ display: "swap", subsets: ["latin"], variable: "--font-rubik", weight: "800" });
