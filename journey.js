"use strict";
const cities = ["برلين", "ميونخ", "هامبورغ", "فرانكفورت"],
  tracks = ["الحياة اليومية", "الدراسة", "العمل"],
  places = ["جارك", "زميلك في الصف", "زميلك في العمل"];
const badges = [
  "لم أتذكّرها",
  "بمساعدة",
  "تذكّرتها وحدي",
  "استخدمتها في موقف",
  "تذكّرتها في يوم آخر",
];
const weekNames = [
  "أقول مرحبًا",
  "أودّع صديقًا",
  "أعرّف بنفسي",
  "أسأل عن الاسم",
  "أحيّي حسب الوقت",
  "أجري حوارًا",
  "أجرّب لقاءً جديدًا",
];
const keys4 = ["القراءة", "الاستماع", "الكتابة", "التحدّث"];
function plus() {
  return (st.plus ??= {
    track: 0,
    seq: 0,
    mem: {},
    history: [],
    pending: {},
    intro: {},
    stages: {},
    talk: {},
    labs: {},
    marks: {},
    drafts: {},
    prefs: {},
    feedback: {},
    sentences: {},
  });
}
function goodPlus(x) {
  if (x == null) return true;
  const id = (k) => Object.hasOwn(byId, k),
    date = (k) => /^\d{4}-\d\d-\d\d$/.test(k);
  const keys = [
    "mem",
    "pending",
    "intro",
    "stages",
    "talk",
    "labs",
    "marks",
    "drafts",
    "prefs",
    "feedback",
    "sentences",
  ];
  const limit = { pre: 13, story: 48, exam: 12, start: 48, basic: 3, trail: 7 };
  const validResume = (v) =>
    typeof v === "string" && +v.split(":")[1] < limit[v.split(":")[0]];
  return (
    obj(x) &&
    (!x.resume || validResume(x.resume)) &&
    keys.every((k) => obj(x[k])) &&
    Number.isInteger(x.seq) &&
    [0, 1, 2].includes(x.track) &&
    Array.isArray(x.history) &&
    x.history.every(
      (t) =>
        obj(t) &&
        date(t.d) &&
        typeof t.kind === "string" &&
        (!t.id || id(t.id)),
    ) &&
    Object.entries(x.mem).every(
      ([k, m]) =>
        id(k) &&
        obj(m) &&
        Array.isArray(m.days) &&
        m.days.every(date) &&
        Number.isInteger(m.miss) &&
        [0, 1, 2, 3, 4].includes(m.rank),
    ) &&
    Object.entries(x.pending).every(
      ([k, p]) => id(k) && obj(p) && Number.isInteger(p.at) && date(p.day),
    ) &&
    Object.values(x.labs).every(
      (o) =>
        obj(o) &&
        obj(o.reviews) &&
        Array.isArray(o.runs) &&
        o.runs.length === 4 &&
        o.runs.every((r) => Number.isInteger(r) && r >= 0) &&
        Array.isArray(o.scores) &&
        o.scores.length === 4 &&
        o.scores.every(
          (sc) => sc === null || (Number.isInteger(sc) && sc >= 0 && sc <= 100),
        ),
    ) &&
    Object.values(x.drafts).every((t) => typeof t === "string") &&
    (!x.resume ||
      (typeof x.resume === "string" &&
        /^(start:\d{1,2}:[0-3]|story:\d{1,2}|trail:[0-6]|pre:\d{1,2}|exam:\d{1,2}:[0-3]|basic:[0-2])$/.test(
          x.resume,
        )))
  );
}
function touch() {
  lastAction = Date.now();
}
let lastAction = Date.now(),
  playingSequence = 0;
function activity(
  kind,
  ok = null,
  id = "",
  help = false,
  first = true,
  extra = {},
) {
  let z = plus();
  z.seq++;
  today().attempts = (today().attempts || 0) + 1;
  z.history.push({ d: day(), kind, id, ok, help, first, ...extra });
  if (z.history.length > 6000) z.history.splice(0, 500);
  touch();
  save();
}
function assisted() {
  if (!active || active.locked) return;
  active.help = true;
  if (active.s) {
    active.s.help = true;
    save();
  }
}
function speechList(names, rate = 1) {
  silence();
  let token = playingSequence;
  let playNext = (j) => {
    if (j >= names.length || token !== playingSequence) return;
    player = new Audio("lab/" + names[j] + ".mp3");
    player.playbackRate = rate;
    player.onended = () => playNext(j + 1);
    player.play().catch((e) => {
      if (e.name !== "AbortError") toast("تعذّر تشغيل التسجيل. جرّب مرة أخرى.");
    });
  };
  playNext(0);
}
const hear = (name, label = "استمع", speed = 1) =>
  btn("sound:" + name + ":" + speed, I("Volume2", 18) + label, "text listen3");
const talkId = (i, j) => i + "-r" + j;
const stageCount = (l) =>
  Object.keys(plus().talk).filter(
    (k) => +k >= 12 * l && +k < 12 * (l + 1) && plus().talk[k],
  ).length;
const remembered = (id) => plus().mem[id]?.rank ?? -1;
function recall(
  id,
  ok,
  type,
  assisted = false,
  first = true,
  transfer = false,
) {
  let z = plus(),
    m = (z.mem[id] ??= { rank: 0, miss: 0, days: [] }),
    independent = ok && !assisted && first;
  let isDue = st.cards[id]?.due <= day(),
    recognition = type === "اختيار";
  if (!independent) {
    m.rank = ok ? 1 : 0;
    if (!ok) m.miss++;
    m.reason = ok
      ? assisted
        ? "تلميح"
        : m.reason || "إعادة المحاولة"
      : type === "اختيار"
        ? "المعنى"
        : type === "استماع"
          ? "تمييز الصوت"
          : "الكتابة";
    if (
      !z.pending[id] ||
      z.pending[id].day !== day() ||
      (z.pending[id].at <= z.seq && first)
    )
      z.pending[id] = { at: z.seq + 3, day: day() };
    st.cards[id] = { n: 0, due: day(1) };
  } else if (!recognition) {
    if (!m.days.includes(day())) m.days.push(day());
    if (transfer) m.used = true;
    m.rank = m.days.length > 1 ? 4 : m.used ? 3 : 2;
    if (!st.cards[id] || isDue || z.pending[id]) {
      let n = Math.min(6, (st.cards[id]?.n || 0) + 1);
      st.cards[id] = { n, due: day([0, 1, 3, 7, 14, 30, 60][n]) };
      delete z.pending[id];
    }
  } else if (!st.cards[id]) st.cards[id] = { n: 0, due: day(1) };
  m.last = day();
  activity(type, ok, id, assisted, first, { transfer, scheduled: isDue });
}
function queueCard() {
  let z = plus();
  return Object.keys(z.pending).find(
    (k) => z.pending[k].at <= z.seq && z.pending[k].day === day(),
  );
}
function rememberAction(cmd) {
  plus().resume = cmd;
  save();
}
function clearAction(cmd) {
  if (plus().resume === cmd) delete plus().resume;
  save();
}
function badge(id) {
  let rank = remembered(id);
  return rank < 0 ? "" : tag(badges[rank], rank < 2 ? "warm" : "");
}

function extraReview(id, back) {
  let w = byId[id];
  active.quickId = id;
  active.returnTo = back;
  active.qHelp = false;
  active.qFailed = false;
  openBox(
    tag("عودة بعد سؤالين") +
      "<h2>هل تذكّرتها الآن؟</h2><p>" +
      w.a +
      "</p>" +
      field() +
      main("quickCheck", "تحقّق") +
      helpFor(w) +
      msgBox(),
    "مراجعة سريعة",
  );
}
function quickCheck() {
  let a = active,
    w = byId[a.quickId],
    value = $("#input3").value;
  if (!value.trim()) return msg("جرّب الإجابة أولًا.");
  let ok = norm(value) === norm(w.g),
    help = a.qHelp || a.qFailed;
  recall(w.id, ok, "استرجاع", help, !a.qFailed);
  if (!ok) {
    a.qFailed = true;
    return msg(mistakes(value, w.g) + audio(w.id));
  }
  if (a.qFailed || a.qHelp)
    plus().pending[w.id] = { at: plus().seq + 2, day: day() };
  save();
  let cb = a.returnTo;
  delete a.quickId;
  delete a.returnTo;
  cb();
}
const field = (label = "اكتب بالألمانية", value = "") =>
  '<input id="input3" autocomplete="off" lang="de" dir="ltr" spellcheck="false" maxlength="500" placeholder="' +
  esc(label) +
  '" aria-label="' +
  esc(label) +
  '" value="' +
  esc(value) +
  '">';
const msgBox = () => '<div role="status" id="result3"></div>';
function msg(t) {
  let e = $("#result3");
  if (e) {
    e.innerHTML = t;
    e.scrollIntoView({ block: "nearest" });
  }
}
function helpFor(w) {
  return (
    '<details class="help3"><summary>أحتاج تلميحًا</summary>' +
    audio(w.id) +
    "<p>تبدأ بـ " +
    de(w.g[0]) +
    "</p><details><summary>أرني الإجابة</summary>" +
    de(w.g) +
    "</details></details>"
  );
}
function backHome() {
  dispose();
  active = null;
  if (modal.open) modal.close();
  go(0);
}
function labOpen(kind, options = {}) {
  dispose();
  active = { kind, ...options };
  touch();
}
function stepRow(cmd, title, hint, icon, ok) {
  return btn(
    cmd,
    '<span class="tile t' +
      (ok ? 0 : 1) +
      '">' +
      I(ok ? "Check" : icon, 22) +
      '</span><span class="grow"><strong>' +
      title +
      "</strong><small>" +
      hint +
      "</small></span>" +
      I("ChevronLeft", 17),
    "lesson extra",
  );
}
const short = (s, n = 45) => esc(s.length <= n ? s : s.slice(0, n) + "…");
function lastStudy() {
  return Object.keys(st.days)
    .sort()
    .reverse()
    .find((d) => st.days[d]?.attempts || st.days[d]?.closed || st.days[d]?.num);
}
function missedWeek() {
  let x = lastStudy();
  return x && x <= day(-7);
}
function nextStep(c, k, done) {
  let z = plus(),
    res = z.resume;
  if (missedWeek()) return ["light", "أهلًا بعودتك", "ابدأ بثلاث مراجعات سهلة"];
  if (res && res.startsWith("start:") && +res.split(":")[1] === c.i) {
    let j = +res.split(":")[2],
      s = st.sessions[c.i + "-" + j];
    if (s) return [res, titles[j], "الخطوة " + (s.pos + 1) + " · " + c.title];
  }
  if (res?.startsWith("pre:"))
    return [res, "تدريب الأصوات", "تابع من الصوت الأخير"];
  if (res?.startsWith("exam:"))
    return [res, "تقييم المهارات", keys4[+res.split(":")[2]]];
  if (res?.startsWith("trail:"))
    return [res, weekNames[+res.split(":")[1]], "أسبوع البداية · تابع التدريب"];
  if (res === "story:" + c.i)
    return [res, talks[c.i].title, "دورك في المحادثة"];
  if (
    !z.welcome &&
    c.i === 0 &&
    !st.intro &&
    !Object.keys(st.done).length &&
    !Object.keys(st.cards).length &&
    !res
  )
    return ["welcome", "أول كلمة لك", "تعلّم كيف تحيّي شخصًا"];
  if (res?.startsWith("basic:"))
    return [
      res,
      "أول كلمة لك",
      "الخطوة " + (+res.slice(-1) + 1) + " · أقول مرحبًا",
    ];
  if (due().length && !today().reviewed)
    return ["drill:due", "مراجعة اليوم", "استرجع ما تعلّمته"];
  if (c.i === 0 && !z.skipWeek && (!st.intro || z.walkWeek)) {
    let d = weekNames.findIndex((_, i) => !z.intro[i]);
    if (d >= 0)
      return ["trail:" + d, weekNames[d], "الأسبوع الأول · اليوم " + (d + 1)];
  }
  if (done && !z.talk[c.i])
    return ["story:" + c.i, talks[c.i].title, "محادثة الوحدة"];
  if (
    done &&
    (c.i + 1) % 4 === 0 &&
    !z.labs[Math.floor(c.i / 4)]?.scores.every((v) => v !== null)
  )
    return [
      "exam:" + Math.floor(c.i / 4),
      "أختبر مهاراتي",
      levels[Math.floor(c.i / 12)] + " · " + checks[Math.floor(c.i / 4)].title,
    ];
  if (done)
    return [
      "nextUnit",
      c.i % 12 === 11 ? "مراجعة المستوى" : "الوحدة التالية",
      c.title,
    ];
  return ["start:" + c.i + ":" + k, c.title, titles[k]];
}
function newHero(c, k, done) {
  let [cmd, title, desc] = nextStep(c, k, done),
    z = plus();
  let city = cities[Math.floor(c.i / 12)],
    dayLabel =
      cmd === "welcome" ||
      cmd.startsWith("trail") ||
      cmd.startsWith("pre:") ||
      cmd.startsWith("basic")
        ? "قبل A1 · المطار"
        : city + " · " + levels[Math.floor(c.i / 12)];
  let help =
    cmd === "welcome"
      ? "ابدأ من الصفر"
      : cmd === z.resume
        ? "تابع درس اليوم"
        : "ابدأ درس اليوم";
  return (
    '<section class="hero vhero">' +
    tag(dayLabel) +
    "<h2>" +
    title +
    '</h2><div class="meta">' +
    desc +
    "</div>" +
    main(cmd, I("Play", 17) + help) +
    btn("light", "معي دقيقتان فقط", "lightLink") +
    '</section><div class="quick">' +
    btn("journey", I("Route", 19) + "رحلتي", "text") +
    btn(
      "book:" + c.i + ":" + (done ? 0 : k),
      I("NotebookPen", 18) + "دفتر الوحدة",
      "text",
    ) +
    btn("tools", I("AudioLines", 19) + "مختبر النطق", "text") +
    "</div>" +
    remind()
  );
}
function remind() {
  let p = plus().prefs;
  return p.cue && !today().attempts
    ? '<div class="signal">' +
        I("Clock", 19) +
        " موعدك للتعلّم " +
        esc(p.cue) +
        (p.hour ? " · " + esc(p.hour) : "") +
        "</div>"
    : "";
}
function newTools(c) {
  let id = Math.floor(c.i / 4);
  return (
    '<div class="lessons below">' +
    stepRow(
      "story:" + c.i,
      "حوار · " + talks[c.i].title,
      "مع الشخصية أو مع شريك",
      "MessageCircle",
      plus().talk[c.i],
    ) +
    stepRow(
      "exam:" + id,
      "تقييم المهارات الأربع",
      checks[id].title,
      "ClipboardList",
      plus().labs[id]?.scores.every((v) => v !== null),
    ) +
    "</div>"
  );
}
function welcome() {
  labOpen("welcome");
  openBox(
    buddy(85) +
      "<h2>متى تستعمل الألمانية؟</h2><p>اختر موقفًا يناسبك أو ابدأ مباشرة.</p>" +
      chooseTrack() +
      "<h3>كيف تفضّل البدء؟</h3>" +
      main("opt:read", "أقرأ الحروف اللاتينية") +
      btn("opt:letters", "أحتاج مساعدة في الحروف", "outline wide") +
      btn("opt:skip", "ابدأ بأول كلمة مباشرة", "text"),
    "مرحبًا في رحلتك",
  );
}
function chooseTrack() {
  return (
    '<div class="choices3">' +
    tracks
      .map((t, i) => btn("track:" + i, t, plus().track === i ? "selected" : ""))
      .join("") +
    '</div><p class="context">تخيّل أنك تقابل ' +
    places[plus().track] +
    " صباحًا.</p>"
  );
}
function atlas() {
  return (
    '<div class="atlas"><div class="skyline"><span>من المطار إلى فرانكفورت</span><img alt="" src="buddy.svg"></div><div class="stations">' +
    ["المطار", ...cities]
      .map((name, j) => {
        let n =
            j === 0
              ? Object.values(plus().intro).filter(Boolean).length
              : count(j - 1),
          max = j ? 48 : 7;
        return btn(
          j ? "level:" + (j - 1) : "week",
          "<i>" +
            I(n >= max ? "Check" : j === 0 ? "Flag" : "Map", 17) +
            "</i><strong>" +
            name +
            "</strong><small>" +
            (j ? levels[j - 1] : "Pre-A1") +
            '</small><small dir="ltr">' +
            n +
            " / " +
            max +
            "</small>",
          (n >= max ? "arrived " : "") +
            (j === Math.floor(st.unit / 12) + 1 ? "stationOn" : ""),
        );
      })
      .join("") +
    "</div></div>"
  );
}
function trip() {
  labOpen("trip");
  openBox(
    atlas() +
      stepRow(
        "mini:0",
        "عبارات المطار",
        "شكرًا، عذرًا، نعم، لا، من فضلك",
        "MessageCircle",
      ) +
      stepRow("week", "أسبوع البداية", "سبع مهمات قصيرة", "CalendarDays") +
      stepRow(
        "pre:0",
        "الحروف والأصوات",
        "الاستماع والتتبّع والكتابة",
        "Languages",
      ) +
      stepRow("tools", "مختبر النطق", "صوتان وسرعات مختلفة", "AudioLines") +
      stepRow("go:1", "وحدات الرحلة", "48 وحدة و12 تقييمًا", "Compass") +
      stepRow("welcome", "تخصيص المواقف", tracks[plus().track], "Settings"),
    "رحلتي",
  );
}
function weekPanel() {
  return (
    '<section class="card stages"><h3>أسبوع البداية</h3><p>مهمة واحدة كل يوم. تابع بالسرعة التي تناسبك.</p>' +
    weekNames
      .map((t, i) =>
        stepRow(
          "trail:" + i,
          t,
          "اليوم " + (i + 1),
          [
            "Volume2",
            "Flag",
            "Pencil",
            "MessageCircle",
            "Clock",
            "Mic",
            "Trophy",
          ][i],
          plus().intro[i],
        ),
      )
      .join("") +
    btn("skipWeek", "انتقل إلى وحدات A1", "text") +
    "</section>"
  );
}
function speechRecorder() {
  return (
    '<button id="rec" class="outline" data-do="record">' +
    I("Mic") +
    'سجّل صوتك</button><audio id="mine" controls hidden></audio><small>التسجيل اختياري ومؤقّت. يختفي عند مغادرة الخطوة.</small>'
  );
}
function labWord(i = 0, j = 0) {
  labOpen("lab", { i, j });
  let w = course[i].words[j];
  openBox(
    '<h2 class="term">' +
      de(w.g) +
      "</h2><p>" +
      w.a +
      '</p><div class="voices">' +
      btn("say:" + w.id, I("Volume2") + "الصوت الأول", "outline") +
      btn("slow:" + w.id, "ببطء", "text") +
      btn("sound:b" + w.id + ":1", I("Volume2") + "الصوت الثاني", "outline") +
      btn("sound:b" + w.id + ":0.7", "ببطء", "text") +
      "</div>" +
      speechRecorder() +
      "<p>قارن بين نطقك والصوتين. هل نطقت آخر الكلمة؟ أعد التسجيل بعد الاستماع.</p>" +
      btn("self:" + w.id, "راجعت نطقي", "primary") +
      btn("lab:" + i + ":" + ((j + 1) % 6), "الكلمة التالية", "text") +
      btn("pre:0", "تدرّب على أصوات الحروف", "text") +
      btn("mini:0", "خمس عبارات للمبتدئين", "text") +
      btn("abc", "مرجع الحروف والأرقام", "text"),
    "مختبر النطق · " + (j + 1) + " من 6",
  );
}
function mapCards() {
  let base = Math.floor(lev * 3);
  return (
    '<section class="card chapters"><h3>محطّات المهارات الأربع</h3><p>تقييم مستقل بعد كل أربع وحدات.</p>' +
    checks
      .slice(base, base + 3)
      .map((v, j) =>
        stepRow(
          "exam:" + (base + j),
          v.title,
          "بعد الوحدة " + (j * 4 + 4),
          "ClipboardList",
          plus().labs[base + j]?.scores.every((n) => n !== null),
        ),
      )
      .join("") +
    "</section>"
  );
}
const soundLessons = [
  [
    "A",
    "Apfel",
    "تفاحة",
    "A",
    "ابدأ من اليسار. اضغط الحروف لتجميع الكلمة.",
    "a-0",
  ],
  ["H", "Hallo", "مرحبًا", "H", "ابدأ بزفير خفيف. لاحظ تكرار حرف اللام.", "m13"],
  [
    "ei",
    "mein",
    "خاصتي",
    "Zeit",
    "اسمع كيف يندمج الحرفان في صوت واحد قريب من «آي».",
    "m0",
    2,
  ],
  [
    "ie",
    "wie",
    "كيف",
    "Brief",
    "الحرفان معًا يعطيان صوت إي طويلًا. قارنه بالصوت السابق.",
    "m1",
    3,
  ],
  [
    "sch",
    "Schule",
    "مدرسة",
    "schön",
    "ثلاثة حروف معًا لصوت قريب من ش.",
    "m4",
    26,
  ],
  [
    "ch",
    "ich",
    "أنا",
    "Milch",
    "احتكاك خفيف قريب من مقدمة الفم بعد هذا الصوت.",
    "m5",
    27,
  ],
  [
    "ch",
    "Buch",
    "كتاب",
    "suchen",
    "بعد صوت الواو هنا يكون الاحتكاك في الخلف، قريبًا من خ.",
    "m6",
    28,
  ],
  [
    "eu",
    "heute",
    "اليوم",
    "Freunde",
    "استمع إلى النطق المركب الذي يشبه «أوي».",
    "m7",
    29,
  ],
  [
    "äu",
    "Häuser",
    "بيوت",
    "Bäume",
    "تسمع الصوت نفسه كما في الحرفين السابقين.",
    "m8",
    30,
  ],
  ["ö", "Öl", "زيت", "hören", "دوّر شفتيك وقرّب لسانك من وضع نطق e.", "m9", 35],
  ["ä", "Äpfel", "تفاح", "spät", "قارن أول صوت هنا بكلمة Apfel.", "m10", 32],
  [
    "ü",
    "Übung",
    "تدريب",
    "Tür",
    "ابدأ بصوت إي ثم دوّر شفتيك مع ثبات اللسان.",
    "m11",
    33,
  ],
  [
    "ß",
    "Straße",
    "شارع",
    "Fuß",
    "صوت سين. عند غياب الحرف على لوحة المفاتيح اكتب ss.",
    "m12",
    34,
  ],
];
const minis = [
  ["Bitte", "من فضلك"],
  ["Danke", "شكرًا"],
  ["Entschuldigung", "عذرًا"],
  ["ja", "نعم"],
  ["nein", "لا"],
];
function pre(j = 0, stage = 0) {
  let [ph, word, tr, other, info, clip, sample] = soundLessons[j];
  labOpen("pre", { j, stage });
  rememberAction("pre:" + j);
  let pos = word.toLowerCase().indexOf(ph.toLowerCase()),
    display =
      de(word.slice(0, pos)) +
      "<mark>" +
      de(word.slice(pos, pos + ph.length)) +
      "</mark>" +
      de(word.slice(pos + ph.length));
  let sound = clip.startsWith("a-") ? audio(clip) : hear(clip);
  let body =
    stage === 0
      ? '<div class="firstword">' +
        display +
        "</div><p>" +
        tr +
        "</p>" +
        sound +
        "<p>" +
        mixed(info) +
        "</p>" +
        (j === 3 ? hear("m0", "قارن بالصوت السابق") : "") +
        main("trace:" + j, "أتتبّع الحروف") +
        btn(
          "pre:" + (j < 2 ? 2 : 0),
          j < 2 ? "أعرف الحروف، انتقل للأصوات" : "ابدأ من الحروف",
          "text",
        )
      : "";
  if (stage === 1) {
    body =
      "<h2>" +
      de(word) +
      '</h2><p>رتّب من اليسار. اضغط الحرف التالي في الكلمة.</p><div id="trace" dir="ltr"></div><div class="keys" dir="ltr">' +
      mix([...word])
        .map((ch, n) => btn("traceChar:" + n, ch))
        .join("") +
      "</div>" +
      msgBox();
    active.line = "";
  }
  if (stage === 2) {
    let prompt =
      sample === undefined
        ? "اكتب الكلمة التي رتّبتها الآن."
        : "اسمع كلمة أخرى ثم اكتب فقط الحرف أو المقطع الذي تدرّبت عليه.";
    body =
      "<h3>" +
      prompt +
      "</h3>" +
      (sample === undefined
        ? sound
        : hear("m" + sample, "اسمع المثال الجديد")) +
      answerField() +
      main("checkPre", "تحقّق") +
      msgBox() +
      '<details class="help3"><summary>تلميح</summary>' +
      de(word) +
      " · " +
      de(ph) +
      "</details>";
  }
  openBox(
    body +
      '<details><summary>جميع الأصوات</summary><div class="choices3" dir="ltr">' +
      soundLessons
        .map((s, n) =>
          btn("pre:" + n, s[0] + " · " + s[1] + (plus().stages[n] ? " ✓" : "")),
        )
        .join("") +
      "</div></details>" +
      btn("abc", "الحروف والأرقام كاملة", "text") +
      btn("trail:0", "ابدأ أول تحيّة", "text"),
    "قبل A1 · " + (j + 1) + " من " + soundLessons.length,
    (j / soundLessons.length) * 100,
  );
}
function traceLetter(b) {
  let a = active,
    s = soundLessons[a.j][1];
  if (s[a.line.length] !== b.textContent)
    return msg("ابحث عن " + de(s[a.line.length]) + " الآن.");
  a.line += b.textContent;
  b.disabled = true;
  $("#trace").textContent = a.line;
  msg("");
  if (a.line === s) {
    activity("ترتيب الحروف", true);
    msg(main("soundTest:" + a.j, "أجرّب من الذاكرة"));
  }
}
function checkPre() {
  let a = active,
    j = a.j,
    [ph, w, tr, other, info, clip, sample] = soundLessons[j],
    x = $("#input3").value;
  if (!x.trim()) return msg("اكتب محاولتك أولًا.");
  let target = sample === undefined ? w : ph;
  let ok =
    norm(x) === norm(target) ||
    (sample !== undefined && norm(x) === norm(other));
  activity("نطق", ok, "", !!a.help, !a.failed);
  if (!ok) {
    a.failed = true;
    return msg(
      "اسمع المقطع من جديد. " +
        de(ph) +
        " " +
        (sample === undefined
          ? audio(clip.startsWith("a-") ? clip : "0-0")
          : hear(clip)),
    );
  }
  plus().stages[j] = true;
  clearAction("pre:" + j);
  save();
  openBox(
    buddy() +
      "<h2>" +
      de(sample === undefined ? w : other) +
      "</h2><p>تدرّبت على " +
      de(ph) +
      "</p>" +
      (j < 12
        ? main("pre:" + (j + 1), "الصوت التالي")
        : main("trail:0", "أول لقاء")) +
      btn("close", "حفظ وخروج", "text"),
    "تدريب الأصوات",
    100,
  );
}

function trail(d) {
  if (d === 0) return beginBasics(0);
  if (d >= 5) return story(0, 0, false, d);
  const def = [
    [],
    ["0-0", "0-5"],
    ["0-3", "0-r1"],
    ["0-4", "0-3"],
    ["0-1", "0-2"],
  ][d];
  labOpen("trail", { d, list: def, pos: 0 });
  rememberAction("trail:" + d);
  trailCard(false);
}
function trailCard(question) {
  let a = active,
    w = byId[a.list[a.pos]],
    v = places[plus().track],
    desc = [
      "",
      a.pos ? "تغادر الآن. ودّع " + v + "." : "التقيت " + v + ". حيّه.",
      a.pos ? "تخيّل أن اسمك عمر. عرّف بنفسك." : "كيف تبدأ جملة «اسمي»؟",
      a.pos ? "بأي عبارة تبدأ الإجابة؟" : "اسأل " + v + " عن اسمه.",
      a.pos
        ? "الساعة الثامنة مساءً. قل «مساء الخير»."
        : "الساعة الثامنة صباحًا. قل «صباح الخير».",
    ][a.d];
  Object.assign(a, {
    w,
    help: false,
    failed: false,
    verb: false,
    transfer: false,
    ask: question,
  });
  let sk =
    a.d === 4
      ? '<div class="hours ' +
        (a.pos ? "evening" : "") +
        '">' +
        I(a.pos ? "Star" : "Lightbulb", 30) +
        "<bdi>" +
        (a.pos ? "20:00" : "08:00") +
        "</bdi></div>"
      : "";
  if (a.d === 1)
    sk =
      '<div aria-hidden="true" class="greetingScene ' +
      (a.pos ? "leaving" : "") +
      '"><div>' +
      buddy(66) +
      "</div></div>";
  if (a.d === 2 && !question && !a.pos) sk = model(course[0]);
  openBox(
    sk +
      "<h3>" +
      desc +
      "</h3>" +
      (question
        ? answerField() + main("tryTrail", "تحقّق") + helpFor(w) + msgBox()
        : '<div class="firstword">' +
          audio(w.id) +
          de(w.g) +
          "</div><p>" +
          w.a +
          "</p><p>اسمع، كرّر بصوتك، ثم أخفِ الجواب.</p>" +
          main("askTrail", "أخْفِ العبارة")),
    "اليوم " + (a.d + 1) + " · " + weekNames[a.d],
    ((a.pos + (question ? 0.5 : 0)) / 2) * 100,
  );
}
function tryTrail() {
  let a = active,
    w = a.w,
    t = $("#input3").value;
  if (!t.trim()) return msg("جرّب أولًا أو اطلب تلميحًا.");
  let ok =
    norm(t) === norm(w.g) ||
    (w.id === "0-r1" &&
      ["mein name ist omar", "ich bin omar"].includes(norm(t)));
  recall(w.id, ok, "تدريب", !!a.help, !a.failed, false);
  if (!ok) {
    a.failed = true;
    return msg(smartHint(t, w));
  }
  if (++a.pos < 2) trailCard(false);
  else if (a.d >= 2) transferTask(a.d);
  else finishTrail(a.d);
}
function finishTrail(d) {
  let z = plus();
  z.walkWeek = true;
  if (!z.intro[d]) earn(3);
  z.intro[d] = true;
  delete z.resume;
  save();
  active = null;
  render();
  openBox(
    buddy(97) +
      "<h2>أنجزت مهمة اليوم " +
      (d + 1) +
      "</h2><p>" +
      weekNames[d] +
      "</p>" +
      (d === 6
        ? '<p>احتفظ بجملة نجحت في قولها في دفتر الوحدة الأولى.</p><input id="weekNote" dir="ltr" maxlength="180" placeholder="Deutsch …">' +
          btn("weekNote", "أضف إلى دفتري", "outline")
        : "") +
      main("end", "اختم يومي") +
      btn(
        d < 6 ? "trail:" + (d + 1) : "start:0:0",
        d < 6 ? "أكمل إلى المهمة التالية" : "ابدأ الوحدات",
        "text",
      ),
    "أسبوع البداية",
    100,
  );
}
function smartHint(x, w) {
  if (w.id === "0-1" && norm(x) === "hallo")
    return "التحيّة مقبولة. جرّب الآن عبارة الصباح ذات الكلمتين.";
  if (
    ["0-1", "0-2"].includes(w.id) &&
    /morgen|abend/i.test(x) &&
    norm(x) !== norm(w.g) &&
    !norm(x).includes(norm(w.g).split(" ")[1])
  )
    return (
      "انتبه للتوقيت. " + de("Morgen") + " للصباح و" + de("Abend") + " للمساء."
    );
  if (/ich\s+hei(ß|ss)t\b/i.test(x)) return verbHint(active);
  return mistakes(x, w.g) + audio(w.id);
}
function practice(mode = "due", id = "") {
  let all = Object.keys(st.cards).map((k) => byId[k]),
    z = plus(),
    list;
  if (mode === "one") list = [byId[id]];
  else if (mode === "light") {
    let known = all.sort((a, b) => remembered(b.id) - remembered(a.id));
    list = [...new Set([...known, ...course[0].words])].slice(0, 3);
  } else if (mode === "miss")
    list = words.filter((w) => z.mem[w.id]?.miss || remembered(w.id) === 1);
  else if (mode === "due") list = due();
  else list = all;
  if (!list.length) list = course[st.unit].words.slice(0, 2);
  let ids = (mode === "light" ? list : mix(list))
    .slice(0, mode === "due" ? 8 : 12)
    .map((w) => w.id);
  labOpen("drill", { mode, ids, pos: 0, attempts: 0, clears: 0 });
  drill();
}
function drill() {
  let a = active,
    w = byId[a.ids[a.pos]],
    newWord = !st.cards[w.id],
    ear = a.pos % 3 === 1 && a.mode !== "one";
  Object.assign(a, { w, failed: false, help: newWord, ear, locked: false });
  let prompt = ear
    ? "<h3>اكتب ما تسمع</h3>" + audio(w.id, true)
    : '<h3>اكتب العبارة بالألمانية</h3><h2 class="meaning">' + w.a + "</h2>";
  if (newWord)
    prompt =
      "<p>عبارة جديدة، اسمعها وانسخها أولًا</p>" +
      de(w.g) +
      audio(w.id) +
      "<p>" +
      w.a +
      "</p>";
  openBox(
    prompt +
      answerField() +
      main("tryDrill", "تحقّق") +
      helpFor(w) +
      msgBox() +
      btn("end", "يكفيني اليوم", "text"),
    (a.mode === "light" ? "يوم خفيف" : "مراجعة") +
      " · " +
      (a.pos + 1) +
      " من " +
      a.ids.length,
    (a.pos / a.ids.length) * 100,
  );
}
function tryDrill() {
  let a = active,
    w = a.w,
    x = $("#input3").value;
  if (a.locked) return;
  if (!x.trim()) return msg("اكتب ما تتذكره، أو اطلب تلميحًا.");
  let ok = norm(x) === norm(w.g),
    first = !a.failed,
    help = !!a.help,
    wasDue = st.cards[w.id]?.due <= day();
  recall(w.id, ok, a.ear ? "استماع" : "استرجاع", help, first);
  if (!ok) {
    a.failed = true;
    return msg(smartHint(x, w));
  }
  a.locked = true;
  $("#input3").disabled = true;
  if (!help && first) {
    a.clears++;
    if (wasDue) earn(2);
  }
  today().reviewed = true;
  save();
  msg(
    badge(w.id) +
      "<p>" +
      de(w.g) +
      " · " +
      w.a +
      "</p>" +
      main("moreDrill", "متابعة"),
  );
}
function nextDrill() {
  let a = active;
  if (++a.pos < a.ids.length) {
    let id = queueCard();
    if (a.mode !== "light" && id && id !== a.ids[a.pos])
      return extraReview(id, drill);
    return drill();
  }
  if (a.mode === "light") return lightFinish();
  let id = queueCard();
  if (id) return extraReview(id, () => endDrill(a));
  endDrill(a);
}
function endDrill(a) {
  let t = a.clears + " من " + a.ids.length + " من أول محاولة دون تلميح.";
  active = null;
  render();
  openBox(
    buddy() +
      "<h2>انتهت المراجعة</h2><p>" +
      t +
      "</p>" +
      main("close", "العودة") +
      btn("end", "اختم يومي", "text"),
    "محصّلة المراجعة",
    100,
  );
}
function lightFinish() {
  labOpen("light");
  openBox(
    "<h2>جملة واحدة ثم ننتهي</h2>" +
      model(course[st.unit]) +
      "<p>اسمعها وردّدها مرة واحدة.</p>" +
      main("lightDone", "ردّدت الجملة") +
      btn("close", "العودة إلى الدروس", "text"),
    "يوم خفيف",
    90,
  );
}
function errorPage() {
  let z = plus(),
    list = words
      .filter((w) => z.mem[w.id]?.miss || remembered(w.id) === 1)
      .sort((x, y) => remembered(x.id) - remembered(y.id));
  return (
    '<section class="card"><div class="between"><h3>' +
    I("NotebookPen") +
    "دفتر الأخطاء</h3>" +
    tag(list.length + " بطاقة") +
    "</div><p>يفصل الدفتر بين التذكّر الحر والتصحيح بعد المساعدة. تبقى البطاقة هنا لمتابعة تحسّنك.</p>" +
    (list.length
      ? btn("drill:miss", "راجع أخطائي", "outline")
      : "<p>عند أول خطأ أو تلميح ستجد البطاقة هنا.</p>") +
    list
      .map((w) =>
        btn(
          "drill:one:" + w.id,
          '<span class="grow">' +
            de(w.g) +
            "<small>" +
            esc(z.mem[w.id].reason) +
            " · " +
            z.mem[w.id].miss +
            " أخطاء</small></span>" +
            badge(w.id) +
            I("ChevronLeft", 15),
          "row missrow",
        ),
      )
      .join("") +
    Object.keys(z.sentences)
      .filter((k) => course[k])
      .map((i) =>
        stepRow(
          "start:" + i + ":1",
          course[i].title,
          "راجع الإملاء · " + esc(z.sentences[i]) + " أخطاء",
          "Pencil",
        ),
      )
      .join("") +
    "</section>"
  );
}
function drillPage() {
  let n = due().length;
  return (
    '<section class="card center"><div class="medal">' +
    I("Layers", 40) +
    "</div><h2>" +
    (missedWeek()
      ? "أهلًا بعودتك"
      : n
        ? "حان وقت المراجعة"
        : "أنهيت المراجعات المستحقّة") +
    "</h2><p>" +
    (missedWeek()
      ? "نبدأ بثلاث بطاقات فقط."
      : n
        ? "راجع حتى 8 بطاقات في الجولة."
        : "يمكنك التدرّب قبل موعدك التالي.") +
    "</p>" +
    main(
      missedWeek() ? "light" : n ? "drill:due" : "drill:all",
      "ابدأ المراجعة",
    ) +
    "<details><summary>كيف تعمل المراجعة؟</summary><p>بعد التلميح أو الخطأ تعود البطاقة بعد سؤالين في التدريب أو عند مراجعة الغد. الإجابة المستقلة تباعد الموعد إلى 1، 3، 7، 14، 30 ثم 60 يومًا. الاختيارات وحدها لا تثبت الحفظ.</p></details></section>" +
    errorPage()
  );
}

function answerField() {
  return (
    field() +
    '<div class="wrap" dir="ltr">' +
    ["ä", "ö", "ü", "ß"].map((l, i) => btn("symbol:" + i, l, "text")).join("") +
    "</div>"
  );
}
function transferTask(d) {
  let task =
    d === 2
      ? "الآن عرّف بنفسك باسم تختاره غير عمر."
      : d === 3
        ? "أجب عن سؤاله باسمك، ثم اسأله عن اسمه."
        : "قابلت جارك الآن. حيّه حسب الساعة.";
  let morning = Math.random() < 0.5;
  let prompt =
    d === 3
      ? hear("m17", "استمع إلى زميلك")
      : d === 4
        ? '<div class="hours ' +
          (morning ? "" : "evening") +
          '"><bdi>' +
          (morning ? "09:15" : "21:30") +
          "</bdi></div>"
        : "";
  let solution =
    d === 2
      ? "Ich heiße Ali."
      : d === 3
        ? "Ich heiße Sara. Wie heißt du?"
        : morning
          ? "Guten Morgen"
          : "Guten Abend";
  labOpen("transfer", { d, morning, solution, failed: false });
  openBox(
    prompt +
      "<h3>" +
      task +
      "</h3>" +
      answerField() +
      main("judgeTransfer", "تحقّق") +
      msgBox() +
      '<details class="help3"><summary>أحتاج مثالًا</summary>' +
      de(solution) +
      "</details>",
    "موقف جديد",
    85,
  );
}
function judgeTransfer() {
  let a = active,
    d = a.d,
    v = $("#input3").value,
    t = norm(v);
  if (!t || a.locked) return;
  let name = t.replace(/ (und du|wie heisst du|wie ist dein name)$/, "");
  let ok =
    d === 2
      ? personName(v) && !t.endsWith(" omar")
      : d === 3
        ? name !== t && personName(name)
        : t === norm(a.solution);
  let id = d === 2 ? "0-r1" : d === 3 ? "0-4" : a.morning ? "0-1" : "0-2";
  recall(id, ok, "موقف", !!a.help, !a.failed, true);
  if (!ok) {
    let hint =
      d === 4
        ? smartHint(t, byId[id])
        : d === 2
          ? "استعمل اسمًا من اختيارك بدل عمر."
          : "اكتب جملة اسمك ثم سؤالًا عن اسمه. يمكنك أن تسأله باختصار " +
            de("Und du?");
    if (/ich heisst/.test(t)) hint = verbHint(a);
    a.failed = true;
    return msg(hint);
  }
  a.locked = true;
  finishTrail(d);
}
function verbHint(a) {
  if (!a.verb) {
    a.verb = true;
    return "أيّ نهاية تناسب الفعل مع " + de("ich") + "؟ جرّب مرة أخرى.";
  }
  return (
    de("ich heiße") +
    " · " +
    de("du heißt") +
    "<p>أعد بناء الجملة مع الاسم المطلوب.</p>"
  );
}
function transferDetails(rows) {
  const labels = ["التحية", "الاسم", "السؤال", "الوداع"],
    ids = [["0-0", "0-1", "0-2", "0-r0"], ["0-r1"], ["0-4"], ["0-5", "0-r2"]];
  return (
    "<details><summary>كيف كان أدائي في التعارف؟</summary>" +
    labels
      .map((label, j) => {
        let a = rows.filter((t) => ids[j].includes(t.id));
        return (
          "<p>" +
          label +
          " · " +
          (a.length
            ? a.filter((t) => t.ok && !t.help).length + " من " + a.length
            : "لم تُجرّب") +
          "</p>"
        );
      })
      .join("") +
    "</details>"
  );
}
