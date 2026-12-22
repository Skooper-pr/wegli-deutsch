"use strict";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("#modal");
const I = (name, n = 21) =>
  '<svg width="' +
  n +
  '" height="' +
  n +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[name]
    .map(
      ([tag, a]) =>
        "<" +
        tag +
        " " +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const de = (t) => '<bdi lang="de" dir="ltr">' + esc(t) + "</bdi>";
const btn = (cmd, label, cl = "", title = "") =>
  '<button type="button" class="' +
  cl +
  '" data-do="' +
  cmd +
  '" ' +
  (title ? 'aria-label="' + title + '" title="' + title + '"' : "") +
  ">" +
  label +
  "</button>";
const main = (cmd, label) => btn(cmd, label, "primary");
const course = rows.map(([title, w, text, tr, quiz, rule, ex, task], i) => ({
  title,
  words: w.split(";").map((p, j) => {
    let [g, a] = p.split("=");
    return { g, a, i, j, id: i + "-" + j };
  }),
  text,
  tr,
  quiz: quiz.split("~"),
  rule,
  ex,
  task,
  i,
}));
const words = course.flatMap((c) => c.words),
  byId = Object.fromEntries(words.map((w) => [w.id, w]));
const levels = ["A1", "A2", "B1", "B2"],
  names = ["مبتدئ", "أساسي", "متوسط", "فوق المتوسط"];
const steps = [
    "الكلمات والعبارات",
    "الاستماع والإملاء",
    "القراءة والقواعد",
    "المحادثة والكتابة",
  ],
  symbols = ["BookOpen", "Headphones", "BookText", "Mic"],
  mins = [5, 6, 7, 10];
const KEY = "wegli-deutsch-v1",
  initial = () => ({
    v: 1,
    unit: 0,
    goal: 30,
    done: {},
    sessions: {},
    cards: {},
    days: {},
    notes: {},
    tests: {},
    star: [],
    log: {},
  });
let st = initial(),
  page = 0,
  lev = 0,
  filter = 0,
  active = null,
  noticeTimer,
  storageOk = true,
  nowDay = day(),
  recording = null,
  blobUrl = "",
  player = null;
function day(offset = 0) {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
const obj = (x) => x && typeof x === "object" && !Array.isArray(x);
function valid(s) {
  const range = (x, max) => Number.isInteger(x) && x >= 0 && x < max;
  return (
    obj(s) &&
    s.v === 1 &&
    range(s.unit, 48) &&
    [10, 15, 20, 30, 45, 60, 90].includes(s.goal) &&
    ["done", "sessions", "cards", "days", "notes", "tests", "log"].every((k) =>
      obj(s[k]),
    ) &&
    Array.isArray(s.star) &&
    s.star.every((id) => Object.hasOwn(byId, id)) &&
    Object.entries(s.cards).every(
      ([id, c]) =>
        Object.hasOwn(byId, id) &&
        obj(c) &&
        range(c.n, 7) &&
        /^\d{4}-\d\d-\d\d$/.test(c.due),
    ) &&
    Object.entries(s.days).every(
      ([d, v]) =>
        /^\d{4}-\d\d-\d\d$/.test(d) &&
        obj(v) &&
        [v.xp, v.num, v.sec].every((x) => range(x, 1e7)),
    ) &&
    Object.entries(s.sessions).every(
      ([k, x]) =>
        /^\d+-[0-3]$/.test(k) &&
        obj(x) &&
        range(x.pos, [12, 7, 3, 2][+k.split("-")[1]]) &&
        range(x.err, 100000),
    ) &&
    Object.values(s.tests).every((x) => range(x, 13)) &&
    Object.values(s.notes).every((x) => typeof x === "string") &&
    Object.values(s.log).every((x) => typeof x === "string")
  );
}
try {
  let s = JSON.parse(localStorage.getItem(KEY));
  if (valid(s)) st = s;
} catch {
  storageOk = false;
}
lev = Math.floor(st.unit / 12);
function toast(text) {
  if (modal.open) {
    let warn = document.createElement("p");
    warn.textContent = text;
    modal.append(warn);
    return;
  }
  $("#notice").textContent = text;
  $("#notice").classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $("#notice").classList.remove("show"), 3800);
}
window.addEventListener("storage", (e) => {
  if (e.key === KEY && e.newValue) {
    try {
      let v = JSON.parse(e.newValue);
      if (valid(v)) {
        dispose();
        active = null;
        if (modal.open) modal.close();
        st = v;
        render();
        toast("تم تحديث التقدم من نافذة أخرى");
      }
    } catch {}
  }
});
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
    storageOk = true;
  } catch {
    storageOk = false;
    toast("تعذّر الحفظ في المتصفح. صدّر نسخة احتياطية من الإعدادات.");
  }
}
function today() {
  return (st.days[day()] ??= { num: 0, xp: 0, sec: 0 });
}
function earn(x) {
  today().xp += x;
  save();
}
function streak() {
  let n = 0,
    k = today().closed ? 0 : -1;
  while (st.days[day(k--)]?.closed) n++;
  return n;
}
const due = () => words.filter((w) => st.cards[w.id]?.due <= day());
const complete = (i) => steps.filter((a, k) => st.done[i + "-" + k]).length;
const count = (l) =>
  course.slice(l * 12, l * 12 + 12).reduce((n, c) => n + complete(c.i), 0);
const bar = (p) =>
  '<div class="bar"><i style="width:' + Math.min(100, p) + '%"></i></div>';
const tag = (t, cl = "") => '<span class="tag ' + cl + '">' + t + "</span>";
const audio = (id, big = false) =>
  btn(
    "say:" + id,
    I("Volume2", big ? 35 : 20),
    big ? "speak big" : "speak",
    "استمع بالألمانية",
  );
const link = (url, t) =>
  '<a target="_blank" rel="noopener noreferrer" href="' +
  url +
  '">' +
  t +
  I("ArrowUpRight", 16) +
  "</a>";
const tabs = [
    "الرئيسية",
    "مسار التعلّم",
    "المراجعة",
    "قاموسي",
    "خطة الدراسة",
    "تقدّمي",
    "الإعدادات",
  ],
  navIcons = [
    "House",
    "Route",
    "Layers",
    "BookMarked",
    "ClipboardList",
    "ChartNoAxesColumn",
    "Settings",
  ];
function render() {
  let c = course[st.unit],
    l = Math.floor(c.i / 12),
    d = today(),
    xp = Object.values(st.days).reduce((n, v) => n + v.xp, 0);
  let nav = (k) =>
    btn(
      "nav:" + k,
      I(navIcons[k], 22) +
        "<span>" +
        tabs[k] +
        "</span>" +
        (k === 2 && due().length ? "<small>" + due().length + "</small>" : ""),
      page === k ? "selected" : "",
      tabs[k],
    );
  app.innerHTML =
    '<aside><div class="brand"><img src="logo.svg" alt="">Wegli</div><nav>' +
    [0, 1, 2, 3, 4, 5].map(nav).join("") +
    "</nav><footer>" +
    nav(6) +
    "</footer></aside><main><header><div><h1>" +
    (page ? tabs[page] : 'مرحبًا بك! <span class="wave">👋</span>') +
    "</h1>" +
    (page
      ? ""
      : '<div class="date">' +
        I("CalendarDays", 16) +
        new Date().toLocaleDateString("ar-DZ-u-nu-latn", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }) +
        "</div>") +
    '</div><div class="stats">' +
    btn(
      "nav:5",
      '<b class="fire">' + I("Flame") + "</b>" + streak(),
      "",
      "أيام متتالية",
    ) +
    btn(
      "nav:5",
      '<b class="bolt">' + I("Zap") + "</b><bdi>" + xp + " XP</bdi>",
      "",
      "نقاط الخبرة",
    ) +
    "<i></i>" +
    btn(
      "nav:1",
      '<span class="flag"></span>' + levels[l] + I("ChevronDown", 14),
      "",
      "المستوى الحالي",
    ) +
    btn("nav:6", I("Settings"), "mob", "الإعدادات") +
    "</div></header>" +
    (storageOk ? "" : "<p>الحفظ المحلي غير متاح. استخدم النسخ الاحتياطي.</p>") +
    [home, path, review, dictionary, plan, progress, settings][page](c, l, d) +
    "</main>";
}
function home(c, l, d) {
  let k = steps.findIndex((_, k) => !st.done[c.i + "-" + k]);
  let resume = steps.findIndex(
    (_, j) => st.sessions[c.i + "-" + j] && !st.done[c.i + "-" + j],
  );
  if (resume >= 0) k = resume;
  let done = k < 0;
  let command = done ? "nextUnit" : "start:" + c.i + ":" + k;
  let label = done
    ? c.i % 12 === 11
      ? "اختبار المستوى"
      : "الوحدة التالية"
    : st.sessions[c.i + "-" + k]
      ? "تابع الدرس"
      : k
        ? "ابدأ التمرين"
        : "ابدأ الدرس";
  let linkPath = btn("nav:1", "كل الوحدات " + I("ChevronLeft", 16), "text");
  let w =
    words[
      Object.keys(st.days).filter((key) => key < day() && st.days[key].closed)
        .length % words.length
    ];
  return (
    '<div class="grid"><div><section class="hero">' +
    tag(
      "<bdi>" + levels[l] + "</bdi> &nbsp;•&nbsp; الوحدة " + ((c.i % 12) + 1),
    ) +
    "<h2>" +
    c.title +
    '</h2><div class="meta">' +
    I("BookOpen", 17) +
    " 4 دروس &nbsp; " +
    I("Clock", 16) +
    " 28 دقيقة</div>" +
    main(command, I(done ? "ArrowLeft" : "Play", 19) + label) +
    '</section><div class="between sectionTitle"><h2>دروس الوحدة</h2>' +
    linkPath +
    '</div><div class="lessons">' +
    steps
      .map((name, j) => {
        let fin = st.done[c.i + "-" + j],
          on = j === k;
        return btn(
          "start:" + c.i + ":" + j,
          '<span class="tile t' +
            j +
            '">' +
            I(symbols[j], 25) +
            '</span><span class="grow"><strong>' +
            name +
            "</strong><small>الدرس " +
            (j + 1) +
            " &nbsp; • &nbsp; " +
            mins[j] +
            " دقائق</small></span>" +
            (fin ? I("CircleCheck") : on ? tag("الآن") : "") +
            I("ChevronLeft", 18),
          "lesson " + (on ? "current" : "") + (fin ? " finished" : ""),
        );
      })
      .join("") +
    '</div></div><div class="rail">' +
    goal(d) +
    '<section class="card word"><div class="between"><h3>' +
    I("Lightbulb") +
    "كلمة اليوم</h3>" +
    star(w) +
    '</div><div class="between"><div><strong>' +
    de(w.g) +
    "</strong><p>" +
    w.a +
    "</p></div>" +
    audio(w.id) +
    "</div>" +
    btn("nav:3", "افتح القاموس " + I("ChevronLeft", 16), "text") +
    "</section>" +
    btn(
      "nav:2",
      I("Layers") +
        ' مراجعة اليوم <span class="grow"></span>' +
        due().length +
        I("ChevronLeft", 16),
      "card line",
    ) +
    "</div></div>"
  );
}
function week() {
  const index = (new Date().getDay() + 6) % 7;
  return (
    '<div class="week">' +
    ["ن", "ث", "ر", "خ", "ج", "س", "ح"]
      .map((s, j) => {
        let v = day(j - index);
        return (
          '<div class="' +
          (j === index ? "isToday " : "") +
          (st.days[v]?.closed ? "closed" : "") +
          '" title="' +
          v +
          '">' +
          s +
          "<b>" +
          (st.days[v]?.closed ? I("Check", 15) : Number(v.slice(-2))) +
          "</b></div>"
        );
      })
      .join("") +
    "</div>"
  );
}
function goal(d) {
  let n = Math.floor(d.sec / 60),
    pct = Math.min(100, Math.floor((d.sec / 60 / st.goal) * 100));
  return (
    '<section class="card goal"><div class="between"><h3>' +
    I("Target", 22) +
    "هدف اليوم</h3>" +
    btn("nav:6", I("Pencil", 17), "muted", "تغيير الهدف") +
    '</div><div class="meter"><div class="ring" style="--p:' +
    pct +
    '%"><strong>' +
    pct +
    "%</strong></div><div><strong>" +
    n +
    " <small>من " +
    st.goal +
    " دقيقة</small></strong><p>" +
    d.num +
    " دروس مكتملة</p></div></div>" +
    week() +
    btn(
      "end",
      I(d.closed ? "CircleCheck" : "CheckCheck") +
        (d.closed ? "تم ختم اليوم" : "اختم يومي"),
      "outline wide",
    ) +
    "</section>"
  );
}
function path() {
  return (
    '<div class="between wrap"><p>اختر وحدة للبدء أو لمراجعتها.</p>' +
    btn("abc", "الحروف والأرقام " + I("Languages"), "text") +
    '</div><div class="tabs">' +
    levels
      .map((x, i) =>
        btn("level:" + i, x + " · " + names[i], i === lev ? "selected" : ""),
      )
      .join("") +
    '</div><section class="card"><div class="between"><h3>' +
    names[lev] +
    " " +
    levels[lev] +
    "</h3><small>" +
    count(lev) +
    " من 48 درسًا</small></div>" +
    bar((count(lev) / 48) * 100) +
    course
      .slice(lev * 12, lev * 12 + 12)
      .map((c) =>
        btn(
          "unit:" + c.i,
          '<b class="number">' +
            (complete(c.i) === 4 ? I("Check") : (c.i % 12) + 1) +
            '</b><strong class="grow">' +
            c.title +
            "</strong>" +
            (st.unit === c.i ? tag("الحالية") : "") +
            '<small dir="ltr">' +
            complete(c.i) +
            " / 4</small>" +
            I("ChevronLeft", 17),
          "row",
        ),
      )
      .join("") +
    btn(
      "test:" + lev,
      I("Trophy") +
        "اختبار " +
        levels[lev] +
        (st.tests[lev] != null
          ? " · أفضل نتيجة " + st.tests[lev] + " من 12"
          : ""),
      "outline wide",
    ) +
    "</section>"
  );
}
function review() {
  let n = due().length,
    all = Object.keys(st.cards).length;
  return (
    '<section class="card center"><div class="medal">' +
    I("Layers", 42) +
    "</div><h2>" +
    (n ? n + " بطاقة بانتظارك" : "لا توجد بطاقات مستحقة الآن") +
    "</h2><p>" +
    (all
      ? "جرّب استرجاع المعنى قبل كشف الجواب. البطاقات المحفوظة في جدولك " +
        all +
        "."
      : "ابدأ درس الكلمات لتدخل بطاقاتك جدول المراجعة.") +
    "</p>" +
    main(
      n ? "rev:due" : all ? "rev:all" : "nav:0",
      n ? "ابدأ المراجعة" : all ? "تدريب إضافي" : "افتح دروس اليوم",
    ) +
    '</section><section class="card prose"><h3>متى تعود البطاقة؟</h3><p>بعد الإجابة الصحيحة تعود بعد يوم، ثم 3 و7 و14 و30 و60 يومًا. إذا نسيت كلمة تعود اليوم. التدريب الإضافي لا يؤجّل المراجعات.</p>' +
    btn("nav:3", "تصفّح الكلمات " + I("ArrowLeft", 16), "text") +
    "</section>"
  );
}
function star(w) {
  let on = st.star.includes(w.id);
  return btn(
    "star:" + w.id,
    I("Bookmark", 20),
    on ? "gold" : "muted",
    on ? "إزالة من المحفوظات" : "حفظ الكلمة",
  );
}
function dictionary() {
  return (
    '<div class="between search">' +
    I("Search") +
    '<input type="search" id="find" placeholder="ابحث بالعربية أو بالألمانية" aria-label="البحث في القاموس"></div><div class="tabs">' +
    ["الكل", ...levels, "المحفوظة"]
      .map((x, j) => btn("filter:" + j, x, j === filter ? "selected" : ""))
      .join("") +
    '</div><div id="results" class="card">' +
    results("") +
    "</div>"
  );
}
function results(q) {
  let list = words.filter(
    (w) =>
      (!filter ||
        (filter === 5
          ? st.star.includes(w.id)
          : Math.floor(w.i / 12) === filter - 1)) &&
      norm(w.a + " " + w.g).includes(norm(q)),
  );
  return (
    '<div class="between"><small>' +
    list.length +
    " بطاقة</small>" +
    btn("abc", "الحروف والأرقام " + I("Languages"), "text") +
    "</div>" +
    list
      .map(
        (w) =>
          '<div class="row">' +
          audio(w.id) +
          '<strong class="grow">' +
          de(w.g) +
          "</strong><span>" +
          w.a +
          "</span>" +
          star(w) +
          "</div>",
      )
      .join("") +
    (list.length
      ? ""
      : "<p>لا توجد بطاقات هنا. جرّب كلمة أخرى أو احفظ بطاقة من القاموس.</p>")
  );
}
const goethe = "https://www.goethe.de/ins/de/en/prf/exc.html";
function plan() {
  return (
    '<section class="card prose"><h2>من الصفر إلى B2</h2><p>ابدأ بالحروف، ثم ادرس وحدة في الأسبوع مع دروس VHS ومحادثة حقيقية. جرّب 6 أيام في الأسبوع، 90 دقيقة يوميًا. قسّمها إلى 30 دقيقة هنا و60 دقيقة للتوسّع. إذا كان وقتك أقل، مدّد الوحدة إلى أسبوعين أو أكثر.</p><p>يقدّر معهد غوته الوصول إلى B2 بنحو 600 إلى 800 حصة من 45 دقيقة، أي 450 إلى 600 ساعة تدريس. عند 9 ساعات أسبوعيًا يعادل ذلك حسابيًا 50 إلى 67 أسبوعًا. قد تحتاج أكثر في الدراسة الذاتية.</p>' +
    btn("abc", I("Volume2") + " ابدأ بالحروف والأرقام", "outline") +
    '</section><section class="card prose"><h3>الأسبوع الأول خطوة بخطوة</h3><ol>' +
    [
      "اسمع الحروف وجرّب كتابة اسمك. تعلّم تحيات الوحدة الأولى واسترجعها من الذاكرة.",
      "راجع بطاقات الأمس. استمع دون النظر للنص، ثم أعد المقطع وقلّد المتحدث وأكمل الإملاء.",
      "اقرأ الحوار وأجب قبل كشف الترجمة. غيّر الاسم في المثال ورتّب الجملة من جديد.",
      "سجّل تعريفك بنفسك ثم اكتبه. قارنه بالمثال وصحّح خطأ واحدًا.",
      "تبادل التحية والأسئلة مع شريك لعشر دقائق. اطلب تصحيح جملة وسجّل الصياغة الصحيحة.",
      "مثّل اللقاء دون مساعدة، واكتب الحوار من الذاكرة. راجع الأخطاء واختم اليوم.",
      "استرح أو استدرك ما فاتك. كرّر هذا الترتيب مع موضوع كل وحدة جديدة.",
    ]
      .map((t) => "<li>" + t + "</li>")
      .join("") +
    '</ol><h3>كيف تستثمر 90 دقيقة؟</h3><p>10 دقائق مراجعة، 20 للدرس والتطبيق، 30 لدورة VHS، 15 للاستماع والتقليد، و15 للحديث أو الكتابة. مرّتين أسبوعيًا خصّص آخر نصف ساعة للحوار مع شريك أو لتصحيح كتابتك مع معلّم.</p></section><section class="card prose"><h3>متى أنتقل إلى المرحلة التالية؟</h3>' +
    levels
      .map(
        (s, i) =>
          '<div class="stage"><h3>' +
          tag(s) +
          names[i] +
          "</h3><p>" +
          [
            "تعرّف بنفسك دقيقة، وافهم سعرًا وموعدًا، واكتب رسالة قصيرة. تمرّن على أدوات الأسماء والفعل في الموقع الثاني.",
            "احكِ يومًا مضى، وعدّل موعدًا هاتفيًا، واكتب طلبًا واضحًا. راجع الماضي والداتيف والجمل التابعة.",
            "لخّص خبرًا وقصّ تجربة وقدّم رأيًا لثلاث دقائق. اكتب نصًا مترابطًا من 100 كلمة وأعد كتابته بعد التصحيح.",
            "قارن مصدرين وناقش اعتراضًا تلقائيًا. قدّم عرضًا لأربع دقائق واكتب رأيًا من 150 كلمة ورسالة رسمية في وقت محدود.",
          ].at(i) +
          '</p><div class="wrap">' +
          btn("level:" + i, "وحدات " + s, "text") +
          link(
            "https://" +
              ["a1", "a2", "b1", "b2-beruf"][i] +
              ".vhs-lernportal.de/wws/home.php",
            "دورة VHS " + (i === 3 ? "المهنية" : "") + " " + s,
          ) +
          "</div></div>",
      )
      .join("") +
    "<p>كل أربع وحدات جرّب مهمة جديدة بلا ترجمة. في نهاية المستوى استهدف 10 من 12 في اختبار التطبيق، ثم حلّ نموذجين مختلفين من غوته بتوقيت حقيقي. راجع نتائج المهارات الأربع مع مصحّح خصوصًا الكلام والكتابة. أعد أضعف مهارة قبل الانتقال. نتيجة التطبيق للمراجعة فقط.</p>" +
    link(goethe, "نماذج غوته الرسمية لكل مستوى") +
    '</section><section class="card prose"><h3>مصادر الخطة</h3>' +
    link(
      "https://www.goethe.de/ins/de/de/prf/gzb2.cfm",
      "الساعات والمهارات المطلوبة لدى غوته",
    ) +
    link(
      "https://doi.org/10.1111/lang.12479",
      "دراسة تجميعية عن التعلّم المتباعد",
    ) +
    link(
      "https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/review-of-laboratory-studies-of-adult-second-language-vocabulary-training/18F0A5D1FFC829CE05931B2EEE83124A",
      "مراجعة أبحاث استرجاع المفردات",
    ) +
    "</section>"
  );
}
function progress() {
  const days = Object.keys(st.days)
    .filter((k) => st.days[k].closed || st.days[k].xp || st.days[k].sec)
    .sort()
    .reverse();
  return (
    '<section class="card prose"><h3>حصيلتك حتى الآن</h3><p>' +
    days.filter((k) => st.days[k].closed).length +
    " أيام مختومة · " +
    Object.keys(st.cards).length +
    " بطاقة · " +
    Math.floor(days.reduce((a, k) => a + st.days[k].sec, 0) / 60) +
    " دقيقة تدريب</p>" +
    levels
      .map(
        (x, j) =>
          '<div class="between"><strong>' +
          x +
          "</strong><small>" +
          count(j) +
          " من 48 درسًا</small></div>" +
          bar((count(j) / 48) * 100),
      )
      .join("") +
    '</section><section class="card"><h3>سجل الأيام</h3>' +
    (days
      .map((k) => {
        let d = st.days[k];
        return (
          '<div class="stage"><div class="between">' +
          de(k) +
          tag(d.closed ? "مختوم" : "تدريب") +
          "</div><p>" +
          d.num +
          " دروس · " +
          Math.floor(d.sec / 60) +
          " دقيقة · " +
          d.xp +
          " نقطة</p>" +
          esc(st.log[k]) +
          "</div>"
        );
      })
      .join("") || "<p>سيظهر سجلّك بعد أول تمرين.</p>") +
    "</section>"
  );
}
function settings() {
  return (
    '<section class="card prose"><h3>هدفك اليومي بالدقائق</h3><p>يحسب المؤقّت وقت التدريب داخل الدرس والمراجعة والاختبار عندما تكون الصفحة ظاهرة.</p><div class="tabs wrap">' +
    [10, 15, 20, 30, 45, 60, 90]
      .map((n) => btn("goal:" + n, n, n === st.goal ? "selected" : ""))
      .join("") +
    '</div></section><section class="card prose"><h3>حفظ التقدّم ونقله</h3><p>يُحفظ تقدّمك وكتاباتك في هذا المتصفح على هذا الجهاز. لن يظهر تلقائيًا على جهاز آخر. صدّر نسخة قبل مسح بيانات الموقع أو تغيير الجهاز، واستوردها في المتصفح الجديد. التسجيل الصوتي مؤقت ولا يدخل النسخة.</p><div class="wrap">' +
    main("export", I("Download") + "تصدير نسخة") +
    btn("import", I("Upload") + "استيراد نسخة", "outline") +
    '<input type="file" id="backup" accept=".json" hidden></div></section>'
  );
}
function openBox(html, title = "", p = null) {
  modal.innerHTML =
    '<div class="between top">' +
    btn("close", I("X"), "muted", "حفظ وإغلاق") +
    "<strong>" +
    title +
    '</strong><img src="logo.svg" alt="" width="35"></div>' +
    (p === null ? "" : bar(p)) +
    '<div class="body">' +
    html +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function summary() {
  let d = today();
  openBox(
    '<div class="medal">' +
      I("CalendarCheck", 44) +
      "</div><h2>" +
      (d.closed ? "اليوم مختوم" : "جاهز لختم اليوم؟") +
      "</h2><p>" +
      d.num +
      " دروس · " +
      d.xp +
      " نقطة · " +
      Math.floor(d.sec / 60) +
      ' دقيقة</p><p>تقدر ترجع لنفس التمرين لاحقًا. سيبدأ عدّاد جديد غدًا.</p><textarea id="log" placeholder="ما الذي تعلّمته اليوم؟ (اختياري)" maxlength="1000">' +
      esc(st.log[day()]) +
      '</textarea><p id="sealError" role="status"></p>' +
      main("seal", d.closed ? "حفظ الملاحظة" : "تأكيد ختم اليوم"),
    "ملخّص اليوم",
  );
}
function abc() {
  openBox(
    '<p>اضغط على الحرف لسماع مثال. قلّد الصوت قبل القراءة. انتبه إلى الفرق بين <bdi>ei</bdi> و<bdi>ie</bdi>، وبين صوتي <bdi>ch</bdi>.</p><div class="abc" dir="ltr">' +
      alphabet
        .map(
          ([a, b], j) =>
            (j === 39 ? "<h3>الأرقام</h3>" : "") +
            btn(
              "say:a-" + j,
              "<strong>" + a + "</strong> " + b + I("Volume2", 15),
            ),
        )
        .join("") +
      "</div>",
    "الحروف والأرقام",
  );
}
function mix(arr) {
  let a = arr.slice();
  for (let j = a.length - 1; j > 0; j--) {
    let k = Math.floor(Math.random() * (j + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}
function norm(t) {
  return t
    .toLowerCase()
    .trim()
    .replace(/[,.!?،؟:;ًًَُِّْ]/g, "")
    .replace(/\s+/g, " ")
    .replaceAll("ß", "ss")
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue");
}
function schedule(id, correct) {
  let n = correct ? Math.min(6, (st.cards[id]?.n || 0) + 1) : 0;
  st.cards[id] = { n, due: day([0, 1, 3, 7, 14, 30, 60][n]) };
  save();
}
function silence() {
  player?.pause();
  player = null;
}
function speak(id, slow = false) {
  silence();
  let a = (player = new Audio("audio/" + id + ".mp3"));
  a.playbackRate = slow ? 0.75 : 1;
  a.play().catch((e) => {
    if (e.name !== "AbortError")
      toast("تعذر تشغيل المقطع. تحقق من الاتصال وأعد المحاولة.");
  });
}
function stopRec() {
  if (recording) {
    recording.stop();
    recording.stream.getTracks().forEach((t) => t.stop());
    recording = null;
  }
}
function dispose() {
  silence();
  stopRec();
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  blobUrl = "";
}
function closeBox() {
  dispose();
  active = null;
  modal.close();
  render();
  save();
}
async function record() {
  if (recording) {
    stopRec();
    return;
  }
  let target = $("#rec"),
    sound = $("#mine");
  target.disabled = true;
  try {
    let stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!target.isConnected) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    let r;
    try {
      r = new MediaRecorder(stream);
    } catch (e) {
      stream.getTracks().forEach((t) => t.stop());
      throw e;
    }
    let parts = [];
    r.ondataavailable = (e) => parts.push(e.data);
    r.onstop = () => {
      if (!target.isConnected) return;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      sound.src = blobUrl = URL.createObjectURL(
        new Blob(parts, { type: r.mimeType }),
      );
      sound.hidden = false;
      target.textContent = "أعد التسجيل";
    };
    target.disabled = false;
    r.start();
    recording = r;
    target.textContent = "إيقاف التسجيل";
    setTimeout(() => {
      if (r === recording) stopRec();
    }, 300000);
  } catch {
    target.disabled = false;
    target.textContent = "تعذر التسجيل. جرّب الإذن أو تدرّب بصوت عالٍ";
  }
}
function start(i, k) {
  let key = i + "-" + k,
    s = (st.sessions[key] ??= { pos: 0, err: 0 });
  active = {
    kind: "lesson",
    i,
    k,
    key,
    s,
    len: [12, 7, 3, 2][k],
    title: steps[k],
  };
  save();
  showStep();
}
function pick(opts, ans) {
  active.opts = mix(opts);
  active.answer = ans;
  return (
    '<div class="options">' +
    active.opts
      .map((o, j) => btn("ans:" + j, "<bdi>" + esc(o) + "</bdi>", "answer"))
      .join("") +
    "</div>"
  );
}
function listen(id) {
  return (
    '<div class="listen">' +
    audio(id, true) +
    btn("slow:" + id, "ببطء", "text") +
    "</div>"
  );
}
function showStep() {
  dispose();
  let a = active,
    { kind, i, k, s, len, title } = a,
    p = s.pos,
    c = course[i],
    w = c?.words[p % 6],
    out = "";
  a.locked = false;
  a.w = null;
  a.repeat = false;
  if (kind === "rev") {
    w = a.list[p];
    a.w = w;
    out =
      '<p>قل المعنى واستعمل الكلمة في جملة</p><h2 class="term">' +
      de(w.g) +
      "</h2>" +
      audio(w.id) +
      '<div id="reveal">' +
      main("flip", "اكشف المعنى") +
      "</div>";
  } else if (kind === "test") {
    let v = a.list[p];
    c = course[v.i];
    w = v.w;
    if (p % 3 === 0)
      out =
        "<h3>ما معنى ما تسمع؟</h3>" +
        listen(w.id) +
        pick(
          c.words.map((z) => z.a),
          w.a,
        );
    if (p % 3 === 1)
      out =
        "<h3>اختر التعبير الألماني</h3><h2>" +
        w.a +
        "</h2>" +
        pick(
          c.words.map((z) => z.g),
          w.g,
        );
    if (p % 3 === 2)
      out =
        '<p class="passage">' +
        de(c.text) +
        '</p><h3 dir="auto">' +
        c.quiz[0] +
        "</h3>" +
        pick(c.quiz.slice(1), c.quiz[1]);
  } else if (k === 0 && p < 6) {
    out =
      '<div class="between">' +
      tag("عبارة " + (p + 1) + " من 6") +
      star(w) +
      '</div><h2 class="term">' +
      de(w.g) +
      "</h2>" +
      audio(w.id) +
      "<h3>" +
      w.a +
      "</h3><p>اسمع العبارة ثم كرّرها بصوتك.</p>" +
      (i < 2 ? btn("abcLesson", "مرجع الحروف والأرقام", "text") : "") +
      main("advance", p === 5 ? "اختبر ذاكرتي" : "التالي");
  } else if (k === 0 || (k === 1 && p < 6)) {
    w = c.words[(p * 5 + (k ? 2 : 1)) % 6];
    a.w = w;
    let field = k === 1 || p % 2 ? "a" : "g",
      other = field === "a" ? "g" : "a";
    let opts = [w, ...mix(c.words.filter((v) => v !== w)).slice(0, 3)];
    out = k
      ? "<h3>ماذا سمعت؟</h3>" + listen(w.id)
      : '<h3>اختر الترجمة المناسبة</h3><h2 dir="auto">' +
        esc(w[other]) +
        "</h2>";
    out += pick(
      opts.map((z) => z[field]),
      w[field],
    );
  } else if (k === 1) {
    a.answer = c.ex;
    out =
      "<h3>اكتب الجملة التي تسمعها</h3>" +
      listen(i + "-7") +
      '<input autocomplete="off" lang="de" id="dict" dir="ltr" placeholder="Deutsch …" value="' +
      esc(s.draft) +
      '"><p>يمكن كتابة ae وoe وue وss بدل ä وö وü وß.</p>' +
      main("dict", "تحقّق");
  } else if (k === 2 && p === 0) {
    out =
      '<p class="passage">' +
      de(c.text) +
      "</p>" +
      audio(i + "-6") +
      "<details><summary>الترجمة العربية</summary><p>" +
      c.tr +
      '</p></details><h3 dir="auto">' +
      c.quiz[0] +
      "</h3>" +
      pick(c.quiz.slice(1), c.quiz[1]);
  } else if (k === 2 && p === 1) {
    out =
      '<h3>لاحظ تركيب الجملة</h3><p class="passage">' +
      de(c.ex) +
      "</p>" +
      audio(i + "-7") +
      '<p class="rule">' +
      c.rule +
      "</p>" +
      main("advance", "جرّب ترتيب الجملة");
  } else if (k === 2) {
    a.parts = mix(c.ex.split(" "));
    if (a.parts.join(" ") === c.ex) a.parts.reverse();
    a.chosen = [];
    a.answer = c.ex;
    out =
      '<h3>رتّب الكلمات كما في المثال</h3><p>اضغط على كلمة في الإجابة لإعادتها.</p><div id="sort"></div>' +
      main("sortCheck", "تحقّق");
  } else if (k === 3 && p === 0) {
    out =
      '<h3>تحدّث بالألمانية</h3><p class="rule">' +
      c.task +
      '</p><details><summary>استمع إلى مثال من النص</summary><p class="passage">' +
      de(c.text) +
      "</p>" +
      audio(i + "-6") +
      '</details><button id="rec" class="outline" data-do="record">' +
      I("Mic") +
      'سجّل صوتك</button><audio id="mine" controls hidden></audio><p>قارن نطقك بالإيقاع والمخارج. التسجيل اختياري ويبقى هنا حتى تغادر الخطوة. لا يوجد تقييم آلي.</p>' +
      main("advance", "تدرّبت بصوت عالٍ");
  } else {
    out =
      "<h3>اكتب بالألمانية</h3><p>" +
      c.task +
      '</p><textarea id="writing" lang="de" dir="ltr" maxlength="7000" placeholder="Schreib hier …">' +
      esc(st.notes[i]) +
      '</textarea><small id="wc"></small><details><summary>راجع القاعدة</summary><p>' +
      c.rule +
      "</p>" +
      de(c.ex) +
      '</details><label><input type="checkbox" id="checked"> راجعت المطلوب وموقع الفعل وأدوات الأسماء بنفسي</label>' +
      main("write", "احفظ وأنهِ الدرس");
  }
  openBox(
    out + '<div aria-live="polite" id="feedback"></div>',
    title + " · " + (p + 1) + " / " + len,
    (p / len) * 100,
  );
  if ($("#sort")) drawSort();
  if ($("#writing")) wordcount();
}
function drawSort() {
  let a = active;
  $("#sort").innerHTML =
    '<div dir="ltr" class="tray">' +
    a.chosen.map((j, n) => btn("remove:" + n, esc(a.parts[j]))).join("") +
    '</div><div dir="ltr" class="tray bank">' +
    a.parts
      .map((x, j) => (a.chosen.includes(j) ? "" : btn("choose:" + j, esc(x))))
      .join("") +
    "</div>";
}
function wordcount() {
  let n = $("#writing").value.trim().split(/\s+/).filter(Boolean).length;
  $("#wc").textContent =
    "عدد الكلمات " +
    n +
    " · هدف مقترح " +
    [6, 30, 80, 150][Math.floor(active.i / 12)];
}
function grade(response) {
  let a = active;
  if (a.locked) return;
  let ok = norm(response) === norm(a.answer);
  a.locked = true;
  if (!ok) a.s.err++;
  if (a.w && a.kind === "lesson") {
    let id = a.w.id;
    if (!ok || !st.cards[id]) schedule(id, ok);
  }
  if (!ok && a.kind === "test") a.mistakes.push(a.list[a.s.pos].i);
  a.repeat = !ok && a.kind === "lesson";
  save();
  modal
    .querySelectorAll(".answer,.tray button,.body .primary,#dict")
    .forEach((b) => {
      b.disabled = true;
      if (b.textContent === a.answer) b.classList.add("correct");
      else if (!ok && b.textContent === response) b.classList.add("wrong");
    });
  let fb = $("#feedback");
  fb.className = ok ? "yes" : "no";
  fb.innerHTML =
    (ok ? "أحسنت!" : "الإجابة الصحيحة") +
    " <strong><bdi>" +
    esc(a.answer) +
    "</bdi></strong>" +
    (a.w ? audio(a.w.id) : "") +
    main(a.repeat ? "retry" : "advance", a.repeat ? "حاول مرة أخرى" : "متابعة");
  fb.scrollIntoView({ block: "nearest" });
}
function advance() {
  let a = active,
    s = a.s;
  if (++s.pos < a.len) {
    save();
    showStep();
    return;
  }
  dispose();
  let msg = "",
    cmd = "close",
    label = "العودة";
  if (a.kind === "lesson") {
    delete st.sessions[a.key];
    let first = !st.done[a.key];
    st.done[a.key] = true;
    if (first) {
      today().num++;
      earn(10);
    }
    let next = steps.findIndex((_, k) => !st.done[a.i + "-" + k]);
    msg =
      (first ? "أكملت الدرس وكسبت 10 نقاط." : "أكملت تدريبًا إضافيًا.") +
      (s.err ? " عدد المحاولات غير الصحيحة " + s.err + "." : "");
    cmd = next < 0 ? "nextUnit" : "start:" + a.i + ":" + next;
    label =
      next < 0
        ? a.i % 12 === 11
          ? "اختبار المستوى"
          : "الوحدة التالية"
        : "الدرس التالي";
  } else if (a.kind === "test") {
    let n = 12 - s.err;
    st.tests[a.l] = Math.max(n, st.tests[a.l] || 0);
    msg =
      "نتيجتك " +
      n +
      " من 12. " +
      (s.err
        ? "راجع الوحدات " +
          a.mistakes.map((i) => course[i].title).join("، ") +
          ". "
        : "") +
      "جرّب نموذجًا رسميًا لتقييم المهارات الأربع." +
      link(goethe, "نماذج غوته");
    if (n >= 10 && a.l < 3) {
      cmd = "unit:" + (a.l + 1) * 12;
      label = "ابدأ المستوى التالي";
    }
  } else
    msg =
      "راجعت " +
      a.len +
      " بطاقة. " +
      (s.err
        ? "ستجد الكلمات المنسيّة في المراجعة."
        : "تدرّب مجددًا في موعد المراجعة.");
  active = null;
  save();
  render();
  openBox(
    '<div class="medal">' +
      I("Trophy", 46) +
      "</div><h2>أحسنت، أنهيت التدريب!</h2><p>" +
      msg +
      "</p>" +
      main(cmd, label) +
      btn("end", "اختم يومي", "text"),
    "النتيجة",
    100,
  );
}
function test(l) {
  let list = mix(course.slice(l * 12, l * 12 + 12)).map((c) => ({
    i: c.i,
    w: mix(c.words)[0],
  }));
  active = {
    kind: "test",
    l,
    list,
    title: "اختبار " + levels[l],
    len: 12,
    s: { pos: 0, err: 0 },
    mistakes: [],
  };
  showStep();
}
function revision(mode) {
  let list = mix(
    mode === "due" ? due() : words.filter((w) => st.cards[w.id]),
  ).slice(0, 20);
  if (!list.length) return render();
  active = {
    kind: "rev",
    mode,
    list,
    title: "مراجعة",
    len: list.length,
    s: { pos: 0, err: 0 },
  };
  showStep();
}
function go(p) {
  page = p;
  render();
  window.scrollTo(0, 0);
}
function move(i) {
  st.unit = i;
  lev = Math.floor(i / 12);
  save();
  go(0);
}
function exported() {
  let a = document.createElement("a");
  a.download = "Wegli-" + day() + ".json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(st)], { type: "application/json" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
document.addEventListener("change", async (e) => {
  if (e.target.id !== "backup" || !e.target.files.length) return;
  try {
    let obj = JSON.parse(await e.target.files[0].text());
    if (!valid(obj)) throw Error();
    if (
      confirm(
        "سيحلّ تقدّم النسخة محل التقدّم الحالي على هذا الجهاز. هل تريد الاستيراد؟",
      )
    ) {
      st = obj;
      move(st.unit);
      toast("تم استيراد التقدّم");
    }
  } catch {
    toast("تعذّر قراءة النسخة. اختر ملف JSON مصدّرًا من Wegli.");
  }
  e.target.value = "";
});
document.addEventListener("input", (e) => {
  let t = e.target;
  if (t.id === "find") {
    $("#results").innerHTML = results(t.value);
    return;
  }
  if (t.id === "writing") {
    st.notes[active.i] = t.value;
    wordcount();
  }
  if (t.id === "dict") active.s.draft = t.value;
  if (t.id === "log") st.log[day()] = t.value;
  save();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "dict") {
    e.preventDefault();
    grade(e.target.value);
  }
});
modal.oncancel = (e) => {
  e.preventDefault();
  closeBox();
};
document.addEventListener("click", (e) => {
  let b = e.target.closest("button[data-do]");
  if (!b || b.disabled) return;
  let [cmd, t, u] = b.dataset.do.split(":"),
    n = +t,
    a = active;
  switch (cmd) {
    case "nav":
      silence();
      if (n === 1) lev = Math.floor(st.unit / 12);
      go(n);
      break;
    case "level":
      lev = n;
      go(1);
      break;
    case "unit":
      if (modal.open) closeBox();
      move(n);
      break;
    case "nextUnit":
      if (modal.open) closeBox();
      if (st.unit % 12 === 11) test(Math.floor(st.unit / 12));
      else move(st.unit + 1);
      break;
    case "start":
      start(n, +u);
      break;
    case "test":
      test(n);
      break;
    case "end":
      active = null;
      summary();
      break;
    case "seal":
      if (!today().xp && !today().sec && !$("#log").value.trim())
        return ($("#sealError").textContent =
          "ابدأ تدريبًا أو اكتب ما تعلّمته أولًا.");
      today().closed = true;
      closeBox();
      toast("ختمت يومك وحفظت تقدّمك");
      break;
    case "close":
      closeBox();
      break;
    case "goal":
      st.goal = n;
      save();
      render();
      break;
    case "filter":
      filter = n;
      render();
      break;
    case "star":
      st.star = st.star.includes(t)
        ? st.star.filter((id) => id !== t)
        : [...st.star, t];
      save();
      if (page === 3) {
        $("#results").innerHTML = results($("#find").value);
      } else b.outerHTML = star(byId[t]);
      break;
    case "export":
      exported();
      break;
    case "import":
      $("#backup").click();
      break;
    case "abc":
      abc();
      break;
    case "abcLesson":
      abc();
      modal.querySelector(".top button").dataset.do = "retry";
      break;
    case "say":
    case "slow":
      speak(t, cmd === "slow");
      break;
    case "ans":
      grade(a.opts[n]);
      break;
    case "dict":
      grade($("#dict").value);
      break;
    case "choose":
      a.chosen.push(n);
      drawSort();
      break;
    case "remove":
      a.chosen.splice(n, 1);
      drawSort();
      break;
    case "sortCheck":
      grade(a.chosen.map((j) => a.parts[j]).join(" "));
      break;
    case "retry":
      showStep();
      break;
    case "advance":
      advance();
      break;
    case "record":
      record();
      break;
    case "write":
      if (
        !/[a-zäöüß]{2}/i.test($("#writing").value) ||
        !$("#checked").checked
      ) {
        $("#feedback").textContent =
          "اكتب إجابتك وفعّل خانة المراجعة بعد التحقق منها.";
        return;
      }
      advance();
      break;
    case "rev":
      revision(t);
      break;
    case "flip":
      $("#reveal").innerHTML =
        "<h2>" +
        a.w.a +
        '</h2><div class="wrap">' +
        btn("rate:0", "نسيتها", "outline") +
        main("rate:1", "تذكّرتها") +
        "</div>";
      break;
    case "rate":
      if (!n) a.s.err++;
      if (a.mode === "due") {
        schedule(a.w.id, !!n);
        if (n) earn(2);
      } else if (!n) schedule(a.w.id, false);
      advance();
      break;
  }
});
setInterval(() => {
  if (nowDay !== day()) {
    nowDay = day();
    render();
  }
  if (active && modal.open && !document.hidden) {
    today().sec++;
    if (today().sec % 5 === 0) save();
  }
}, 1000);
window.addEventListener("pagehide", () => {
  save();
  dispose();
});
render();
