const fs = require("fs");
const js = require("esbuild").buildSync({
  entryPoints: [process.argv[3] || "preview.tsx"],
  bundle: true,
  minify: true,
  write: false,
  jsx: "automatic",
  tsconfigRaw: { compilerOptions: { jsx: "react-jsx" } },
}).outputFiles[0].text;
const css = fs
  .readFileSync("src/app/globals.css", "utf8")
  .replace(
    /url\(["']?\/([\w./-]+)["']?\)/g,
    (_, file) =>
      "url(data:" +
      (file.endsWith(".png")
        ? "image/png"
        : file.endsWith(".jpg")
          ? "image/jpeg"
          : "font/woff2") +
      ";base64," +
      fs.readFileSync("public/" + file).toString("base64") +
      ")",
  );
const licenses = fs
  .readdirSync("public/type")
  .filter((x) => x.endsWith(".txt"))
  .map((x) => fs.readFileSync("public/type/" + x, "utf8"))
  .join("\n");
fs.writeFileSync(
  process.argv[2] || "Compare.html",
  '<!doctype html><html lang="en"><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="frame-src &apos;none&apos;"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Thomaz Bonato • Macintosh</title><link rel="icon" href="data:image/x-icon;base64,' +
    fs.readFileSync("src/app/favicon.ico").toString("base64") +
    '"><style>' +
    css +
    "</style><!--" +
    licenses +
    '--><div id="app"></div><script>' +
    js.replace(/<\/script/gi, "<\\/script") +
    "</script></html>",
);
