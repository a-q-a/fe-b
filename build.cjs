// node build.cjs で配布用の単一 HTML と検証を更新する。
const fs = require("node:fs");
const vm = require("node:vm");
const read = (file) => fs.readFileSync(__dirname + "/" + file, "utf8");
const scripts = [];
const output = read("index.html")
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () => "<style>\n" + read("style.css") + "\n</style>",
  )
  .replace(/<script src="([a-z]+\.js)"><\/script>/g, (_, file) => {
    const js = read(file);
    new vm.Script(js, { filename: file });
    scripts.push(js);
    return "<script>\n" + js + "\n</script>";
  });
vm.runInNewContext(scripts.slice(0, -1).join("\n") + "\n" + read("test.js"), {
  console,
});
fs.writeFileSync(__dirname + "/fe-b.html", output);
console.log("fe-b.html", Buffer.byteLength(output), "bytes");
