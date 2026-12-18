import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, ArrowRight, Heart, Lock, LockOpen, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ScratchCard } from './components/ScratchCard';
import { FloatingParticles } from './components/FloatingParticles';
import { BotanicalBackdrop } from './components/BotanicalBackdrop';
import { ambientMusic } from './utils/ambientMusic';

type Scene = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const START_DATE = new Date('2022-08-27T00:00:00+03:00').getTime();

function getTimeStats() {
  const diff = Math.max(0, Date.now() - START_DATE);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function formatNum(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function pluralRu(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const CHARACTER_LAYERS = [
  {
    id: 'voice',
    title: 'Твой голос и\u00A0запах',
    text: 'Голос, который я\u00A0узнаю из\u00A0тысячи. И\u00A0твой запах\u00A0— стоит просто обнять тебя и\u00A0уткнуться, и\u00A0весь мир вокруг сразу стихает.',
  },
  {
    id: 'beauty',
    title: 'Ты\u00A0сама',
    text: 'Лучшая фигура, лучшее лицо\u00A0— я\u00A0смотрю на\u00A0тебя и\u00A0каждый раз не\u00A0верю, какая ты\u00A0нереальная. И\u00A0что ты\u00A0— моя.',
  },
  {
    id: 'kitchen',
    title: 'Как ты\u00A0готовишь',
    text: 'То, что ты\u00A0творишь на\u00A0кухне\u00A0— это вообще отдельный язык любви. Ни\u00A0один ресторан не\u00A0сравнится с\u00A0твоим ужином дома.',
  },
  {
    id: 'depth',
    title: 'Характер, который надо вскрывать',
    text: 'Ты\u00A0не\u00A0простая и\u00A0не\u00A0поверхностная\u00A0— тебя нужно узнавать слой за\u00A0слоем. И\u00A0чем глубже я\u00A0тебя знаю, тем сильнее люблю.',
  },
  {
    id: 'caprices',
    title: 'Твои тараканы, хочухи и\u00A0капризы',
    text: 'Все твои заскоки, настроение и\u00A0«хочу прямо сейчас»\u00A0— я\u00A0люблю тебя не\u00A0вопреки им, а\u00A0вместе с\u00A0ними. И\u00A0мне в\u00A0кайф их\u00A0исполнять.',
  },
];

const DODGE_TEXTS = [
  'Дай подумать',
  'Ой, поймала… но\u00A0я\u00A0убегаю!',
  'Ай, щекотно!',
  'Нет, так просто не\u00A0дамся',
  'Упс, выскользнула из-под пальца',
  'Шустрая какая, но\u00A0я\u00A0быстрее',
  'Кнопка застеснялась и\u00A0отпрыгнула',
  'Неа, я\u00A0ещё попрыгаю',
  'Попала! Но\u00A0это не\u00A0считается',
  'Сердечко не\u00A0разрешает',
  'Ой, опять передумала сидеть на\u00A0месте',
  'Эта кнопка сегодня в\u00A0отпуске',
  'Тут нажатие только в\u00A0шутку',
  'Ловкость пальцев и\u00A0никакой магии',
  'Пружинка сработала!',
  'Хоп\u00A0— и\u00A0я\u00A0уже тут',
  'Кажется, я\u00A0тебе подмигиваю',
  'Даже не\u00A0надейся меня удержать',
  'Ну\u00A0ладно, почти уговорила… нет',
  'Я\u00A0просто люблю прыгать',
  'Кнопка требует обнимашек',
  'Слишком много любви на\u00A0экране',
  'Ой, закружилась голова',
  'Смотри, как могу!',
  'Упрямая, прямо как ты',
  'Всё ещё бегаю',
  'Устала, но\u00A0держусь',
  'Почти сдалась… почти',
  'Ладно, ты\u00A0победила',
  'Всё, сдаюсь\u00A0— жми «Да»',
];

export function App() {
  const [scene, setScene] = useState<Scene>(0);
  const [stats, setStats] = useState(getTimeStats);
  const [musicOn, setMusicOn] = useState(false);
  const [openedLayers, setOpenedLayers] = useState<Record<string, boolean>>({ voice: true });

  const [scratched, setScratched] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [dodgeTransform, setDodgeTransform] = useState({ x: 0, y: 0, rot: 0 });
  const [heartBeatActive, setHeartBeatActive] = useState(false);
  const arenaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStats(getTimeStats());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-scene', String(scene));
    if (scene >= 5) {
      document.body.classList.add('evening-mode');
    } else {
      document.body.classList.remove('evening-mode');
    }
    return () => {
      document.body.classList.remove('evening-mode');
      document.body.removeAttribute('data-scene');
    };
  }, [scene]);

  // Progressive heartbeat synced to the music across Scenes 1..5 (gentle -> stronger)
  useEffect(() => {
    if (scene < 1 || scene > 5) return;
    const intensity = scene as 1 | 2 | 3 | 4 | 5;

    const triggerBeat = () => {
      if (scene === 5) {
        setHeartBeatActive(true);
        window.setTimeout(() => setHeartBeatActive(false), 260);
      }
      ambientMusic.vibrateHeartbeat(intensity);
    };

    triggerBeat();
    if (musicOn) {
      return ambientMusic.onBeat(triggerBeat);
    }
    const id = window.setInterval(triggerBeat, 1560);
    return () => window.clearInterval(id);
  }, [scene, musicOn]);

  // Autonomous playful jumping of the dodge button on Scene 6 once scratched
  useEffect(() => {
    if (scene !== 6 || !scratched || accepted) return;
    const id = window.setInterval(() => {
      const arena = arenaRef.current;
      const maxX = arena ? Math.min(82, arena.clientWidth * 0.22) : 56;
      const signX = Math.random() > 0.5 ? 1 : -1;
      setDodgeTransform({
        x: signX * (20 + Math.random() * maxX),
        y: 6 + Math.random() * 34,
        rot: (Math.random() - 0.5) * 14,
      });
    }, 1650);
    return () => window.clearInterval(id);
  }, [scene, scratched, accepted]);

  const goScene = (next: Scene) => {
    ambientMusic.vibrateTap();
    setScene(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLayer = (id: string) => {
    ambientMusic.vibrateTap();
    setOpenedLayers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openedCount = Object.values(openedLayers).filter(Boolean).length;

  // Bounded strictly inside .dodge-arena below .btn-yes with lively arc + tilt
  const moveDodgeButton = () => {
    ambientMusic.vibrateTap();
    const arena = arenaRef.current;
    const maxX = arena ? Math.min(86, arena.clientWidth * 0.22) : 60;
    const signX = dodgeTransform.x >= 0 ? -1 : 1;
    const nextX = signX * (24 + Math.random() * maxX);
    const nextY = 6 + Math.random() * 34;
    const nextRot = (Math.random() - 0.5) * 14;

    setDodgeTransform({ x: nextX, y: nextY, rot: nextRot });
    setDodgeCount((c) => c + 1);
  };

  const triggerCelebration = () => {
    ambientMusic.vibrateHeartbeat();
    setAccepted(true);
    ambientMusic.playCelebrationChord();
    const colors = ['#e5c396', '#b68854', '#faf4ec', '#2d5c48'];

    const fire = (opts: confetti.Options) => {
      confetti({ ...opts, colors });
    };

    fire({ particleCount: 110, spread: 90, origin: { y: 0.65 } });
    window.setTimeout(() => {
      fire({ particleCount: 65, angle: 60, spread: 60, origin: { x: 0.1, y: 0.7 } });
      fire({ particleCount: 65, angle: 120, spread: 60, origin: { x: 0.9, y: 0.7 } });
    }, 260);
    window.setTimeout(() => {
      fire({ particleCount: 80, spread: 100, origin: { y: 0.5 } });
    }, 620);
  };

  return (
    <>
      <div className="sunlit-bg">
        <div className="sunlit-orb sunlit-orb-1" />
        <div className="sunlit-orb sunlit-orb-2" />
      </div>
      <BotanicalBackdrop />
      <FloatingParticles />
      <div className="paper-grain" />

      <div className="top-controls">
        <div className="scene-progress" aria-label="Прогресс">
          {([0, 1, 2, 3, 4, 5, 6] as Scene[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => goScene(s)}
              className={`scene-dot ${scene === s ? 'active' : scene > s ? 'done' : ''}`}
              aria-label={`Страница ${s + 1}`}
            />
          ))}
        </div>

        <button
          type="button"
          className="sound-btn"
          onClick={() => {
            ambientMusic.vibrateTap();
            setMusicOn(ambientMusic.toggle());
          }}
          aria-label="Переключить звук"
        >
          {musicOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
      </div>

      {/* SCENE 0: COVER */}
      {scene === 0 && (
        <main className="scene-stage" key="s0">
          <div className="hairline-draw" />
          <h1 className="display-title fade-1">
            Марина, <em>родная</em>
          </h1>
          <p className="thought-text fade-2">
            Я&nbsp;знаю, что ты&nbsp;давно ждала этих слов. Отложи на&nbsp;пару минут всё вокруг&nbsp;— сегодня я&nbsp;хочу сказать их&nbsp;тебе по-настоящему.
          </p>
        </main>
      )}

      {/* SCENE 1: HOW WE MET */}
      {scene === 1 && (
        <main className="scene-stage" key="s1">
          <div className="hairline-draw" />
          <h2 className="display-title fade-1">
            Всё началось <em>случайно</em>
          </h2>
          <p className="thought-text fade-2">
            Обычная смена в&nbsp;2022&nbsp;году. Я&nbsp;ничего не&nbsp;ждал от&nbsp;того дня&nbsp;— просто пришёл работать.
          </p>
          <p className="thought-text fade-3">
            А&nbsp;встретил тебя&nbsp;— и&nbsp;сам не&nbsp;заметил, как вся моя жизнь потихоньку стала крутиться вокруг твоего голоса и&nbsp;твоего имени.
          </p>
        </main>
      )}

      {/* SCENE 2: TWO DATES */}
      {scene === 2 && (
        <main className="scene-stage" key="s2">
          <div className="hairline-draw" />
          <h2 className="display-title fade-1">
            Два дня, с&nbsp;которых <em>всё по-настоящему</em>
          </h2>

          <div className="dates-stack fade-2">
            <div className="date-card">
              <div className="date-num">08.06.2022</div>
              <div className="date-label">Первый поцелуй</div>
              <p className="date-desc">
                Та&nbsp;самая секунда, когда весь остальной мир просто исчез. После неё сомнений уже не&nbsp;осталось.
              </p>
            </div>

            <div className="date-card">
              <div className="date-num">27.08.2022</div>
              <div className="date-label">Мы&nbsp;стали «мы»</div>
              <p className="date-desc">
                День, с&nbsp;которого у&nbsp;меня больше не&nbsp;было ни&nbsp;одного плана на&nbsp;будущее без тебя.
              </p>
            </div>
          </div>
        </main>
      )}

      {/* SCENE 3: PAUSE ON TIME */}
      {scene === 3 && (
        <main className="scene-stage" key="s3">
          <div className="big-number fade-1">{formatNum(stats.days)}</div>
          <div className="big-unit fade-1">
            {pluralRu(stats.days, 'день', 'дня', 'дней')} вместе · +{stats.seconds}&nbsp;сек
          </div>

          <div className="thought-stack">
            <div className="thought-pill fade-2">
              Это целых <strong>{formatNum(stats.days)}</strong>&nbsp;{pluralRu(stats.days, 'утро', 'утра', 'утер')}, когда я&nbsp;просыпаюсь и&nbsp;знаю, что ты&nbsp;у&nbsp;меня есть.
            </div>
            <div className="thought-pill fade-3">
              Это больше <strong>{formatNum(stats.hours)}</strong>&nbsp;{pluralRu(stats.hours, 'часа', 'часов', 'часов')}&nbsp;— твоей заботы, смеха, вкусных ужинов и&nbsp;наших объятий.
            </div>
            <div className="thought-pill fade-4">
              И&nbsp;я&nbsp;знаю, как долго ты&nbsp;ждала этого шага. Мне хотелось прийти к&nbsp;нему не&nbsp;наспех, а&nbsp;так, чтобы это было навсегда.
            </div>
          </div>
        </main>
      )}

      {/* SCENE 4: UNLOCKING HER CHARACTER LAYERS */}
      {scene === 4 && (
        <main className="scene-stage" key="s4">
          <div className="layers-counter fade-1">
            Вскрыто {openedCount} из&nbsp;{CHARACTER_LAYERS.length}
          </div>
          <h2 className="display-title fade-1" style={{ marginBottom: '8px' }}>
            За&nbsp;что я&nbsp;тебя <em>люблю</em>
          </h2>
          <p className="thought-text fade-1" style={{ fontSize: '0.94rem' }}>
            Нажимай и&nbsp;открывай каждый слой.
          </p>

          <div className="layers-stack fade-2">
            {CHARACTER_LAYERS.map((layer) => {
              const isOpen = !!openedLayers[layer.id];
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => toggleLayer(layer.id)}
                  className={`layer-card ${isOpen ? 'opened' : ''}`}
                >
                  <div className="layer-head">
                    <span className="layer-title">{layer.title}</span>
                    <span className="layer-badge">
                      {isOpen ? <LockOpen size={15} /> : <Lock size={15} />}
                    </span>
                  </div>
                  {isOpen && <p className="layer-body">{layer.text}</p>}
                </button>
              );
            })}
          </div>
        </main>
      )}

      {/* SCENE 5: EVENING VELVET CLIMAX WITH HEARTBEAT */}
      {scene === 5 && (
        <main className="scene-stage" key="s5">
          <div
            className={`fade-1 heartbeat-icon ${heartBeatActive ? 'beat' : ''}`}
            style={{ color: 'var(--gold)', marginBottom: '22px' }}
          >
            <Heart size={32} strokeWidth={1.5} fill="rgba(229, 195, 150, 0.28)" />
          </div>
          <h2 className="display-title fade-1">
            Время ожидания <em>закончилось</em>
          </h2>
          <p className="thought-text fade-2">
            Я&nbsp;больше не&nbsp;хочу, чтобы ты&nbsp;просто ждала. И&nbsp;не&nbsp;хочу называть тебя просто «моя девушка».
          </p>
          <p className="thought-text fade-3">
            Я&nbsp;хочу, чтобы ты&nbsp;была моей женой&nbsp;— и&nbsp;просыпаться рядом с&nbsp;тобой всю жизнь.
          </p>
        </main>
      )}

      {/* SCENE 6: SCRATCH CARD FINALE */}
      {scene === 6 && (
        <main className="scene-stage" key="s6">
          <div className="fade-1" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <ScratchCard
              revealed={scratched}
              onReveal={() => {
                ambientMusic.vibrateHeartbeat();
                setScratched(true);
              }}
            >
              {!accepted ? (
                <>
                  <div className="eyes-up-cue">
                    <Sparkles size={13} />
                    <span>А&nbsp;теперь подними глаза на&nbsp;меня</span>
                  </div>

                  <h2 className="proposal-question">
                    Марина, ты&nbsp;выйдешь <em>за&nbsp;меня?</em>
                  </h2>

                  <p className="proposal-sub">
                    Посмотри на&nbsp;меня&nbsp;— я&nbsp;жду твоего ответа.
                  </p>

                  <div className="decision-stack">
                    <button type="button" className="btn-yes" onClick={triggerCelebration}>
                      Да!
                    </button>

                    <div className="dodge-arena" ref={arenaRef}>
                      <button
                        type="button"
                        className="btn-dodge"
                        onMouseEnter={moveDodgeButton}
                        onTouchStart={(e) => {
                          e.preventDefault();
                          moveDodgeButton();
                        }}
                        onClick={moveDodgeButton}
                        style={{
                          transform: `translate(${dodgeTransform.x}px, ${dodgeTransform.y}px) rotate(${dodgeTransform.rot}deg)`,
                        }}
                      >
                        {DODGE_TEXTS[Math.min(dodgeCount, DODGE_TEXTS.length - 1)]}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <div className="accepted-pill">
                    <Sparkles size={14} />
                    <span>Она сказала «Да»</span>
                  </div>
                  <h2 className="proposal-question">
                    Я&nbsp;люблю тебя, <em>Марина</em>
                  </h2>
                  <p className="proposal-sub" style={{ margin: '0 auto' }}>
                    Это самое счастливое мгновение моей жизни.
                  </p>
                </div>
              )}
            </ScratchCard>
          </div>
        </main>
      )}

      {/* FIXED THUMB-ZONE BOTTOM NAVIGATION */}
      {scene < 6 && (
        <nav className="bottom-nav" aria-label="Навигация">
          {scene > 0 && (
            <button
              type="button"
              className="btn-back"
              onClick={() => goScene((scene - 1) as Scene)}
              aria-label="Назад"
            >
              <ArrowLeft size={15} />
            </button>
          )}

          <button
            type="button"
            className="btn-next"
            onClick={() => {
              if (scene === 0) {
                ambientMusic.start();
                setMusicOn(true);
              }
              goScene((scene + 1) as Scene);
            }}
          >
            <span>
              {scene === 0 ? 'Открыть' : scene === 5 ? 'Последняя страница' : 'Дальше'}
            </span>
            <ArrowRight size={15} />
          </button>
        </nav>
      )}
    </>
  );
}

export default App;
