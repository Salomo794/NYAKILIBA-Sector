import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nyakiliba Sector",
    short_name: "Nyakiliba",
    description: "Official website of Nyakiliba Sector, Rwanda. Our better choice.",
    start_url: "/rw",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#d43f76",
    lang: "rw",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
