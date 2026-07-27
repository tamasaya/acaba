import { useState, type FormEvent } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import pcbGallery from "./assets/pcb-gallery.png";
import { PcbAssemblyIntro } from "./components/PcbAssemblyIntro";
import { ProjectModeSwitch } from "./components/ProjectModeSwitch";
import "./App.css";

const specs = [
  ["Слои", "1–16"],
  ["Материалы", "FR-4, алюминий"],
  ["Толщина", "0,4–3,2 мм"],
  ["Срок", "от 5 дней"],
];
const features = [
  [
    "01",
    "Прозрачная цена",
    "Калькулятор учитывает все параметры и сразу показывает итоговую стоимость заказа.",
  ],
  [
    "02",
    "Проверка файлов",
    "Инженер проверит Gerber-файлы до запуска в производство и напишет, если заметит риск.",
  ],
  [
    "03",
    "Доставка без пауз",
    "Отправляем по России и СНГ, сообщаем статус производства на каждом этапе.",
  ],
];
const faqs = [
  [
    "Какие файлы можно загрузить?",
    "Принимаем Gerber, Drill и BOM. Если у вас только исходник в KiCad или Altium — напишите нам, поможем экспортировать комплект.",
  ],
  [
    "Можно заказать прототипы?",
    "Да. Сделаем небольшой тираж от 5 штук для проверки вашей идеи или подготовки к серийному производству.",
  ],
  [
    "Как проходит контроль качества?",
    "Платы проходят визуальный контроль и электрическое тестирование по согласованному проекту.",
  ],
];

export function BoardPreview() {
  return (
    <div className="board-card" aria-label="Пример печатной платы">
      <div className="board-toolbar">
        <span>ACABA / production preview</span>
        <span>GERBER READY</span>
      </div>
      <div className="pcb">
        <div className="trace trace-one" />
        <div className="trace trace-two" />
        <div className="trace trace-three" />
        <div className="chip">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="pcb-label">
          ACABA
          <br />
          <small>V.04 / 2026</small>
        </div>
        <b className="pad pad-a" />
        <b className="pad pad-b" />
        <b className="pad pad-c" />
        <b className="pad pad-d" />
        <span className="dot dot-a" />
        <span className="dot dot-b" />
        <span className="dot dot-c" />
        <span className="dot dot-d" />
      </div>
      <div className="board-notes">
        <span>4 слоя</span>
        <span>ENIG</span>
        <span>74 × 52 мм</span>
      </div>
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [fileName, setFileName] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [orderMode, setOrderMode] = useState<"draw" | "file">("draw");
  const sendForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormMessage(
      "Спасибо! В этой демонстрационной версии данные пока никуда не отправляются.",
    );
  };

  return (
    <main>
      <header className="nav wrap" style={{ background: "transparent", borderBottomColor: "transparent" }}>
        <a className="logo" href="#top" aria-label="ACABA — на главную">
          <span />
          ACABA
        </a>
        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Открыть меню"
        >
          {menuOpen ? "×" : "☰"}
        </button>
        <nav className={menuOpen ? "open" : ""}>
          <a href="#services">Возможности</a>
          <a href="#about">О компании</a>
          <a href="#process">Как работаем</a>
          <a href="#faq">Вопросы</a>
        </nav>
        <a className="button button-dark nav-cta" href="#order">
          Рассчитать заказ
        </a>
      </header>

      <section className="hero wrap" id="top">
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> Производство печатных плат
          </p>
          <h1>
            Платы, которые
            <br />
            собирают идеи
            <br />в <em>реальность.</em>
          </h1>
          <p className="lead">
            От первого прототипа до серийной поставки. Берём на себя
            производство, контроль и доставку.
          </p>
          <div className="hero-actions">
            <a className="button button-dark" href="#order">
              Рассчитать стоимость <b>→</b>
            </a>
            <a className="text-link" href="#process">
              Как это работает <b>↓</b>
            </a>
          </div>
        </div>
        <PcbAssemblyIntro />
      </section>
      <section className="spec-bar wrap" aria-label="Параметры производства">
        {specs.map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>

      <section className="section wrap" id="services">
        <p className="eyebrow">
          <span /> Возможности
        </p>
        <div className="section-intro">
          <h2>
            Всё для того, чтобы
            <br />
            ваше устройство заработало.
          </h2>
          <p>
            Работаем с простыми и сложными платами. Подскажем материалы и
            технологию, которые подходят именно вашему проекту.
          </p>
        </div>
        <div className="features">
          {features.map(([num, title, text]) => (
            <article className="feature" key={num}>
              <span>{num}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <a href="#order" aria-label={`${title}: подробнее`}>
                ↗
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="wrap about-grid">
          <div>
            <p className="eyebrow">
              <span /> О компании
            </p>
            <h2>
              Производство,
              <br />с которым легко
              <br />
              работать инженерам.
            </h2>
          </div>
          <div className="about-text">
            <p>
              ACABA — команда инженеров и производственников, которая помогает
              аппаратным командам пройти путь от первой идеи до готового тиража.
            </p>
            <p>
              Мы говорим на языке разработки: понимаем, почему важны допуски,
              сроки и аккуратная документация. Поэтому не просто принимаем
              файлы, а проверяем их перед производством.
            </p>
            <a className="text-link" href="#order">
              Обсудить проект <b>→</b>
            </a>
          </div>
        </div>
        <div className="wrap facts">
          <div>
            <strong>2018</strong>
            <span>год основания команды</span>
          </div>
          <div>
            <strong>5 000+</strong>
            <span>плат в малых и средних тиражах</span>
          </div>
          <div>
            <strong>24 ч</strong>
            <span>среднее время первичного ответа</span>
          </div>
          <div>
            <strong>3</strong>
            <span>этапа контроля качества</span>
          </div>
        </div>
      </section>

      <section className="board-gallery wrap" style={{ display: "grid", gridTemplateColumns: "0.8fr 1.2fr", gap: "48px", alignItems: "center", padding: "96px 0" }}>
        <div style={{ maxWidth: "430px" }}>
          <p className="eyebrow"><span /> Примеры работ</p>
          <h2>От простой платы<br />до сложной электроники.</h2>
          <p>Подбираем технологию под задачу: домашний датчик, промышленный контроллер или устройство, которое выходит в серию.</p>
        </div>
        <img src={pcbGallery} alt="Три печатные платы: зелёная, чёрная и синяя" style={{ width: "100%", borderRadius: "12px", border: "1px solid var(--line)" }} />
      </section>

      <section className="section wrap">
        <p className="eyebrow"><span /> Решения по отраслям</p>
        <div className="section-intro"><h2>Платы для задач,<br />где важна надёжность.</h2><p>Работаем с командами, которым нужны предсказуемые характеристики, контроль поставки и понятная инженерная коммуникация.</p></div>
        <div className="features industry-grid">
          <article className="feature"><span>01</span><h3>Промышленная автоматика</h3><p>Контроллеры, интерфейсные модули и силовая электроника для производства.</p></article>
          <article className="feature"><span>02</span><h3>Телеком и IoT</h3><p>Компактные многослойные платы для связи, мониторинга и удалённого управления.</p></article>
          <article className="feature"><span>03</span><h3>Приборостроение</h3><p>Платы для измерительных устройств, лабораторных приборов и прототипов.</p></article>
        </div>
      </section>

      <section className="capabilities" style={{ background: "#111", color: "#fff", padding: "96px 0" }}><div className="wrap"><p className="eyebrow"><span /> Технологические возможности</p><h2 style={{ fontSize: "clamp(36px,4vw,56px)", letterSpacing: "-1.8px", lineHeight: 1.08, fontWeight: 500 }}>Параметры, которые<br />можно согласовать с инженером.</h2><div className="capability-table" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", borderTop: "1px solid #464646", marginTop: "48px" }}><div><span>Количество слоёв</span><b>1–16</b></div><div><span>Минимальная линия / зазор</span><b>0,10 / 0,10 мм</b></div><div><span>Финишное покрытие</span><b>HASL, ENIG, OSP</b></div><div><span>Маска</span><b>Зелёная, чёрная, синяя, белая</b></div><div><span>Базовые материалы</span><b>FR-4, алюминий, high-Tg</b></div><div><span>Контроль</span><b>AOI, E-test, визуальная проверка</b></div></div><p className="capability-note" style={{ color: "#b6b6b3", maxWidth: "640px", lineHeight: 1.5, marginTop: "30px" }}>Указанные параметры — ориентир для первой оценки. Для нестандартных требований подготовим отдельный технологический маршрут.</p></div></section>

      <section className="quality wrap" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", padding: "96px 0" }}><div><p className="eyebrow"><span /> Качество</p><h2 style={{ fontSize: "clamp(36px,4vw,56px)", lineHeight: 1.08, letterSpacing: "-1.8px", fontWeight: 500 }}>Контроль — часть процесса, а не последний этап.</h2><p style={{ color: "var(--muted)", lineHeight: 1.5, marginTop: "28px" }}>На каждом заказе фиксируем критичные параметры, проверяем производственные файлы и контролируем плату перед отправкой.</p></div><div className="quality-list"><article><b>01</b><div><h3>DFM-проверка</h3><p>Смотрим зазоры, сверловку, маску и соответствие файлов производственным допускам.</p></div></article><article><b>02</b><div><h3>Оптическая инспекция</h3><p>Сверяем рисунок проводников и контактных площадок с эталонными данными.</p></div></article><article><b>03</b><div><h3>Финальная приёмка</h3><p>Проверяем внешний вид, маркировку, упаковку и комплектность перед отгрузкой.</p></div></article></div></section>

      <section className="section wrap news-section"><p className="eyebrow"><span /> База знаний</p><div className="section-intro"><h2>Полезно до того,<br />как отправить заказ.</h2><p>Короткие материалы для инженеров и команд, которые готовят первую или следующую ревизию платы.</p></div><div className="features"><article className="feature"><span>Гайд</span><h3>Как подготовить Gerber-файлы</h3><p>Чек-лист комплекта, который поможет ускорить проверку заказа.</p><a href="#order">↗</a></article><article className="feature"><span>Материалы</span><h3>FR-4, high-Tg или алюминий</h3><p>Как выбрать основу платы с учётом температуры и механической нагрузки.</p><a href="#order">↗</a></article><article className="feature"><span>Производство</span><h3>От прототипа к серии</h3><p>Что меняется в проекте, когда тираж становится регулярным.</p><a href="#order">↗</a></article></div></section>

      <section className="process-section" id="process">
        <div className="wrap process-grid">
          <div>
            <p className="eyebrow">
              <span /> Процесс
            </p>
            <h2>
              Короткий путь
              <br />
              от файла до платы.
            </h2>
            <a className="button button-light" href="#order">
              Начать заказ <b>→</b>
            </a>
          </div>
          <ol className="steps">
            <li>
              <span>01</span>
              <div>
                <h3>Загрузите файлы</h3>
                <p>Добавьте Gerber-архив и укажите параметры платы.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Согласуем детали</h3>
                <p>Проверим проект, уточним сроки и подтвердим цену.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Получите заказ</h3>
                <p>Изготовим, проверим и отправим удобной доставкой.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>
      <section className="quote wrap">
        <p>
          «Хорошая плата — та, о которой не приходится думать после запуска.»
        </p>
        <div>
          <span>Команда ACABA</span>
          <span>Производство электроники</span>
        </div>
      </section>

      <section className="section wrap faq" id="faq">
        <p className="eyebrow">
          <span /> Вопросы
        </p>
        <h2>
          Отвечаем до того,
          <br />
          как вы спросите.
        </h2>
        <div className="faq-list">
          {faqs.map(([question, answer], i) => (
            <article key={question}>
              <button
                onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                aria-expanded={faqOpen === i}
              >
                <span>{question}</span>
                <b>{faqOpen === i ? "−" : "+"}</b>
              </button>
              {faqOpen === i && <p>{answer}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="order wrap" id="order">
        <div className="order-intro">
          <p className="eyebrow">
            <span /> Ваш проект
          </p>
          <h2>Начните с идеи.</h2>
          <p>
            Набросайте схему, прикрепите файлы или опишите задачу. Всё останется
            в вашем браузере: это демонстрационная форма, данные пока никуда не
            отправляются.
          </p>
        </div>
        <div className="project-tabs">
          <ProjectModeSwitch value={orderMode} onChange={setOrderMode} />
          {orderMode === "draw" ? <div className="editor-wrap">
            <Excalidraw
              zenModeEnabled={true}
              UIOptions={{
                canvasActions: {
                  loadScene: false,
                  saveToActiveFile: false,
                  export: false,
                },
              }}
            />
          </div> : <label className="upload">
            <input
              type="file"
              accept=".zip,.rar,.7z,.pdf,.png,.jpg,.jpeg,.svg"
              onChange={(event) =>
                setFileName(event.target.files?.[0]?.name || "")
              }
            />
            <b>↑</b>
            <span>
              {fileName || "Выберите файл, Gerber-архив или изображение"}
            </span>
            <small>ZIP, PDF, PNG, JPG до 20 МБ</small>
          </label>}
        </div>
        <form className="contact-form" onSubmit={sendForm}>
          <label>
            Ваше имя
            <input required name="name" placeholder="Как к вам обращаться" />
          </label>
          <label>
            Почта или телефон
            <input required name="contact" placeholder="name@company.ru" />
          </label>
          <label>
            Комментарий
            <textarea
              name="comment"
              rows={4}
              placeholder="Расскажите о задаче"
            />
          </label>
          <button className="button button-dark" type="submit">
            Отправить запрос <b>→</b>
          </button>
          ДАННЫЕ НИКУДА НЕ ОТПРАВЛЯЮТСЯ — ЭТО ДЕМОНСТРАЦИОННАЯ ФОРМА.
          {formMessage && (
            <p className="form-note" role="status">
              {formMessage}
            </p>
          )}
        </form>
      </section>

      <section className="location wrap">
        <div className="location-map">
          <span>
            55.7512° N<br />
            37.6184° E
          </span>
          <i />
          <i />
          <i />
        </div>
        <div>
          <p className="eyebrow">
            <span /> Где мы
          </p>
          <h2>
            Москва,
            <br />
            Ленинская слобода, 19.
          </h2>
          <p>
            Офис и производственная координация — в Москве. Работаем с командами
            по всей России и СНГ.
          </p>
          <p className="location-meta">
            Пн–Пт, 10:00–19:00
            <br />
            <a href="mailto:hello@acaba.ru">hello@acaba.ru</a> · +7 (495)
            000-00-00
          </p>
        </div>
      </section>

      <footer>
        <div className="wrap footer-grid">
          <div>
            <a className="logo" href="#top">
              <span />
              ACABA
            </a>
            <p>Печатные платы для устройств, которые меняют мир.</p>
          </div>
          <div>
            <h3>Услуги</h3>
            <a href="#services">Прототипирование</a>
            <a href="#services">Серийные платы</a>
            <a href="#services">Контроль файлов</a>
          </div>
          <div>
            <h3>Компания</h3>
            <a href="#about">О нас</a>
            <a href="#process">Процесс</a>
            <a href="#faq">Вопросы</a>
          </div>
          <div>
            <h3>Контакты</h3>
            <a href="mailto:hello@acaba.ru">hello@acaba.ru</a>
            <a href="tel:+74950000000">+7 (495) 000-00-00</a>
            <span>Москва, Ленинская слобода, 19</span>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <small>© 2026 ACABA</small>
          <span>Политика конфиденциальности</span>
          <span>Условия использования</span>
        </div>
      </footer>
    </main>
  );
}
export default App;
