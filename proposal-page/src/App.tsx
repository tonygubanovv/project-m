import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { ScratchCard } from './components/ScratchCard';
import { FloatingParticles } from './components/FloatingParticles';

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

function haptic(ms = 12) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore on unsupported browsers
  }
}

function playWarmChord() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);

      gain.gain.setValueAtTime(0.0001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.04, now + i * 0.09 + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 3.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 3.4);
    });
  } catch {
    // Ignore audio errors
  }
}

const DODGE_TEXTS = [
  'Дай подумать',
  'Не попадёшь',
  'Кнопка убежала',
  'Нажми уже «Да»',
];

export function App() {
  const [scene, setScene] = useState<Scene>(0);
  const [stats, setStats] = useState(getTimeStats);

  const [scratched, setScratched] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [dodgeOffset, setDodgeOffset] = useState({ x: 0, y: 0 });
  const arenaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStats(getTimeStats());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const goScene = (next: Scene) => {
    haptic(10);
    setScene(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const moveDodgeButton = () => {
    haptic(18);
    const arena = arenaRef.current;
    const maxX = arena ? Math.min(100, arena.clientWidth * 0.22) : 70;
    const maxY = 36;
    const signX = dodgeOffset.x >= 0 ? -1 : 1;
    const signY = dodgeOffset.y >= 0 ? -1 : 1;

    setDodgeOffset({
      x: signX * (36 + Math.random() * maxX),
      y: signY * (14 + Math.random() * maxY),
    });
    setDodgeCount((c) => c + 1);
  };

  const triggerCelebration = () => {
    haptic(30);
    setAccepted(true);
    playWarmChord();
    const colors = ['#b88b58', '#dfbe95', '#e6c7bc', '#2d5c48', '#ffffff'];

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
      <FloatingParticles />
      <div className="paper-grain" />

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

      {/* SCENE 0: COVER */}
      {scene === 0 && (
        <main className="scene-stage" key="s0">
          <div className="emblem fade-1">М</div>
          <h1 className="display-title fade-1">
            Марина, <em>привет</em>
          </h1>
          <p className="thought-text fade-2">
            Отложи на&nbsp;пару минут всё вокруг. Я&nbsp;собрал здесь&nbsp;то, что давно хотел сказать тебе именно так.
          </p>
          <button
            type="button"
            className="btn-next fade-3"
            onClick={() => {
              playWarmChord();
              goScene(1);
            }}
          >
            <span>Открыть</span>
            <ArrowRight size={15} />
          </button>
        </main>
      )}

      {/* SCENE 1: HOW WE MET */}
      {scene === 1 && (
        <main className="scene-stage" key="s1">
          <h2 className="display-title fade-1">
            Мы&nbsp;встретились <em>случайно</em>
          </h2>
          <p className="thought-text fade-2">
            Обычная смена в&nbsp;2022&nbsp;году. Я&nbsp;ничего не&nbsp;ждал от&nbsp;того дня, просто пришёл работать.
          </p>
          <p className="thought-text fade-3">
            А&nbsp;встретил тебя&nbsp;— и&nbsp;с&nbsp;тех пор каждое моё утро начинается с&nbsp;мысли о&nbsp;тебе.
          </p>
          <button type="button" className="btn-next fade-4" onClick={() => goScene(2)}>
            <span>Дальше</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="btn-back" onClick={() => goScene(0)}>
            Назад
          </button>
        </main>
      )}

      {/* SCENE 2: TWO DATES */}
      {scene === 2 && (
        <main className="scene-stage" key="s2">
          <h2 className="display-title fade-1">
            Два дня, с&nbsp;которых <em>всё по-настоящему</em>
          </h2>

          <div className="dates-stack fade-2">
            <div className="date-card">
              <div className="date-num">08.06.2022</div>
              <div className="date-label">Первый поцелуй</div>
              <p className="date-desc">
                Та&nbsp;самая секунда, когда всё вокруг замерло. После неё сомнений уже не&nbsp;осталось.
              </p>
            </div>

            <div className="date-card">
              <div className="date-num">27.08.2022</div>
              <div className="date-label">Мы&nbsp;вместе</div>
              <p className="date-desc">
                День, с&nbsp;которого у&nbsp;нас появился общий путь и&nbsp;своё «навсегда».
              </p>
            </div>
          </div>

          <button type="button" className="btn-next fade-3" onClick={() => goScene(3)}>
            <span>Дальше</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="btn-back" onClick={() => goScene(1)}>
            Назад
          </button>
        </main>
      )}

      {/* SCENE 3: PAUSE ON TIME TOGETHER */}
      {scene === 3 && (
        <main className="scene-stage" key="s3">
          <div className="big-number fade-1">{formatNum(stats.days)}</div>
          <div className="big-unit fade-1">
            {pluralRu(stats.days, 'день', 'дня', 'дней')} вместе · +{stats.seconds}&nbsp;сек
          </div>

          <div className="thought-stack">
            <div className="thought-pill fade-2">
              Это целых <strong>{formatNum(stats.days)}</strong>&nbsp;{pluralRu(stats.days, 'утро', 'утра', 'утер')}, когда я&nbsp;просыпаюсь и&nbsp;знаю, что ты&nbsp;рядом.
            </div>
            <div className="thought-pill fade-3">
              Это больше <strong>{formatNum(stats.hours)}</strong>&nbsp;{pluralRu(stats.hours, 'часа', 'часов', 'часов')}&nbsp;— наших разговоров, смеха, объятий и&nbsp;тихой заботы друг о&nbsp;друге.
            </div>
            <div className="thought-pill fade-4">
              Это <strong>{formatNum(stats.minutes)}</strong>&nbsp;{pluralRu(stats.minutes, 'минута', 'минуты', 'минут')}, после которых я&nbsp;понимаю: мне всё ещё мало.
            </div>
          </div>

          <button type="button" className="btn-next fade-4" onClick={() => goScene(4)}>
            <span>Дальше</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="btn-back" onClick={() => goScene(2)}>
            Назад
          </button>
        </main>
      )}

      {/* SCENE 4: WHY YOU */}
      {scene === 4 && (
        <main className="scene-stage" key="s4">
          <h2 className="display-title fade-1">
            Я&nbsp;люблю тебя <em>настоящую</em>
          </h2>
          <p className="thought-text fade-2">
            Твоё тепло, от&nbsp;которого сразу спокойно. Твой смех, который лечит любой мой день. Твою живость, шутки и&nbsp;то, что ты&nbsp;ни&nbsp;на&nbsp;кого не&nbsp;похожа.
          </p>
          <p className="thought-text fade-3">
            Люблю даже те&nbsp;моменты, когда ты&nbsp;долго не&nbsp;можешь решиться&nbsp;— в&nbsp;каждой твоей мелочи столько тебя, что хочется беречь это всю жизнь.
          </p>
          <button type="button" className="btn-next fade-4" onClick={() => goScene(5)}>
            <span>Дальше</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="btn-back" onClick={() => goScene(3)}>
            Назад
          </button>
        </main>
      )}

      {/* SCENE 5: THE REALIZATION */}
      {scene === 5 && (
        <main className="scene-stage" key="s5">
          <div className="fade-1" style={{ color: 'var(--gold)', marginBottom: '20px' }}>
            <Heart size={24} strokeWidth={1.5} />
          </div>
          <h2 className="display-title fade-1">
            Мне мало просто <em>встречаться</em>
          </h2>
          <p className="thought-text fade-2">
            Я&nbsp;больше не&nbsp;хочу называть тебя просто «моя девушка».
          </p>
          <p className="thought-text fade-3">
            Я&nbsp;хочу просыпаться рядом с&nbsp;тобой всегда&nbsp;— в&nbsp;нашем общем доме, в&nbsp;нашей общей жизни.
          </p>
          <button type="button" className="btn-next fade-4" onClick={() => goScene(6)}>
            <span>Последняя страница</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="btn-back" onClick={() => goScene(4)}>
            Назад
          </button>
        </main>
      )}

      {/* SCENE 6: SCRATCH CARD FINALE */}
      {scene === 6 && (
        <main className="scene-stage" key="s6">
          <div className="fade-1" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <ScratchCard
              revealed={scratched}
              onReveal={() => {
                haptic(20);
                setScratched(true);
                playWarmChord();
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

                  <div className="decision-arena" ref={arenaRef}>
                    <button type="button" className="btn-yes" onClick={triggerCelebration}>
                      Да!
                    </button>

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
                        transform: `translate(${dodgeOffset.x}px, ${dodgeOffset.y}px)`,
                      }}
                    >
                      {DODGE_TEXTS[Math.min(dodgeCount, DODGE_TEXTS.length - 1)]}
                    </button>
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
    </>
  );
}

export default App;
