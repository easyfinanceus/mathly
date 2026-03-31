#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SRC_DIR="$ROOT_DIR/src"
DIST_DIR="$ROOT_DIR/dist"
BASE_URL="${BASE_URL:-https://math-kids-demo.pages.dev}"
YEAR="$(date +%Y)"
SITEMAP_FILE="$DIST_DIR/sitemap.xml"
TOPIC_FILE="$SRC_DIR/content/topics.tsv"

rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/assets/css" "$DIST_DIR/assets/js"
cp "$SRC_DIR/assets/css/styles.css" "$DIST_DIR/assets/css/styles.css"
cp "$SRC_DIR/assets/css/print.css" "$DIST_DIR/assets/css/print.css"
cp "$SRC_DIR/assets/js/catalog.js" "$DIST_DIR/assets/js/catalog.js"
cp "$SRC_DIR/assets/js/app.js" "$DIST_DIR/assets/js/app.js"

cat >"$SITEMAP_FILE" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="https://www.sitemaps.org/schemas/sitemap/0.9">
EOF

add_to_sitemap() {
  local route="$1"
  printf '  <url><loc>%s%s</loc></url>\n' "${BASE_URL%/}" "$route" >>"$SITEMAP_FILE"
}

render_page() {
  local output_path="$1"
  local route="$2"
  local page="$3"
  local title="$4"
  local description="$5"
  local breadcrumb_html="$6"
  local fallback_title="$7"
  local fallback_copy="$8"
  local grade="${9:-}"
  local topic="${10:-}"
  local format="${11:-}"
  local view="${12:-}"
  local include_in_sitemap="${13:-yes}"

  mkdir -p "$(dirname "$DIST_DIR/$output_path")"
  cat >"$DIST_DIR/$output_path" <<EOF
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>$title</title>
  <meta name="description" content="$description" />
  <link rel="canonical" href="${BASE_URL%/}$route" />
  <meta name="theme-color" content="#ff8a5b" />
  <meta property="og:title" content="$title" />
  <meta property="og:description" content="$description" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${BASE_URL%/}$route" />
  <meta property="og:locale" content="ru_RU" />
  <meta name="twitter:card" content="summary_large_image" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2252859516613245" crossorigin="anonymous"></script>
  <link rel="stylesheet" href="/assets/css/styles.css" />
  <link rel="stylesheet" href="/assets/css/print.css" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "$title",
    "description": "$description",
    "url": "${BASE_URL%/}$route",
    "inLanguage": "ru",
    "isPartOf": {
      "@type": "WebSite",
      "name": "Math Kids",
      "url": "${BASE_URL%/}/"
    }
  }
  </script>
</head>
<body data-page="$page" data-grade="$grade" data-topic="$topic" data-format="$format" data-view="$view">
  <div class="site-shell">
    <header class="site-header">
      <div class="site-header__inner">
        <a class="brand" href="/">
          <span class="brand__mark" aria-hidden="true">
            <span class="brand__bubble brand__bubble--one">1</span>
            <span class="brand__bubble brand__bubble--two">2</span>
            <span class="brand__bubble brand__bubble--three">3</span>
          </span>
          <span class="brand__copy">
            <strong>Math Kids</strong>
            <span>Веселая математика для детей</span>
          </span>
        </a>
        <nav class="site-nav" aria-label="Основная навигация">
          <a href="/klass/">Классы</a>
          <a href="/games/">Игры</a>
          <a href="/worksheets/">Листы заданий</a>
          <a href="/progress/">Прогресс</a>
        </nav>
      </div>
    </header>
    <main class="site-main">
      <nav class="breadcrumbs" aria-label="Хлебные крошки">
        $breadcrumb_html
      </nav>
      <div id="app">
        <section class="section">
          <p class="eyebrow">Статическая страница</p>
          <h1>$fallback_title</h1>
          <p class="lead">$fallback_copy</p>
        </section>
      </div>
    </main>
    <footer class="site-footer">
      <div class="site-footer__inner">
        <div>
          <strong>Math Kids</strong>
        </div>
        <div class="site-footer__links">
          <a href="/privacy-policy/">Политика конфиденциальности</a>
          <a href="/worksheets/">Листы заданий</a>
          <a href="/games/">Мини-игры</a>
          <span>© $YEAR</span>
        </div>
      </div>
    </footer>
  </div>
  <script src="/assets/js/catalog.js"></script>
  <script src="/assets/js/app.js"></script>
</body>
</html>
EOF
  if [ "$include_in_sitemap" = "yes" ]; then
    add_to_sitemap "$route"
  fi
}

render_page \
  "index.html" \
  "/" \
  "home" \
  "Math Kids — математика для 1–5 классов" \
  "Яркий детский сайт с играми, тестами и листами заданий по математике для 1–5 классов." \
  '<span>Главная</span>' \
  "Math Kids" \
  "Выберите класс, тему и формат практики: игра, тест или лист заданий."

render_page \
  "klass/index.html" \
  "/klass/" \
  "grades" \
  "Классы 1–5 — Math Kids" \
  "Страница выбора класса для математических игр, тестов и листов заданий." \
  '<a href="/">Главная</a><span>Классы</span>' \
  "Классы 1–5" \
  "Выберите нужный класс и перейдите к темам."

render_page \
  "games/index.html" \
  "/games/" \
  "games" \
  "Мини-игры по математике — Math Kids" \
  "Каталог математических мини-игр для 1–5 классов с локальными достижениями." \
  '<a href="/">Главная</a><span>Игры</span>' \
  "Мини-игры по математике" \
  "Каталог всех demo-игр по темам."

render_page \
  "worksheets/index.html" \
  "/worksheets/" \
  "worksheets" \
  "Листы заданий по математике — Math Kids" \
  "Каталог листов заданий по математике для начальной школы и 5 класса." \
  '<a href="/">Главная</a><span>Листы заданий</span>' \
  "Листы заданий" \
  "Каталог всех листов заданий с версиями ответов."

render_page \
  "progress/index.html" \
  "/progress/" \
  "progress" \
  "Прогресс и достижения — Math Kids" \
  "Локальный прогресс, звезды и история занятий без регистрации." \
  '<a href="/">Главная</a><span>Прогресс</span>' \
  "Прогресс" \
  "Здесь отображаются локальные достижения и история занятий."

render_page \
  "privacy-policy/index.html" \
  "/privacy-policy/" \
  "privacy" \
  "Политика конфиденциальности — Math Kids" \
  "Политика конфиденциальности MVP-версии образовательного сайта." \
  '<a href="/">Главная</a><span>Политика конфиденциальности</span>' \
  "Политика конфиденциальности" \
  "Краткая политика конфиденциальности для MVP."

GRADES_DONE="|"

while IFS=$'\t' read -r grade_id grade_label grade_color grade_soft topic_slug topic_title topic_summary topic_icon; do
  if [ "$grade_id" = "grade_id" ]; then
    continue
  fi

  grade_genitive="$grade_id класса"

  case "$GRADES_DONE" in
    *"|$grade_id|"*) ;;
    *)
      render_page \
        "klass/$grade_id/index.html" \
        "/klass/$grade_id/" \
        "grade" \
        "$grade_label — темы по математике | Math Kids" \
        "$grade_label: выбор темы, игры, тесты и листы заданий по математике." \
        "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><span>$grade_label</span>" \
        "$grade_label" \
        "Выберите тему и подходящий формат практики." \
        "$grade_id"
      GRADES_DONE="${GRADES_DONE}${grade_id}|"
      ;;
  esac

  render_page \
    "klass/$grade_id/$topic_slug/index.html" \
    "/klass/$grade_id/$topic_slug/" \
    "topic" \
    "${topic_title} — ${grade_label} | Math Kids" \
    "${topic_title} для учеников ${grade_genitive}: игра, тест и лист заданий по теме." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><span>${topic_title}</span>" \
    "${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug"

  render_page \
    "klass/$grade_id/$topic_slug/game/index.html" \
    "/klass/$grade_id/$topic_slug/game/" \
    "format" \
    "Игра: ${topic_title} — ${grade_label} | Math Kids" \
    "Игровой режим по теме «${topic_title}» для учеников ${grade_genitive}." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><a href=\"/klass/${grade_id}/${topic_slug}/\">${topic_title}</a><span>Игра</span>" \
    "Игра: ${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug" \
    "game"

  render_page \
    "klass/$grade_id/$topic_slug/game/play/index.html" \
    "/klass/$grade_id/$topic_slug/game/play/" \
    "activity" \
    "Играть: ${topic_title} — ${grade_label} | Math Kids" \
    "Интерактивная математическая игра по теме «${topic_title}» для учеников ${grade_genitive}." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><a href=\"/klass/${grade_id}/${topic_slug}/\">${topic_title}</a><a href=\"/klass/${grade_id}/${topic_slug}/game/\">Игра</a><span>Старт</span>" \
    "Играть: ${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug" \
    "game" \
    "play"

  render_page \
    "klass/$grade_id/$topic_slug/test/index.html" \
    "/klass/$grade_id/$topic_slug/test/" \
    "format" \
    "Тест: ${topic_title} — ${grade_label} | Math Kids" \
    "Тест по теме «${topic_title}» для учеников ${grade_genitive} с мгновенной проверкой." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><a href=\"/klass/${grade_id}/${topic_slug}/\">${topic_title}</a><span>Тест</span>" \
    "Тест: ${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug" \
    "test"

  render_page \
    "klass/$grade_id/$topic_slug/test/play/index.html" \
    "/klass/$grade_id/$topic_slug/test/play/" \
    "activity" \
    "Пройти тест: ${topic_title} — ${grade_label} | Math Kids" \
    "Мини-тест по математике на тему «${topic_title}» для учеников ${grade_genitive}." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><a href=\"/klass/${grade_id}/${topic_slug}/\">${topic_title}</a><a href=\"/klass/${grade_id}/${topic_slug}/test/\">Тест</a><span>Старт</span>" \
    "Тест: ${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug" \
    "test" \
    "play"

  render_page \
    "klass/$grade_id/$topic_slug/worksheet/index.html" \
    "/klass/$grade_id/$topic_slug/worksheet/" \
    "format" \
    "Лист заданий: ${topic_title} — ${grade_label} | Math Kids" \
    "Лист заданий по теме «${topic_title}» для учеников ${grade_genitive}." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><a href=\"/klass/${grade_id}/${topic_slug}/\">${topic_title}</a><span>Лист заданий</span>" \
    "Лист заданий: ${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug" \
    "worksheet"

  render_page \
    "klass/$grade_id/$topic_slug/worksheet/print/index.html" \
    "/klass/$grade_id/$topic_slug/worksheet/print/" \
    "activity" \
    "Печать листа заданий: ${topic_title} — ${grade_label} | Math Kids" \
    "Лист заданий формата A4 по теме «${topic_title}» для учеников ${grade_genitive}." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><a href=\"/klass/${grade_id}/${topic_slug}/\">${topic_title}</a><a href=\"/klass/${grade_id}/${topic_slug}/worksheet/\">Лист заданий</a><span>Печать</span>" \
    "Лист заданий: ${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug" \
    "worksheet" \
    "print"

  render_page \
    "klass/$grade_id/$topic_slug/worksheet/answers/index.html" \
    "/klass/$grade_id/$topic_slug/worksheet/answers/" \
    "activity" \
    "Ответы: ${topic_title} — ${grade_label} | Math Kids" \
    "Страница ответов для листа заданий по теме «${topic_title}» для учеников ${grade_genitive}." \
    "<a href=\"/\">Главная</a><a href=\"/klass/\">Классы</a><a href=\"/klass/${grade_id}/\">${grade_label}</a><a href=\"/klass/${grade_id}/${topic_slug}/\">${topic_title}</a><a href=\"/klass/${grade_id}/${topic_slug}/worksheet/\">Лист заданий</a><span>Ответы</span>" \
    "Ответы: ${topic_title}" \
    "$topic_summary" \
    "$grade_id" \
    "$topic_slug" \
    "worksheet" \
    "answers"
done <"$TOPIC_FILE"

cat >>"$SITEMAP_FILE" <<EOF
</urlset>
EOF

cat >"$DIST_DIR/robots.txt" <<EOF
User-agent: *
Allow: /

Sitemap: ${BASE_URL%/}/sitemap.xml
EOF

cat >"$DIST_DIR/_headers" <<EOF
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

/assets/*
  Cache-Control: public, max-age=31536000, immutable
EOF

render_page \
  "404.html" \
  "/404.html" \
  "404" \
  "Страница не найдена — Math Kids" \
  "Ошибка 404 на сайте Math Kids." \
  '<a href="/">Главная</a><span>404</span>' \
  "Страница не найдена" \
  "Ссылка могла измениться. Начните с выбора класса." \
  "" \
  "" \
  "" \
  "" \
  "no"

printf 'Build complete. Files generated in %s\n' "$DIST_DIR"
