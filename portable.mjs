// Bundle the static build for players who want to open the tracker from disk.
import { readFileSync as read, writeFileSync as write } from "node:fs";
const dependencies = [
  "svelte/LICENSE.md",
  "@lucide/svelte/LICENSE",
  "zod/LICENSE",
  "@fontsource/barlow-condensed/LICENSE",
  "@fontsource/ibm-plex-sans/LICENSE",
]
  .map((path) => path + "\n" + read("node_modules/" + path, "utf8"))
  .join("\n\n");
const licenses = "AEGISCOM\n" + read("LICENSE", "utf8") +
  "\n\nStarNet WorldRenderer\n" + read("src/starnet/LICENSE", "utf8") + "\n\n" + dependencies;
write("dist/licenses.txt", licenses);
const html = read("dist/index.html", "utf8")
  .replace(
    /<script [^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, src) =>
      '<script type="module">' +
      read("dist/" + src, "utf8").replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/, (_, href) => {
    const css = read("dist/" + href, "utf8").replace(
      /url\(\.\/([\w.-]+)\)/g,
      (_, asset) => {
        const type = asset.endsWith(".webp")
          ? "image/webp"
          : "font/" + asset.split(".").pop();
        return (
          "url(data:" +
          type +
          ";base64," +
          read("dist/assets/" + asset).toString("base64") +
          ")"
        );
      },
    );
    return "<style>" + css + "</style>";
  });
write(
  "AEGISCOM.html",
  html + "\n<!-- " + licenses.replaceAll("--", "- -") + " -->",
);
