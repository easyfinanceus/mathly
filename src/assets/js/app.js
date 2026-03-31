(function () {
  const catalog = window.MathKidsCatalog;
  const storageKey = "mathKidsProgressV1";
  const consentKey = "mathKidsConsentV1";

  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.from((scope || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function getGrade(gradeId) {
    return catalog.grades.find((grade) => grade.id === gradeId);
  }

  function getTopics(gradeId) {
    return catalog.topics[gradeId] || [];
  }

  function getTopic(gradeId, topicSlug) {
    return getTopics(gradeId).find((topic) => topic.slug === topicSlug);
  }

  function getAllTopics() {
    return catalog.grades.flatMap((grade) =>
      getTopics(grade.id).map((topic) => ({ grade, topic }))
    );
  }

  function routeToGrade(gradeId) {
    return `/klass/${gradeId}/`;
  }

  function routeToTopic(gradeId, topicSlug) {
    return `/klass/${gradeId}/${topicSlug}/`;
  }

  function routeToFormat(gradeId, topicSlug, format) {
    return `/klass/${gradeId}/${topicSlug}/${format}/`;
  }

  function routeToActivity(gradeId, topicSlug, format, view) {
    return `/klass/${gradeId}/${topicSlug}/${format}/${view}/`;
  }

  function activityViewForFormat(format) {
    return format === "worksheet" ? "print" : "play";
  }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || {
        totalStars: 0,
        sessions: [],
        completed: {},
      };
    } catch (error) {
      return { totalStars: 0, sessions: [], completed: {} };
    }
  }

  function saveProgress(progress) {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  }

  function markProgress(payload) {
    const progress = loadProgress();
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      ...payload,
      date: today,
      createdAt: new Date().toISOString(),
    };
    progress.totalStars += payload.stars || 0;
    progress.sessions = [entry].concat(progress.sessions).slice(0, 24);
    progress.completed[
      `${payload.gradeId}:${payload.topicSlug}:${payload.format}:${payload.view}`
    ] = {
      score: payload.score || 0,
      stars: payload.stars || 0,
      date: today,
    };
    saveProgress(progress);
  }

  function getStreakDays() {
    const progress = loadProgress();
    const uniqueDays = Array.from(
      new Set(progress.sessions.map((entry) => entry.date))
    ).sort();
    if (!uniqueDays.length) {
      return 0;
    }

    let streak = 0;
    let cursor = new Date();
    while (true) {
      const day = cursor.toISOString().slice(0, 10);
      if (uniqueDays.includes(day)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function setTheme(grade) {
    if (!grade) {
      return;
    }
    document.documentElement.style.setProperty("--accent", grade.accent);
    document.documentElement.style.setProperty("--accent-soft", grade.soft);
  }

  function createFormatCards(gradeId, topicSlug) {
    return Object.entries(catalog.formats)
      .map(([formatKey, format]) => {
        const href = routeToFormat(gradeId, topicSlug, formatKey);
        return `
          <a class="format-card" href="${href}">
            <span class="format-card__emoji">${format.emoji}</span>
            <h3>${format.label}</h3>
            <p>${format.description}</p>
            <span class="chip">${format.cta}</span>
          </a>
        `;
      })
      .join("");
  }

  function renderHome(root) {
    const featured = getAllTopics()
      .slice(0, 6)
      .map(
        ({ grade, topic }) => `
          <article class="topic-tile">
            <span class="topic-tile__icon">${topic.icon}</span>
            <div>
              <p class="eyebrow">${grade.label}</p>
              <h3>${topic.title}</h3>
              <p>${topic.summary}</p>
              <a class="text-link" href="${routeToTopic(grade.id, topic.slug)}">Выбрать формат</a>
            </div>
          </article>
        `
      )
      .join("");

    const gradeCards = catalog.grades
      .map(
        (grade) => `
          <a class="grade-card" href="${routeToGrade(grade.id)}" style="--grade-accent:${grade.accent}; --grade-soft:${grade.soft}">
            <div class="grade-card__badge">${grade.label}</div>
            <h3>${grade.mascot}</h3>
            <p>${getTopics(grade.id).length} стартовые темы, игра, тест и листы заданий для печати.</p>
          </a>
        `
      )
      .join("");

    root.innerHTML = `
      <section class="hero hero--home">
        <div class="hero__content">
          <p class="eyebrow">Готовый учебный сайт</p>
          <h1>Математика, которая выглядит дружелюбно и работает быстро</h1>
          <p class="lead">
            Выбирайте класс, тему и формат работы: игра, тест или лист заданий для печати.
            Все работает без регистрации, а достижения хранятся только на этом устройстве.
          </p>
          <div class="hero__actions">
            <a class="button button--primary" href="#grades">Выбрать класс</a>
            <a class="button button--ghost" href="/worksheets/">Открыть листы заданий</a>
            <button class="button button--ghost" type="button" data-random-link>Случайная тренировка</button>
          </div>
          <div class="hero__steps">
            <span>1. Класс</span>
            <span>2. Тема</span>
            <span>3. Формат</span>
            <span>4. Практика</span>
          </div>
        </div>
        <div class="hero__panel">
          <div class="stat-card">
            <strong>10</strong>
            <span>готовых тем</span>
          </div>
          <div class="stat-card">
            <strong>30</strong>
            <span>готовых учебных маршрутов</span>
          </div>
          <div class="stat-card">
            <strong>A4</strong>
            <span>printable-режим без лишней графики</span>
          </div>
        </div>
      </section>

      <aside class="ad-slot">
        Безопасная зона для будущего рекламного блока. Контент остается главным элементом страницы.
      </aside>

      <section class="section" id="grades">
        <div class="section-heading">
          <p class="eyebrow">Выбор класса</p>
          <h2>Каждый класс получает свой цвет и свои темы</h2>
        </div>
        <div class="grade-grid">${gradeCards}</div>
      </section>

      <section class="section section--soft">
        <div class="section-heading">
          <p class="eyebrow">Как это устроено</p>
          <h2>Быстрый путь для ребенка, родителя и учителя</h2>
        </div>
        <div class="feature-grid">
          <article class="feature-card">
            <h3>Для ребенка</h3>
            <p>Мягкие подсказки, похвала за прогресс и понятные крупные кнопки на телефоне.</p>
          </article>
          <article class="feature-card">
            <h3>Для родителя</h3>
            <p>Листы заданий для печати, аккуратный режим A4 и быстрый переход к нужной теме.</p>
          </article>
          <article class="feature-card">
            <h3>Для учителя</h3>
            <p>Отдельные ответы, логичная структура URL и удобное расширение новым контентом.</p>
          </article>
        </div>
      </section>

      <section class="section">
        <div class="section-heading">
          <p class="eyebrow">Стартовые темы</p>
          <h2>Готово для демо сразу после деплоя</h2>
        </div>
        <div class="topic-grid">${featured}</div>
      </section>
    `;

    const randomButton = qs("[data-random-link]", root);
    if (randomButton) {
      randomButton.addEventListener("click", () => {
        const allTopics = getAllTopics();
        const pick = allTopics[Math.floor(Math.random() * allTopics.length)];
        window.location.href = routeToActivity(
          pick.grade.id,
          pick.topic.slug,
          "game",
          "play"
        );
      });
    }
  }

  function renderGradePage(root, grade) {
    const topicsHtml = getTopics(grade.id)
      .map(
        (topic) => `
          <article class="topic-card">
            <div class="topic-card__header">
              <span class="topic-card__icon">${topic.icon}</span>
              <div>
                <h2>${topic.title}</h2>
                <p>${topic.summary}</p>
              </div>
            </div>
            <p class="topic-card__guide">${topic.guide}</p>
            <ul class="tag-row">
              ${topic.skills.map((skill) => `<li>${skill}</li>`).join("")}
            </ul>
            <a class="button button--primary" href="${routeToTopic(grade.id, topic.slug)}">Открыть тему</a>
          </article>
        `
      )
      .join("");

    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">${grade.label}</p>
          <h1>Выберите тему для практики</h1>
          <p class="lead">${grade.mascot}</p>
        </div>
        <div class="hero__panel hero__panel--compact">
          <div class="stat-card">
            <strong>${getTopics(grade.id).length}</strong>
            <span>готовые темы в этом классе</span>
          </div>
          <a class="button button--ghost" href="/progress/">Открыть прогресс</a>
        </div>
      </section>
      <section class="section">
        <div class="topic-list">${topicsHtml}</div>
      </section>
    `;
  }

  function renderGradesDirectory(root) {
    const cards = catalog.grades
      .map(
        (grade) => `
          <a class="grade-card" href="${routeToGrade(grade.id)}" style="--grade-accent:${grade.accent}; --grade-soft:${grade.soft}">
            <div class="grade-card__badge">${grade.label}</div>
            <h2>${grade.label}</h2>
            <p>${grade.mascot}</p>
            <p>${getTopics(grade.id).length} готовые темы для старта.</p>
          </a>
        `
      )
      .join("");

    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">Выбор класса</p>
          <h1>Класс → тема → формат → задание</h1>
          <p class="lead">Эта страница нужна как отдельный шаг в навигации и как SEO-точка входа для каталога классов.</p>
        </div>
      </section>
      <section class="section">
        <div class="grade-grid">${cards}</div>
      </section>
    `;
  }

  function renderTopicPage(root, grade, topic) {
    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">${grade.label} • ${topic.icon}</p>
          <h1>${topic.title}</h1>
          <p class="lead">${topic.summary}</p>
        </div>
        <div class="hero__panel hero__panel--compact">
          <div class="mini-guide">
            <h2>Как решать</h2>
            <p>${topic.guide}</p>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-heading">
          <p class="eyebrow">Выберите формат</p>
          <h2>Один и тот же материал в трех режимах</h2>
        </div>
        <div class="format-grid">${createFormatCards(grade.id, topic.slug)}</div>
      </section>
      <aside class="ad-slot">Еще одна безопасная зона для будущей рекламы между секциями.</aside>
    `;
  }

  function renderFormatPage(root, grade, topic, formatKey) {
    const format = catalog.formats[formatKey];
    const view = activityViewForFormat(formatKey);
    const secondaryLink =
      formatKey === "worksheet"
        ? `<a class="button button--ghost" href="${routeToActivity(
            grade.id,
            topic.slug,
            "worksheet",
            "answers"
          )}">Ответы для взрослого</a>`
        : `<a class="button button--ghost" href="${routeToTopic(
            grade.id,
            topic.slug
          )}">Сменить формат</a>`;

    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">${grade.label} • ${topic.title}</p>
          <h1>${format.emoji} ${format.label}</h1>
          <p class="lead">${format.description}</p>
        </div>
        <div class="hero__panel hero__panel--compact">
          <div class="mini-guide">
            <h2>Мини-объяснение</h2>
            <p>${topic.guide}</p>
          </div>
        </div>
      </section>
      <section class="section section--soft">
        <div class="feature-grid">
          ${catalog.formatFeatures[formatKey]
            .map(
              (item) => `
                <article class="feature-card">
                  <h3>${item}</h3>
                  <p>${topic.summary}</p>
                </article>
              `
            )
            .join("")}
        </div>
      </section>
      <section class="section">
        <div class="callout">
          <div>
            <p class="eyebrow">Можно начинать</p>
            <h2>${format.cta}</h2>
            <p>${formatKey === "worksheet" ? topic.worksheet.intro : topic[formatKey].intro}</p>
          </div>
          <div class="hero__actions">
            <a class="button button--primary" href="${routeToActivity(
              grade.id,
              topic.slug,
              formatKey,
              view
            )}">${format.cta}</a>
            ${secondaryLink}
          </div>
        </div>
      </section>
    `;
  }

  function renderGameActivity(root, grade, topic) {
    let index = 0;
    let stars = 0;
    const questions = topic.game.questions;

    function buildSparkles(count) {
      return Array.from({ length: count }, (_, sparkIndex) => {
        const left = 10 + sparkIndex * 11;
        const delay = (sparkIndex % 5) * 0.35;
        return `<span class="sparkle" style="left:${left}%; animation-delay:${delay}s"></span>`;
      }).join("");
    }

    function renderQuestion() {
      const question = questions[index];
      const progress = Math.round(((index + 1) / questions.length) * 100);
      root.innerHTML = `
        <section class="hero hero--inner">
          <div class="hero__content">
            <p class="eyebrow">${grade.label} • ${topic.title}</p>
            <h1>Игра: ${topic.title}</h1>
            <p class="lead">${topic.game.intro}</p>
            <div class="game-stage">
              <div class="game-stage__mascot">
                <span class="game-stage__emoji">${topic.icon}</span>
                <div>
                  <strong>Веселая тренировка</strong>
                  <p>${topic.guide}</p>
                </div>
              </div>
              <div class="game-stage__track">
                <div class="progress-ribbon">
                  <span class="progress-ribbon__fill" style="width:${progress}%"></span>
                </div>
                <div class="game-stage__meta">
                  <span>Шаг ${index + 1} из ${questions.length}</span>
                  <span>${progress}% пути</span>
                </div>
              </div>
            </div>
          </div>
          <div class="hero__panel hero__panel--compact">
            <div class="stat-card">
              <strong>${index + 1}/${questions.length}</strong>
              <span>вопрос</span>
            </div>
            <div class="stat-card">
              <strong>${stars}</strong>
              <span>звезды</span>
            </div>
          </div>
        </section>
        <section class="section">
          <article class="activity-card">
            <div class="sparkles" aria-hidden="true">${buildSparkles(8)}</div>
            <h2>${question.prompt}</h2>
            <div class="answer-grid">
              ${question.choices
                .map(
                  (choice, choiceIndex) => `
                    <button class="answer-button" type="button" data-choice="${choiceIndex}">
                      ${choice}
                    </button>
                  `
                )
                .join("")}
            </div>
            <div class="feedback" aria-live="polite"></div>
          </article>
        </section>
      `;

      qsa("[data-choice]", root).forEach((button) => {
        button.addEventListener("click", () => {
          const isCorrect = Number(button.dataset.choice) === question.answer;
          const feedback = qs(".feedback", root);
          qsa("[data-choice]", root).forEach((item) => {
            item.disabled = true;
            if (Number(item.dataset.choice) === question.answer) {
              item.classList.add("is-correct");
            }
          });
          if (isCorrect) {
            stars += 1;
            button.classList.add("is-correct");
            feedback.innerHTML = `<p class="feedback feedback--good">Отлично! Ты нашел верный ответ.</p>`;
          } else {
            button.classList.add("is-wrong");
            feedback.innerHTML = `<p class="feedback feedback--soft">Почти получилось. ${question.tip}</p>`;
          }
          feedback.innerHTML += `<button class="button button--primary" type="button" data-next>${
            index === questions.length - 1 ? "Показать результат" : "Следующий вопрос"
          }</button>`;
          qs("[data-next]", feedback).addEventListener("click", () => {
            index += 1;
            if (index >= questions.length) {
              renderGameResult();
            } else {
              renderQuestion();
            }
          });
        });
      });
    }

    function renderGameResult() {
      const score = Math.round((stars / questions.length) * 100);
      markProgress({
        gradeId: grade.id,
        topicSlug: topic.slug,
        format: "game",
        view: "play",
        score,
        stars,
      });
      root.innerHTML = `
        <section class="section">
          <article class="result-card">
            <div class="sparkles sparkles--result" aria-hidden="true">${buildSparkles(12)}</div>
            <p class="eyebrow">Игра завершена</p>
            <h1>${stars} из ${questions.length} звезд</h1>
            <p class="lead">Результат: ${score}%</p>
            <p>Попробуй тест, если хочешь проверить тему в более спокойном режиме.</p>
            <div class="hero__actions">
              <a class="button button--primary" href="${routeToActivity(
                grade.id,
                topic.slug,
                "test",
                "play"
              )}">Перейти к тесту</a>
              <a class="button button--ghost" href="${routeToActivity(
                grade.id,
                topic.slug,
                "game",
                "play"
              )}">Сыграть еще раз</a>
            </div>
          </article>
        </section>
      `;
    }

    renderQuestion();
  }

  function renderTestActivity(root, grade, topic) {
    const questions = topic.test.questions;
    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">${grade.label} • ${topic.title}</p>
          <h1>Тест: ${topic.title}</h1>
          <p class="lead">${topic.test.intro}</p>
        </div>
        <div class="hero__panel hero__panel--compact">
          <div class="stat-card">
            <strong>${questions.length}</strong>
            <span>вопросов</span>
          </div>
        </div>
      </section>
      <section class="section">
        <form class="quiz-form" data-test-form>
          ${questions
            .map(
              (question, questionIndex) => `
                <fieldset class="quiz-card">
                  <legend>${questionIndex + 1}. ${question.prompt}</legend>
                  ${question.choices
                    .map(
                      (choice, choiceIndex) => `
                        <label class="quiz-option">
                          <input type="radio" name="q-${questionIndex}" value="${choiceIndex}" />
                          <span>${choice}</span>
                        </label>
                      `
                    )
                    .join("")}
                </fieldset>
              `
            )
            .join("")}
          <button class="button button--primary" type="submit">Проверить ответы</button>
        </form>
        <div class="quiz-results" data-test-results></div>
      </section>
    `;

    qs("[data-test-form]", root).addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      let correct = 0;
      const details = questions
        .map((question, questionIndex) => {
          const chosen = Number(formData.get(`q-${questionIndex}`));
          const isCorrect = chosen === question.answer;
          if (isCorrect) {
            correct += 1;
          }
          return `
            <article class="review-card ${isCorrect ? "is-good" : "is-soft"}">
              <h3>${questionIndex + 1}. ${question.prompt}</h3>
              <p><strong>${isCorrect ? "Верно" : "Нужно повторить"}</strong></p>
              <p>${question.explanation}</p>
            </article>
          `;
        })
        .join("");

      const score = Math.round((correct / questions.length) * 100);
      const stars = score >= 80 ? 3 : score >= 60 ? 2 : 1;
      markProgress({
        gradeId: grade.id,
        topicSlug: topic.slug,
        format: "test",
        view: "play",
        score,
        stars,
      });

      qs("[data-test-results]", root).innerHTML = `
        <article class="result-card">
          <p class="eyebrow">Результат теста</p>
          <h2>${correct} из ${questions.length}</h2>
          <p class="lead">${score}% • +${stars} звезд в локальный прогресс</p>
          <div class="review-grid">${details}</div>
          <div class="hero__actions">
              <a class="button button--primary" href="${routeToActivity(
                grade.id,
                topic.slug,
                "worksheet",
                "print"
              )}">Открыть лист заданий</a>
          </div>
        </article>
      `;
      window.scrollTo({ top: qs("[data-test-results]", root).offsetTop - 20, behavior: "smooth" });
    });
  }

  function buildWorksheetItems(topic, difficulty, count) {
    const pool = topic.worksheet.pools[difficulty] || topic.worksheet.pools.medium;
    const items = [];
    for (let index = 0; index < count; index += 1) {
      items.push(pool[index % pool.length]);
    }
    return items;
  }

  function renderWorksheetBody(topic, items, showAnswers) {
    return `
      <article class="worksheet-sheet">
        <header class="worksheet-sheet__header">
          <div>
            <p class="eyebrow">Лист заданий для печати</p>
            <h2>${topic.title}</h2>
          </div>
          <div class="worksheet-meta">
            <span>Имя и фамилия: ____________________</span>
            <span>Дата: ____________</span>
          </div>
        </header>
        <ol class="worksheet-list">
          ${items
            .map(
              (item, index) => `
                <li>
                  <span>${item.prompt}</span>
                  ${showAnswers ? `<strong>${item.answer}</strong>` : `<span class="worksheet-line"></span>`}
                </li>
              `
            )
            .join("")}
        </ol>
      </article>
    `;
  }

  function bindWorksheetControls(root, grade, topic, showAnswers) {
    const difficultyInput = qs("[name='difficulty']", root);
    const countInput = qs("[name='count']", root);
    const preview = qs("[data-worksheet-preview]", root);

    function refresh() {
      const difficulty = difficultyInput.value;
      const count = Number(countInput.value);
      const items = buildWorksheetItems(topic, difficulty, count);
      preview.innerHTML = renderWorksheetBody(topic, items, showAnswers);
      const params = new URLSearchParams(window.location.search);
      params.set("difficulty", difficulty);
      params.set("count", String(count));
      history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
    }

    difficultyInput.addEventListener("change", refresh);
    countInput.addEventListener("change", refresh);
    const printButton = qs("[data-print-sheet]", root);
    if (printButton) {
      printButton.addEventListener("click", () => {
        markProgress({
          gradeId: grade.id,
          topicSlug: topic.slug,
          format: "worksheet",
          view: "print",
          score: 100,
          stars: 1,
        });
        window.print();
      });
    }
    refresh();
  }

  function renderWorksheetActivity(root, grade, topic, showAnswers) {
    const params = new URLSearchParams(window.location.search);
    const difficulty = params.get("difficulty") || "medium";
    const count = params.get("count") || "6";

    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">${grade.label} • ${topic.title}</p>
          <h1>${showAnswers ? "Ответы для взрослого" : "Лист заданий для печати"}</h1>
          <p class="lead">${topic.worksheet.intro}</p>
        </div>
        <div class="hero__panel hero__panel--compact">
          <div class="mini-guide">
            <h2>Подсказка</h2>
            <p>${topic.guide}</p>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="worksheet-toolbar no-print">
          <label>
            Уровень
            <select name="difficulty">
              <option value="easy"${difficulty === "easy" ? " selected" : ""}>Легкий</option>
              <option value="medium"${difficulty === "medium" ? " selected" : ""}>Средний</option>
              <option value="hard"${difficulty === "hard" ? " selected" : ""}>Продвинутый</option>
            </select>
          </label>
          <label>
            Количество заданий
            <select name="count">
              <option value="6"${count === "6" ? " selected" : ""}>6</option>
              <option value="9"${count === "9" ? " selected" : ""}>9</option>
              <option value="12"${count === "12" ? " selected" : ""}>12</option>
            </select>
          </label>
          <div class="hero__actions">
            ${showAnswers ? "" : `<button class="button button--primary" type="button" data-print-sheet>Печать A4</button>`}
            <a class="button button--ghost" href="${routeToActivity(
              grade.id,
              topic.slug,
              "worksheet",
              showAnswers ? "print" : "answers"
            )}">
              ${showAnswers ? "Вернуться к листу заданий" : "Открыть ответы"}
            </a>
          </div>
        </div>
        <div data-worksheet-preview></div>
      </section>
    `;

    bindWorksheetControls(root, grade, topic, showAnswers);
  }

  function renderProgressPage(root) {
    const progress = loadProgress();
    const completedCount = Object.keys(progress.completed || {}).length;
    const streak = getStreakDays();
    const sessions = progress.sessions
      .map((entry) => {
        const grade = getGrade(entry.gradeId);
        const topic = getTopic(entry.gradeId, entry.topicSlug);
        const format = catalog.formats[entry.format];
        return `
          <article class="review-card">
            <h3>${grade.label} • ${topic.title}</h3>
            <p>${format.label} • ${entry.score}% • ${entry.stars} звезд</p>
            <p class="muted">${entry.date}</p>
          </article>
        `;
      })
      .join("");

    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">Локальный прогресс</p>
          <h1>Достижения на этом устройстве</h1>
          <p class="lead">Никакой регистрации. Все хранится в localStorage и подходит для MVP.</p>
        </div>
        <div class="hero__panel">
          <div class="stat-card"><strong>${progress.totalStars || 0}</strong><span>звезд</span></div>
          <div class="stat-card"><strong>${completedCount}</strong><span>завершенных маршрутов</span></div>
          <div class="stat-card"><strong>${streak}</strong><span>дней подряд</span></div>
        </div>
      </section>
      <section class="section">
        <div class="section-heading">
          <p class="eyebrow">Последние шаги</p>
          <h2>${sessions ? "История занятий" : "Пока здесь пусто"}</h2>
        </div>
        <div class="review-grid">
          ${
            sessions ||
            `<article class="review-card"><h3>Начните с любой игры, теста или листа заданий</h3><p>После первого прохождения здесь появится статистика.</p></article>`
          }
        </div>
      </section>
    `;
  }

  function renderFormatDirectory(root, title, intro, formatKey) {
    const cards = getAllTopics()
      .map(
        ({ grade, topic }) => `
          <article class="topic-tile">
            <span class="topic-tile__icon">${topic.icon}</span>
            <div>
              <p class="eyebrow">${grade.label}</p>
              <h3>${topic.title}</h3>
              <p>${topic.summary}</p>
              <a class="text-link" href="${routeToFormat(grade.id, topic.slug, formatKey)}">Открыть ${catalog.formats[formatKey].label.toLowerCase()}</a>
            </div>
          </article>
        `
      )
      .join("");

    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">Каталог</p>
          <h1>${title}</h1>
          <p class="lead">${intro}</p>
        </div>
      </section>
      <section class="section">
        <div class="topic-grid">${cards}</div>
      </section>
    `;
  }

  function renderPrivacyPage(root) {
    root.innerHTML = `
      <section class="hero hero--inner">
        <div class="hero__content">
          <p class="eyebrow">Политика конфиденциальности</p>
          <h1>Политика конфиденциальности</h1>
          <p class="lead">Текущая версия сайта не требует регистрации и хранит только локальный прогресс и выбор cookie на устройстве пользователя.</p>
        </div>
      </section>
      <section class="section">
        <div class="legal-card">
          <h2>Что хранится</h2>
          <p>Мы используем localStorage для локальных достижений, истории занятий и настройки cookie notice.</p>
          <h2>Что не хранится</h2>
          <p>На MVP мы не собираем аккаунты, email, платежные данные и не используем рекламные сети.</p>
          <h2>Что запланировано на будущее</h2>
          <p>Перед подключением рекламы и аналитики потребуется расширить policy, consent-механику и список сторонних сервисов.</p>
        </div>
      </section>
    `;
  }

  function renderNotFound(root) {
    root.innerHTML = `
      <section class="section">
        <article class="result-card">
          <p class="eyebrow">404</p>
          <h1>Страница не найдена</h1>
          <p class="lead">Возможно, ссылка устарела. Начните с выбора класса.</p>
          <a class="button button--primary" href="/">На главную</a>
        </article>
      </section>
    `;
  }

  function mountCookieNotice() {
    if (localStorage.getItem(consentKey)) {
      return;
    }
    const banner = document.createElement("div");
    banner.className = "cookie-banner";
    banner.innerHTML = `
      <p>Сайт сохраняет локальный прогресс и выбор cookie только на этом устройстве.</p>
      <div class="hero__actions">
        <button class="button button--primary" type="button" data-consent="all">Принять</button>
        <button class="button button--ghost" type="button" data-consent="essential">Только необходимое</button>
      </div>
    `;
    document.body.appendChild(banner);
    qsa("[data-consent]", banner).forEach((button) => {
      button.addEventListener("click", () => {
        localStorage.setItem(consentKey, button.dataset.consent);
        banner.remove();
      });
    });
  }

  function boot() {
    const root = qs("#app");
    if (!root || !catalog) {
      return;
    }

    const page = document.body.dataset.page;
    const gradeId = document.body.dataset.grade;
    const topicSlug = document.body.dataset.topic;
    const formatKey = document.body.dataset.format;
    const view = document.body.dataset.view;
    const grade = getGrade(gradeId);
    const topic = topicSlug ? getTopic(gradeId, topicSlug) : null;

    setTheme(grade || catalog.grades[0]);

    if (page === "home") {
      renderHome(root);
    } else if (page === "grades") {
      renderGradesDirectory(root);
    } else if (page === "grade" && grade) {
      renderGradePage(root, grade);
    } else if (page === "topic" && grade && topic) {
      renderTopicPage(root, grade, topic);
    } else if (page === "format" && grade && topic && formatKey) {
      renderFormatPage(root, grade, topic, formatKey);
    } else if (page === "activity" && grade && topic && formatKey === "game" && view === "play") {
      renderGameActivity(root, grade, topic);
    } else if (page === "activity" && grade && topic && formatKey === "test" && view === "play") {
      renderTestActivity(root, grade, topic);
    } else if (page === "activity" && grade && topic && formatKey === "worksheet") {
      renderWorksheetActivity(root, grade, topic, view === "answers");
    } else if (page === "progress") {
      renderProgressPage(root);
    } else if (page === "worksheets") {
      renderFormatDirectory(
        root,
        "Листы заданий для печати",
        "Все демонстрационные листы собраны в одном каталоге с быстрым переходом к печати и ответам.",
        "worksheet"
      );
    } else if (page === "games") {
      renderFormatDirectory(
        root,
        "Мини-игры",
        "Игровая практика по темам из разных классов с локальными достижениями.",
        "game"
      );
    } else if (page === "privacy") {
      renderPrivacyPage(root);
    } else {
      renderNotFound(root);
    }

    mountCookieNotice();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
