const paths = {
  book: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  target: "M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 9-9m-4 0v4h4",
  chart: "M4 19V10h3v9zm7 0V4h3v15zm7 0v-7h3v7z",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01",
  moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
  menu: "M3 6h18M3 12h18M3 18h18",
  x: "M5 5l14 14M5 19 19 5",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  queue: "M2 7h5v10H2zm8 0h5v10h-5zm8 0h4v10h-4z",
  rank: "M4 6h9M4 12h7M4 18h4M18 20V4m-4 4 4-4 4 4",
  tree: "M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4M5 16v-4h14v4",
  link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
  hash: "M10 3 6 21M18 3l-4 18M3 9h18M2 15h18",
  binary: "M9 4 3 12l6 8m6-16 6 8-6 8M12 4v16",
  sort: "M3 6h11M3 12h8M3 18h5M18 4v16m-4-4 4 4 4-4",
  insert: "M3 7h7v12H3zM14 7h7v12h-7zM12 2v10m-3-3 3 3 3-3",
  split: "M12 21V11L5 4M5 10V4h6m1 7 7-7m-6 0h6v6",
  merge: "M4 21v-5l8-8m8 13v-5l-8-8V2m-5 5 5-5 5 5",
  repeat:
    "M20 6H7a4 4 0 0 0-4 4v3m14-10 3 3-3 3M4 18h13a4 4 0 0 0 4-4v-3M7 21l-3-3 3-3",
  path: "M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0h10a3 3 0 1 1 0 6H6a3 3 0 1 0 0 6h10m6 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  network:
    "M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 7l6 1M7 9l1 6m3 1 5-5",
  bits: "M4 5h6v14H4zm11 3 3-3v14m-3 0h6",
  down: "M6 9l6 6 6-6",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  save: "M6 3h12v18l-6-4-6 4z",
  check: "M4 12l5 5L20 6",
  code: "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  light: "M9 21h6m-6-4c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8z",
  play: "M6 4v16l14-8z",
  pause: "M6 5h4v14H6zm8 0h4v14h-4z",
  prev: "M6 5v14m12-14L9 12l9 7z",
  next: "M18 5v14M6 5l9 7-9 7z",
  reset: "M3 4v6h6M4 10a8 8 0 1 1 1 8",
  monitor: "M3 4h18v13H3zm9 13v4m-4 0h8",
  table: "M3 4h18v16H3zM3 10h18M3 15h18M9 10v10",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
  shuffle:
    "M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-4m4-5q2-3 4-3h3m-3-3 3 3-3 3",
  expand: "M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",
  pencil: "M4 16 16 4l4 4L8 20H4zm10-10 4 4",
};
function ico(k, w = 18, fill = false) {
  return (
    '<svg aria-hidden="true" width="' +
    w +
    '" height="' +
    w +
    '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (fill ? "currentColor" : "none") +
    '"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
const logo =
  '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path fill="#214bca" d="M1 24l17-9 17 9-17 10z"/><path fill="#5484ff" stroke="var(--card)" stroke-width="1.6" d="M1 17l17-9 17 9-17 10z"/><path fill="#275ff6" stroke="var(--card)" stroke-width="1.6" d="M1 10l17-9 17 9-17 10z"/><path fill="#99dcff" d="M10 10l8-4 8 4-8 4z"/></svg>';
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function codeView(lines, active = 0) {
  return (
    '<div class="program">' +
    lines
      .map(
        (s, i) =>
          '<div class="line ' +
          (active === i + 1 ? "lit" : "") +
          '"><span>' +
          (i + 1) +
          "</span><code>" +
          esc(s)
            .replace(
              /(while|endwhile|for|endfor|endif|if|elseif|else|return|break|AND|OR|min|mod)\b/g,
              "<b>$1</b>",
            )
            .replace(/【　？　】/g, "<mark>$&</mark>") +
          "</code></div>",
      )
      .join("") +
    "</div>"
  );
}
function diagram(t, f) {
  const graph = t.kind === "graph",
    pos = graph
      ? [
          [10, 50],
          [38, 15],
          [38, 85],
          [65, 50],
          [91, 50],
        ]
      : [
          [50, 15],
          [29, 50],
          [71, 50],
          [15, 85],
          [42, 85],
          [58, 85],
          [85, 85],
        ];
  let edges = graph
    ? t.config.edges
    : [
        [0, 1],
        [0, 2],
        [1, 3],
        [1, 4],
        [2, 5],
        [2, 6],
      ];
  const lines = edges
    .map(
      ([u, v]) =>
        '<line class="' +
        (f.hot.includes(u) && f.hot.includes(v) ? "on" : "") +
        '" x1="' +
        pos[u][0] +
        '%" y1="' +
        pos[u][1] +
        '%" x2="' +
        pos[v][0] +
        '%" y2="' +
        pos[v][1] +
        '%"/>',
    )
    .join("");
  return (
    '<div class="treebox"><svg width="100%" height="100%">' +
    lines +
    "</svg>" +
    pos
      .map(
        ([x, y], j) =>
          '<div class="node ' +
          tone(f, j) +
          '" style="left:' +
          x +
          "%;top:" +
          y +
          '%" data-node="' +
          f.v[j] +
          '">' +
          f.v[j] +
          (t.kind === "heap" ? "<small>[" + (j + 1) + "]</small>" : "") +
          "</div>",
      )
      .join("") +
    (graph
      ? edges
          .map(
            ([u, v, w]) =>
              '<span class="weight" style="left:' +
              (pos[u][0] + pos[v][0]) / 2 +
              "%;top:" +
              (pos[u][1] + pos[v][1]) / 2 +
              '%">' +
              w +
              "</span>",
          )
          .join("")
      : "") +
    "</div>"
  );
}
function tone(f, j) {
  if (f.hot[0] === j) return "focus";
  if (f.hot.includes(j)) return "peer";
  if (f.done?.includes(j) || j < f.prefix || j >= f.fixed) return "done";
  if (
    f.skip === j ||
    (f.bounds && (j + 1 < f.bounds[0] || j + 1 > f.bounds[1]))
  )
    return "dim";
  return "";
}
function cells(t, f, arr = f.v, cls = "", indices = true) {
  return (
    '<div class="cells ' +
    cls +
    '">' +
    arr
      .map(
        (v, i) =>
          '<div class="unit ' +
          tone(f, i) +
          '"><strong>' +
          (v ?? "") +
          "</strong>" +
          (indices
            ? "<small>" + (t.config.zero ? i : i + 1) + "</small>"
            : "") +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}
function draw(t, f) {
  let out = "",
    a = f.v;
  switch (t.kind) {
    case "heap":
      out =
        diagram(t, f) +
        '<div class="heaprow"><b>H</b>' +
        cells(t, f) +
        "</div>";
      break;
    case "nodes":
    case "graph":
      out = diagram(t, f);
      break;
    case "bars":
      out =
        '<div class="bars">' +
        a
          .map(
            (v, i) =>
              '<div class="column ' +
              tone(f, i) +
              '"><b>' +
              (v ?? "空") +
              '</b><i data-node="' +
              v +
              '" style="height:' +
              Math.round(((v || 0) * 136) / Math.max(...a)) +
              'px"></i><small>' +
              (t.id === "gcd" ? "ab"[i] : i + 1) +
              "</small></div>",
          )
          .join("") +
        "</div>";
      break;
    case "stack":
      out =
        '<div class="stack">' +
        a
          .map((v, i) => '<b class="' + tone(f, i) + '">' + v + "</b>")
          .join("") +
        "</div>";
      break;
    case "queue":
      out =
        '<div class="flow">先頭' +
        cells(t, f, a, "queue", false) +
        "末尾</div>";
      break;
    case "list":
      out =
        '<div class="links">' +
        a
          .map(
            (v, i) =>
              (i ? ico("arrow", 17) : "") +
              '<b class="' +
              tone(f, i) +
              '">' +
              v +
              "</b>",
          )
          .join("") +
        "</div>";
      break;
    case "bits":
      out =
        cells(t, f, a, "", false) +
        '<div class="sub">出力 r</div>' +
        cells(t, { hot: [] }, f.output.split(""), "", false);
      break;
    default:
      out = cells(t, f);
      if (f.word)
        out +=
          '<div class="pattern" style="--n:' +
          a.length +
          '">' +
          f.word
            .split("")
            .map(
              (v, j) =>
                '<b class="' +
                (j < f.match ? "done" : "") +
                '" style="grid-column:' +
                (f.offset + j + 1) +
                '">' +
                v +
                "</b>",
            )
            .join("") +
          "</div>";
  }
  return (
    '<div class="canvas view-' +
    t.kind +
    '" role="img" aria-label="' +
    esc(t.label + " " + a.join("、") + " " + f.text) +
    '">' +
    out +
    (f.aux ? '<div class="aux">' + f.aux + "</div>" : "") +
    (f.other ? '<div class="aux">' + f.other + "</div>" : "") +
    "</div>"
  );
}
const printer = `<svg class="printer" viewBox="0 0 215 140" aria-hidden="true">
<ellipse cx="110" cy="121" rx="90" ry="10" fill="#acc8ff" opacity=".29"/>
<path d="M20 24h10m-5-5v10m154 8h14m-7-7v14M10 87h8m-4-4v8" stroke="#80aaff" stroke-width="2.8" stroke-linecap="round"/>
<g stroke="#2756be" stroke-width="2" stroke-linejoin="round">
<path fill="#759cf0" d="M48 18l15-9h105l-12 9zm108 0 12-9v97l-12 9z"/>
<path fill="#d3e4ff" fill-rule="evenodd" d="M48 18h108v96H48zm12 10v74h84V28z"/>
<path fill="#8eb1fe" d="M60 28h10v74H60zM60 46h84v7H60z"/>
<path fill="#96c2ff" d="M41 101l17-10h105l-12 10z"/>
<path fill="#4782fc" d="M41 101h110v20H41z"/><path fill="#245bc9" d="M151 101l12-10v20l-12 10z"/>
<rect x="52" y="106" width="31" height="9" rx="2" fill="#c9f6ff"/><circle cx="140" cy="111" r="4" fill="#fff"/>
<path fill="#fdb04a" stroke="#c8791d" d="M80 96V84l7-5h10V68h13v11h10l6 5v12z"/>
<path d="M104 43C104 3 173-5 178 48" fill="none"/>
<path fill="#275cf0" d="M89 39h29v20H89z"/><circle cx="104" cy="49" r="6" fill="#cce2ff"/>
<path fill="#ffc572" d="M98 59h12l-4 7h-5z"/>
<path fill="#86afff" d="M167 52h14v31h-14z"/><ellipse cx="181" cy="67" rx="10" ry="18" fill="#d7e6ff"/><ellipse cx="181" cy="67" rx="4" ry="8" fill="#5e8eee"/>
</g></svg>`;
