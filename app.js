const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const ids = Object.keys(catalog),
  storeKey = "aqa-fe-b-v1";
let db = {
    current: "heap",
    saved: [],
    log: [],
    steps: {},
    seen: [],
    dark: false,
  },
  volatile = false;
try {
  Object.assign(db, JSON.parse(localStorage.getItem(storeKey) || "{}"));
} catch {
  volatile = true;
}
if (!ids.includes(db.current)) db.current = "heap";
let page = "study",
  tab = 0,
  fold = new Set(),
  query = "",
  savedOnly = false,
  quiz = null,
  answer = null,
  series = null;
let translated = false,
  timer,
  player,
  position = 0,
  speed = 1,
  toastTimer,
  watch,
  modalPlayer = false;
function save() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(db));
  } catch {
    volatile = true;
  }
}
const button = (act, icon, title, cls = "", value = "", label = "") =>
  '<button type="button" data-act="' +
  act +
  '" data-val="' +
  value +
  '" class="' +
  cls +
  '" title="' +
  title +
  '" aria-label="' +
  title +
  '">' +
  (icon
    ? ico(icon, 18, ["play", "pause"].includes(icon) || cls.includes("saved"))
    : "") +
  label +
  "</button>";
function notice(s) {
  $("#toast").textContent = s;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2300);
}
function header() {
  document.documentElement.dataset.theme = db.dark ? "dark" : "light";
  $("#bar").innerHTML =
    button("menu", "menu", "メニュー", "icon menu") +
    '<button type="button" class="brand" aria-label="学習画面に戻る" data-act="home" title="学習画面に戻る">' +
    logo +
    '<span style="font-size:16px">動かして学ぶ科目B</span></button><nav>' +
    [
      ["study", "book", "学習"],
      ["practice", "target", "演習"],
      ["stats", "chart", "学習記録"],
    ]
      .map(([k, ic, s]) =>
        button("nav", ic, s, page === k ? "active" : "", k, s),
      )
      .join("") +
    '</nav><div class="tools"><a class="site-back" href="https://a-q-a.com/" aria-label="a-q-a.comのトップへ戻る">a-q-a.com ↗</a>' +
    button("help", "help", "使い方", "icon") +
    button(
      "theme",
      db.dark ? "sun" : "moon",
      db.dark ? "ライトモード" : "ダークモード",
      "icon",
    ) +
    "</div>";
}
function side() {
  $("#side").innerHTML =
    '<div class="find">' +
    ico("search") +
    '<input type="search" id="query" placeholder="アルゴリズムを検索" aria-label="アルゴリズムを検索"></div><div class="syllabus"></div><div class="sidebase"></div>';
  $("#query").value = query;
  $("#query").oninput = (e) => {
    query = e.target.value;
    outline();
  };
  outline();
}
function outline() {
  let q = query.toLowerCase().trim();
  $(".syllabus").innerHTML =
    groups
      .map((g, i) => {
        const list = Object.values(catalog).filter(
          (m) =>
            m.group === i &&
            (!savedOnly || db.saved.includes(m.id)) &&
            [g, m.name, m.en, m.scenario].join(" ").toLowerCase().includes(q),
        );
        if (!list.length) return "";
        const open = q || !fold.has(i);
        return (
          '<section><button class="group" data-act="fold" data-val="' +
          i +
          '" aria-expanded="' +
          !!open +
          '">' +
          g +
          ico(open ? "down" : "right", 15) +
          "</button>" +
          (open
            ? list
                .map(
                  (m) =>
                    '<button class="topic ' +
                    (db.current === m.id && page === "study"
                      ? "selected"
                      : "") +
                    '" data-act="lesson" data-val="' +
                    m.id +
                    '">' +
                    ico(m.icon, 17) +
                    "<span>" +
                    m.name +
                    "</span>" +
                    (db.saved.includes(m.id)
                      ? ico("save", 14, true)
                      : db.seen.includes(m.id)
                        ? ico("check", 15)
                        : "") +
                    "</button>",
                )
                .join("")
            : "") +
          "</section>"
        );
      })
      .join("") ||
    '<p class="empty">' +
      (savedOnly
        ? "該当する保存済み単元はありません"
        : "該当する単元はありません") +
      "</p>";
  $(".sidebase").innerHTML =
    button(
      "savedOnly",
      "save",
      "保存済みで絞り込み",
      savedOnly ? "saved" : "",
      "",
      savedOnly ? "すべて表示" : "保存した単元",
    ) +
    '<div class="progresslabel">学習の進み具合<b>' +
    db.seen.length +
    " / " +
    ids.length +
    '</b></div><div class="meter"><i style="width:' +
    (100 * db.seen.length) / ids.length +
    '%"></i></div>';
}
function stop() {
  clearInterval(timer);
  timer = null;
}
function route(newPage) {
  stop();
  clearInterval(watch);
  page = newPage;
  document.body.classList.remove("open");
  if ($("#dialog").open) $("#dialog").close();
  header();
  side();
  window.scrollTo(0, 0);
  if (page === "study") study();
  else if (page === "practice") quiz ? exercise() : practice();
  else stats();
  if (volatile)
    notice("保存が制限されています。記録はこの画面内だけで保持します。");
}
function choose(id) {
  db.current = id;
  save();
  tab = 0;
  query = "";
  savedOnly = false;
  fold.delete(catalog[id].group);
  route("study");
}
function study() {
  const m = catalog[db.current],
    marked = db.saved.includes(m.id);
  let t = simulate(m.id);
  $("#main").innerHTML =
    '<div class="crumb">アルゴリズム学習' +
    ico("right", 14) +
    groups[m.group] +
    '</div><div class="title"><div><div class="heading"><h1>' +
    m.name +
    '</h1><span class="english">' +
    m.en +
    "</span>" +
    button(
      "mark",
      "save",
      marked ? "保存を解除" : "単元を保存",
      "icon mark " + (marked ? "saved" : ""),
    ) +
    "</div><p>" +
    m.scenario +
    "</p></div>" +
    button(
      "start",
      "",
      "類題を解く",
      "primary",
      m.id,
      ico("pencil") + "類題を解く" + ico("arrow", 16),
    ) +
    '</div><section class="panel player"></section><section class="panel below"><div class="tabs"></div><div class="explain"></div></section><div class="bottomnav"></div>';
  mount(t, db.steps[m.id] || 0);
  details();
  const j = ids.indexOf(m.id);
  $(".bottomnav").innerHTML =
    (j
      ? button(
          "lesson",
          "left",
          "前の単元",
          "ghost",
          ids[j - 1],
          catalog[ids[j - 1]].name,
        )
      : "<span></span>") +
    button(
      "lesson",
      "",
      "次の単元",
      "ghost",
      ids[(j + 1) % ids.length],
      catalog[ids[(j + 1) % ids.length]].name + ico("right"),
    );
  const curr = $(".topic.selected");
  if (curr) {
    const el = $(".syllabus");
    if (curr.offsetTop > el.clientHeight - 40)
      el.scrollTop = curr.offsetTop - el.clientHeight / 2;
  }
}
function details() {
  let t = player,
    m = t.meta;
  $(".tabs").innerHTML = ["使いどころ", "解き方のコツ", "トレース表"]
    .map((s, j) =>
      button(
        "detail",
        ["light", "pencil", "table"][j],
        s,
        j === tab ? "active" : "",
        j,
        s,
      ),
    )
    .join("");
  let box = $(".explain");
  if (tab === 0)
    box.innerHTML =
      '<div class="reason"><div><h2>なぜ' +
      m.name +
      "を使うの？</h2><p>" +
      m.why +
      '</p><div class="uses">' +
      m.uses.map((x) => "<span>" + ico("check", 15) + x + "</span>").join("") +
      "</div></div>" +
      (m.id === "heap" ? printer : "") +
      "</div>";
  else if (tab === 1)
    box.innerHTML =
      "<h2>問題文で注目するところ</h2><p>" +
      m.tip +
      "</p><h3>この例の入力</h3><p>" +
      t.context +
      "</p><h3>擬似言語の読み方</h3><p>「←」の右側を先に計算し、左側に入れます。" +
      (m.id === "dp"
        ? "この表は0段から始まります。"
        : "配列の位置は1番から数えます。") +
      " 右上の「類題を解く」で、別の入力でも試せます。</p>";
  else
    box.innerHTML =
      '<div class="trace"><table><thead><tr><th>手順</th><th>行</th><th>変数</th><th>処理</th></tr></thead><tbody>' +
      t.frames
        .map(
          (f, j) =>
            '<tr class="' +
            (j === position ? "now" : "") +
            '"><td>' +
            button("jump", "", "ここへ移動", "link", j, String(j + 1)) +
            "</td><td>" +
            f.line +
            "</td><td>" +
            esc(vars(f).join(" ")) +
            "</td><td>" +
            esc(f.text) +
            "</td></tr>",
        )
        .join("") +
      "</tbody></table></div>";
}
const vars = (f) => Object.entries(f.vars).map(([k, v]) => k + " = " + v);
function mount(t, index = 0, modal = false) {
  stop();
  modalPlayer = modal;
  player = t;
  position = Math.min(index, t.frames.length - 1);
  let el = modal ? $("#dialog .player") : $("#main .player");
  el.innerHTML =
    '<div class="panes"><div class="visual"><div class="cap">' +
    ico("monitor", 19) +
    '<h2>動きを見る</h2><span class="tag">' +
    (t.id === "heap" ? "最小ヒープへの挿入" : t.label) +
    '</span></div><div class="stage"></div></div><div class="pseudo"><div class="cap">' +
    ico("code", 20) +
    "<h2>擬似言語</h2>" +
    button("translate", "", "表示を切り替え", "translate", "", "日本語訳") +
    button("gloss", "help", "記号の読み方", "icon gloss") +
    "</div>" +
    codeView(t.code) +
    '<button class="morecode link" data-act="morecode">全行を表示</button><div class="variables"></div></div></div><div class="guide" aria-live="polite"></div><div class="transport">' +
    button("reset", "reset", "最初に戻る", "icon") +
    button("previous", "prev", "前のステップ", "icon") +
    button("play", "play", "再生", "play") +
    button("next", "next", "次のステップ", "icon") +
    '<input aria-label="ステップ" type="range" min="0" max="' +
    (t.frames.length - 1) +
    '"><span class="count"></span><select aria-label="再生速度">' +
    [0.5, 1, 1.5, 2]
      .map(
        (x) =>
          '<option value="' +
          x +
          '" ' +
          (speed === x ? "selected" : "") +
          ">" +
          x +
          "×</option>",
      )
      .join("") +
    "</select></div>";
  el.querySelector("input").oninput = (e) => {
    stop();
    frame(+e.target.value);
  };
  el.querySelector("select").onchange = (e) => {
    speed = +e.target.value;
    if (timer) {
      stop();
      startPlay();
    }
  };
  translateCode();
  frame(position, false);
}
function translateCode() {
  const el = playerEl();
  el.querySelector(".pseudo h2").textContent = translated
    ? "日本語訳"
    : "擬似言語";
  el.querySelector(".translate").textContent = translated
    ? "擬似言語へ"
    : "日本語訳";
  el.querySelector(".program").outerHTML = codeView(
    translated ? plain(player) : player.code,
    player.frames[position].line,
  );
}
function playerEl() {
  return modalPlayer ? $("#dialog .player") : $("#main .player");
}
function frame(k, moving = true) {
  const t = player,
    n = t.frames.length,
    el = playerEl();
  position = Math.min(n - 1, Math.max(0, k));
  const part = (s) => el.querySelector(s),
    f = t.frames[position];
  if (position === n - 1) stop();
  const offsets = {};
  if (moving && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    el.querySelectorAll("[data-node]").forEach(
      (x) => (offsets[x.dataset.node] = x.getBoundingClientRect()),
    );
  part(".stage").innerHTML = draw(t, f);
  el.querySelectorAll("[data-node]").forEach((x) => {
    let r = offsets[x.dataset.node],
      b = x.getBoundingClientRect();
    if (r && r.x !== b.x)
      x.animate(
        [
          { translate: r.x - b.x + "px " + (r.y - b.y) + "px" },
          { translate: "0px 0px" },
        ],
        { duration: 350, easing: "ease-out" },
      );
  });
  el.querySelectorAll(".line").forEach((x, i) =>
    x.classList.toggle("lit", i + 1 === f.line),
  );
  part(".variables").innerHTML =
    "<span>変数</span>" +
    vars(f)
      .map((s) => "<code>" + esc(s) + "</code>")
      .join("") +
    (vars(f).length ? "" : "—");
  part(".guide").innerHTML =
    "<b>STEP " +
    String(position + 1).padStart(2, "0") +
    "</b><span>" +
    esc(f.text) +
    "</span>";
  const range = part("input");
  range.value = position;
  range.style.setProperty("--pct", (100 * position) / (n - 1) + "%");
  part(".count").innerHTML = "<b>" + (position + 1) + "</b> / " + n;
  part('[data-act="previous"]').disabled = !position;
  part('[data-act="next"]').disabled = position === n - 1;
  let play = part(".play");
  play.innerHTML = ico(timer ? "pause" : "play", 19, true);
  play.title = timer
    ? "一時停止"
    : position === n - 1
      ? "もう一度再生"
      : "再生";
  play.setAttribute("aria-label", play.title);
  if (!modalPlayer) {
    db.steps[t.id] = position;
    if (position === n - 1 && !db.seen.includes(t.id)) {
      db.seen.push(t.id);
      outline();
      notice("「" + t.meta.name + "」の学習を記録しました");
    }
    save();
    if (tab === 2 && $(".trace"))
      $$(".trace tbody tr").forEach((x, i) =>
        x.classList.toggle("now", i === position),
      );
  }
}
function startPlay() {
  timer = setInterval(() => frame(position + 1), 1850 / speed);
  frame(position === player.frames.length - 1 ? 0 : position, false);
}
function modal(title, html, wide = false) {
  stop();
  if (page === "study" && !modalPlayer) frame(position, false);
  let d = $("#dialog");
  d.className = wide ? "wide" : "";
  d.innerHTML =
    '<div class="modalhead"><h2>' +
    title +
    "</h2>" +
    button("close", "x", "閉じる", "icon") +
    "</div>" +
    html;
  d.showModal();
  d.scrollTop = 0;
}
$("#dialog").onclose = () => {
  stop();
  modalPlayer = false;
};
function practice() {
  $("#main").innerHTML =
    '<div class="crumb">科目B　/　アルゴリズムとプログラミング</div><h1>類題演習</h1><p class="intro">1問ずつ解いて、解説と動きで確かめましょう。実行結果・空欄補充・応用の3形式。実行結果の問題では入力を変えて練習できます。</p><div class="panel quick"><div><h2>ランダム演習</h2><p>5単元から1問ずつ。苦手な分野を探してみよう。</p></div>' +
    button("mix", "shuffle", "5問に挑戦", "primary", "", "5問に挑戦") +
    "</div>" +
    groups
      .map(
        (g, i) =>
          "<h3>" +
          g +
          '</h3><div class="cards">' +
          ids
            .filter((id) => catalog[id].group === i)
            .map((id) =>
              button(
                "start",
                catalog[id].icon,
                catalog[id].name,
                "card",
                id,
                catalog[id].name + ico("right", 15),
              ),
            )
            .join("") +
          "</div>",
      )
      .join("");
}
function begin(id, old = null, keep = false) {
  if (!keep) series = null;
  let record = db.log.filter((q) => q.id === id);
  let variant = old ? old.variant : record.length % 4;
  const seed = old ? old.seed : 1 + Math.floor(Math.random() * 1000000);
  quiz = { id, seed, variant };
  answer = null;
  route("practice");
}
const duration = (n) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
function exercise() {
  let { id, seed, variant } = quiz,
    t = simulate(id, seed),
    q = t.questions[variant];
  $("#main").innerHTML =
    '<div class="crumb">' +
    button("end", "left", "演習一覧", "link", "", "演習一覧") +
    ico("right", 14) +
    t.meta.name +
    '</div><div class="title"><h1>' +
    (series ? "第 " + (series.index + 1) + " 問 / 5" : "類題を解く") +
    '</h1><div class="watch">' +
    ico("clock") +
    '<span></span></div></div><div class="panel problem"><h2>' +
    t.meta.name +
    '　<span class="tag">' +
    (variant === 3 ? "応用" : variant === 2 ? "空欄補充" : "実行結果") +
    "</span></h2><p>" +
    esc(t.meta.scenario) +
    "。" +
    (variant === 3
      ? "次の設問では、学習した処理を別の条件で考えます。"
      : esc(t.context)) +
    "</p><h3>" +
    esc(q.prompt) +
    "</h3>" +
    (variant === 3 ? "" : codeView(q.hidden || t.code)) +
    '<div class="choices">' +
    q.options
      .map((x, i) =>
        button(
          "answer",
          "",
          esc(x),
          "choice",
          i,
          "<b>" + "アイウエ"[i] + "</b>" + esc(x),
        ),
      )
      .join("") +
    '</div><div id="result"></div></div>';
  if (!quiz.started) quiz.started = Date.now();
  const tick = () =>
    ($(".watch span").textContent = duration(
      answer ? answer.time : Math.floor((Date.now() - quiz.started) / 1000),
    ));
  tick();
  if (!answer) watch = setInterval(tick, 1000);
  else reveal(q);
}
function markAnswer(i) {
  if (answer) return;
  clearInterval(watch);
  const { id, seed, variant, started } = quiz;
  const t = simulate(id, seed),
    q = t.questions[variant];
  answer = {
    id,
    seed,
    variant,
    i,
    right: q.options[i] === q.answer,
    time: Math.floor((Date.now() - started) / 1000),
    date: Date.now(),
  };
  db.log.unshift(answer);
  db.log.length = Math.min(2000, db.log.length);
  if (series && answer.right) series.score++;
  save();
  reveal(q);
  $(".watch span").textContent = duration(answer.time);
  $("#result").scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function reveal(q) {
  $$(".choice").forEach((el, j) => {
    el.disabled = true;
    el.classList.toggle("correct", q.options[j] === q.answer);
    el.classList.toggle("wrong", !answer.right && answer.i === j);
  });
  const label = series && series.index === 4 ? "結果を見る" : "次の類題";
  $("#result").innerHTML =
    '<h3 class="' +
    (answer.right ? "ok" : "bad") +
    '">' +
    (answer.right ? "正解！" : "不正解") +
    "　正解は " +
    "アイウエ"[q.options.indexOf(q.answer)] +
    "　" +
    esc(q.answer) +
    "</h3><p>" +
    esc(q.why) +
    '</p><div class="actions">' +
    button(
      "review",
      "play",
      "動きで確認",
      "outline",
      "",
      quiz.variant === 3 ? "元の例で復習" : "動きで確認",
    ) +
    button("lesson", "book", "単元へ", "outline", quiz.id, "単元へ") +
    button("another", "", "次へ", "primary", "", label + ico("arrow")) +
    "</div>";
}
function stats() {
  const l = db.log,
    n = l.length,
    c = l.filter((r) => r.right).length;
  const unique = new Map();
  l.forEach((r) => {
    let key = [r.id, r.seed, r.variant].join("/");
    if (!unique.has(key)) unique.set(key, r);
  });
  const wrong = [...unique.values()].filter((r) => !r.right);
  $("#main").innerHTML =
    '<div class="crumb">科目B　/　このブラウザの記録</div><h1>学習記録</h1><div class="cards metrics">' +
    [
      ["学習済み", db.seen.length + " / " + ids.length],
      ["解答数", n + " 問"],
      ["正答率", n ? Math.round((c / n) * 100) + " %" : "—"],
    ]
      .map(
        ([s, v]) =>
          '<div class="panel">' + s + "<strong>" + v + "</strong></div>",
      )
      .join("") +
    '</div><div class="title"><h2>復習が必要な問題　' +
    wrong.length +
    "件</h2>" +
    button("nav", "target", "演習へ", "outline", "practice", "演習へ") +
    '</div><div class="panel records">' +
    (wrong.length
      ? wrong.map((r) => record(r, l.indexOf(r))).join("")
      : "<p>まだ解き直す問題はありません。</p>") +
    '</div><h3>直近の解答</h3><div class="panel records">' +
    (l.slice(0, 30).map(record).join("") ||
      "<p>類題に答えると、ここに記録が残ります。</p>") +
    '</div><p class="intro">この端末の同じブラウザに直近2,000件を保存します。学習済みは最後のステップまで表示した単元です。</p>';
}
function record(r, i) {
  return (
    '<div><b class="' +
    (r.right ? "ok" : "bad") +
    '">' +
    (r.right ? "正解" : "不正解") +
    "</b><span>" +
    catalog[r.id].name +
    "</span><small>" +
    new Date(r.date).toLocaleDateString("ja-JP") +
    "　" +
    duration(r.time) +
    "</small>" +
    button("retry", "repeat", "解き直す", "link", i, "解き直す") +
    "</div>"
  );
}
function run(action, v) {
  switch (action) {
    case "home":
      route("study");
      break;
    case "menu":
      document.body.classList.toggle("open");
      break;
    case "nav":
      route(v);
      break;
    case "fold":
      if (fold.has(+v)) fold.delete(+v);
      else fold.add(+v);
      outline();
      break;
    case "savedOnly":
      savedOnly = !savedOnly;
      outline();
      break;
    case "lesson":
      choose(v);
      break;
    case "theme":
      db.dark = !db.dark;
      save();
      header();
      break;
    case "mark": {
      const id = db.current,
        marked = db.saved.includes(id);
      if (marked) db.saved = db.saved.filter((x) => x !== id);
      else db.saved.push(id);
      save();
      outline();
      $(".mark").outerHTML = button(
        "mark",
        "save",
        marked ? "単元を保存" : "保存を解除",
        "icon mark " + (!marked ? "saved" : ""),
      );
      notice(marked ? "保存を解除しました" : "単元を保存しました");
      break;
    }
    case "detail":
      tab = +v;
      details();
      break;
    case "jump":
      stop();
      frame(+v);
      $(".player").scrollIntoView({ block: "center" });
      break;
    case "reset":
      stop();
      frame(0);
      break;
    case "next":
      stop();
      frame(position + 1);
      break;
    case "previous":
      stop();
      frame(position - 1);
      break;
    case "play":
      if (timer) {
        stop();
        frame(position, false);
      } else startPlay();
      break;
    case "close":
      $("#dialog").close();
      break;
    case "translate":
      translated = !translated;
      translateCode();
      break;
    case "morecode": {
      const e = playerEl();
      e.querySelector(".morecode").textContent = e.classList.toggle("expanded")
        ? "注目行だけ表示"
        : "全行を表示";
      break;
    }
    case "gloss":
    case "help": {
      let text =
        '<div class="helptext"><p><a class="link" href="https://a-q-a.com/tools/fe-b/" target="_blank" rel="noopener">このアプリを作った理由を読む ↗</a></p><h3>1. 使い道から考える</h3><p>気になる単元を選び、図の下の「使いどころ」で、なぜこの処理が必要なのかを確認します。</p><h3>2. 1手ずつ追う</h3><p>オレンジは注目中の位置、青は比較する相手、緑は処理済みです。再生・一時停止はスペースキー、前後の移動は左右キーでもできます。擬似言語の「日本語訳」で各行の意味を確認できます。トレース表の手順番号から再生位置を変えられます。</p><h3>3. 初見の問題で確かめる</h3><p>各単元の「類題を解く」では実行結果を問う2問、空欄補充、使い方を考える応用問題の順に出ます。不正解は「学習記録」から同じ問題に再挑戦できます。</p><h3>擬似言語の読み方</h3><p>← は右側の結果を左に入れる操作。A[i] は配列 A の i 番目の値。特記がなければ1番から数えます。mod は割った余りです。</p><p>if は条件が成り立つときだけ中に進みます。while は条件が成り立つ間、for は指定範囲で繰り返します。break でループを抜け、return で呼出し元へ結果を返します。</p><p>科目Bのアルゴリズム分野に絞った独自教材です。記法は学習用に一部簡略化しています。データはこのブラウザ内に保存されます。</p></div>';
      if (modalPlayer) {
        notice("← は代入、[ ] は位置、mod は割った余りです");
        break;
      }
      modal("動かして学ぶ科目B の使い方", text);
      if (action === "gloss") $("#dialog h3:last-of-type").scrollIntoView();
      break;
    }
    case "start":
      begin(v);
      break;
    case "mix": {
      let rest = ids.slice(),
        pool = [];
      while (pool.length < 5)
        pool.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
      series = { pool, index: 0, score: 0 };
      begin(pool[0], null, true);
      break;
    }
    case "answer":
      markAnswer(+v);
      break;
    case "retry": {
      let r = db.log[+v];
      begin(r.id, r);
      break;
    }
    case "review": {
      let t = simulate(quiz.id, quiz.variant === 3 ? 0 : quiz.seed),
        q = t.questions[quiz.variant];
      modal(
        t.meta.name + (quiz.variant === 3 ? "　元の例" : "　解答の確認"),
        '<section class="player"></section>',
        true,
      );
      mount(t, q.at, true);
      break;
    }
    case "another":
      if (series) {
        if (++series.index === 5) {
          let score = series.score;
          series = quiz = answer = null;
          route("practice");
          modal(
            "5問の演習結果",
            '<div class="helptext"><h1>' +
              score +
              " / 5 問正解</h1><p>各問題の記録は「学習記録」で確認できます。</p>" +
              button(
                "nav",
                "chart",
                "学習記録へ",
                "primary",
                "stats",
                "学習記録へ",
              ) +
              "</div>",
          );
        } else begin(series.pool[series.index], null, true);
      } else begin(quiz.id);
      break;
    case "end":
      quiz = series = answer = null;
      route("practice");
      break;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b || b.disabled) return;
  e.preventDefault();
  run(b.dataset.act, b.dataset.val);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.body.classList.remove("open");
  if (
    e.target.closest("input,select,textarea") ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return;
  if ($("#dialog").open ? !modalPlayer : page !== "study") return;
  const act = { ArrowLeft: "previous", ArrowRight: "next", " ": "play" }[e.key];
  if (act && !(e.key === " " && e.target.closest("button:not(.play)"))) {
    e.preventDefault();
    run(act);
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && timer) {
    stop();
    frame(position, false);
  }
});
route("study");
