import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Laptop,
  Languages,
  MapPin,
  Send,
  Wrench,
} from 'lucide-react';

type Role = 'customer' | 'student';

type InterestFormValues = {
  name: string;
  contact: string;
  message: string;
  role: Role;
};

const heroTags = [
  { label: 'Montáž', icon: Wrench, tilt: '-rotate-6' },
  { label: 'IT a technika', icon: Laptop, tilt: 'rotate-6' },
  { label: 'Preklady', icon: Languages, tilt: 'rotate-3' },
  { label: 'Doučovanie', icon: GraduationCap, tilt: '-rotate-3' },
];

const heroTagPositions = [
  'left-[10%] top-[14%]',
  'right-[10%] top-[14%]',
  'left-[8%] bottom-[16%]',
  'right-[8%] bottom-[16%]',
];

const stories = [
  {
    title: 'Montáž nábytku',
    description:
      'Skladanie skríň, stolov, políc a drobné úpravy v byte (bez zásahov do elektriny).',
    image: '/stories/sofa.jpeg',
    imageAlt: 'Montáž nábytku v byte',
    icon: Wrench,
    tags: ['Nábytok', 'Drobné úpravy', 'V byte'],
  },
  {
    title: 'IT a technika',
    description:
      'Nastavenie Windows/Linux, Wi-Fi routera, tlačiarne alebo vyčistenie notebooku.',
    image: '/stories/it.jpeg',
    imageAlt: 'Nastavenie počítača a techniky',
    icon: Laptop,
    tags: ['Windows / Linux', 'Wi-Fi', 'Notebook'],
  },
  {
    title: 'Preklady a sprievod',
    description:
      'Pomoc s formulármi, preklad textov alebo jazykový sprievod v banke či na úrade.',
    image: '/stories/translator.jpeg',
    imageAlt: 'Preklady a jazykový sprievod',
    icon: Languages,
    tags: ['Formuláre', 'Preklady', 'Sprievod'],
  },
  {
    title: 'Doučovanie',
    description:
      'Príprava na skúšky a pomoc s matematikou, informatikou, angličtinou alebo slovenčinou.',
    image: '/stories/lessons.jpeg',
    imageAlt: 'Doučovanie a príprava na skúšky',
    icon: GraduationCap,
    tags: ['Matematika', 'Informatika', 'Jazyky'],
  },
];

const STORY_INTERVAL_MS = 5000;

const steps = [
  {
    title: '1. Zákazník zadá úlohu',
    description: 'Krátky popis toho, s čím treba pomôcť a kedy.',
  },
  {
    title: '2. Študent zareaguje na úlohu',
    description: 'Overení študenti sa prihlásia na ponuku.',
  },
  {
    title: '3. Výber a bezpečná platba',
    description:
      'Zákazník si vyberie študenta a po dokončení prebehne platba cez platformu.',
  },
];

export default function App() {
  const [role, setRole] = useState<Role>('customer');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [state, submitToFormspree, resetForm] =
    useForm<InterestFormValues>('mljndbje');
  const contactRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const formSectionRef = useRef<HTMLElement>(null);
  const hasContactError =
    Boolean(error) || Boolean(state.errors?.getFieldErrors('contact').length);
  const contactEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim())
    ? contact.trim()
    : '';
  const [activeStory, setActiveStory] = useState(0);
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const activeStoryItem = stories[activeStory];
  const storyProgressRef = useRef(0);
  const progressFillRef = useRef<HTMLSpanElement>(null);

  const goToStory = (index: number) => {
    setActiveStory((index + stories.length) % stories.length);
  };

  const showPreviousStory = () => {
    setActiveStory(
      (current) => (current - 1 + stories.length) % stories.length,
    );
  };

  const showNextStory = () => {
    setActiveStory((current) => (current + 1) % stories.length);
  };

  useEffect(() => {
    storyProgressRef.current = 0;
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = 'scaleX(0)';
    }
  }, [activeStory]);

  useEffect(() => {
    if (
      isStoryPaused ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      storyProgressRef.current = Math.min(
        1,
        storyProgressRef.current + (now - last) / STORY_INTERVAL_MS,
      );
      last = now;

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${storyProgressRef.current})`;
      }

      if (storyProgressRef.current >= 1) {
        setActiveStory((current) => (current + 1) % stories.length);
        return;
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frame);
  }, [activeStory, isStoryPaused]);

  useEffect(() => {
    const hero = heroRef.current;
    const formSection = formSectionRef.current;
    if (!hero && !formSection) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const update = () => {
      frame = 0;
      const viewportHeight = window.innerHeight;

      if (motionQuery.matches) {
        hero?.style.removeProperty('--hero-min-height');
        formSection?.style.removeProperty('--form-min-height');
        return;
      }

      if (hero) {
        const progress = Math.min(
          1,
          Math.max(0, window.scrollY / (viewportHeight * 0.85)),
        );
        hero.style.setProperty(
          '--hero-min-height',
          `${100 - progress * 20}svh`,
        );
      }

      if (formSection) {
        const rect = formSection.getBoundingClientRect();
        const progress = Math.min(
          1,
          Math.max(0, (viewportHeight - rect.top) / (viewportHeight * 0.6)),
        );
        formSection.style.setProperty(
          '--form-min-height',
          `${100 - progress * 14}svh`,
        );
      }
    };

    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    motionQuery.addEventListener('change', scheduleUpdate);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      motionQuery.removeEventListener('change', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToInterestForm = () => {
    const form = document.getElementById('interest-form');
    if (!form) return;

    const hero = heroRef.current;
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const previousHeroMinHeight =
      hero?.style.getPropertyValue('--hero-min-height') ?? '';

    if (hero && !reduceMotion) {
      hero.style.setProperty('--hero-min-height', '80svh');
    }

    const target =
      form.getBoundingClientRect().top + window.scrollY - 7 * 16;

    if (hero) {
      if (previousHeroMinHeight) {
        hero.style.setProperty('--hero-min-height', previousHeroMinHeight);
      } else {
        hero.style.removeProperty('--hero-min-height');
      }
    }

    window.scrollTo({
      top: Math.max(0, target),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!contact.trim()) {
      event.preventDefault();
      setError('Prosím, vyplňte e-mail alebo Telegram / telefón.');
      contactRef.current?.focus();
      return;
    }

    setError('');
    void submitToFormspree(event);
  };

  const handleAnotherResponse = () => {
    resetForm();
    setName('');
    setContact('');
    setMessage('');
    setError('');
    setRole('customer');
  };

  return (
    <div className="min-h-screen bg-[#F7FBFD] font-sans text-[#1E293B] antialiased selection:bg-[#74BCE0] selection:text-white">
      <main>
        <section
          ref={heroRef}
          className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#5EAAD3]"
          style={{ minHeight: 'var(--hero-min-height, 100vh)' }}
        >
          <img
            src="/zilina.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#5EAAD3]/95 via-[#5EAAD3]/80 to-[#5EAAD3]/55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#5EAAD3]/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-28 -top-40 h-[560px] w-[560px] rounded-full border-2 border-dashed border-white/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-44 -left-36 h-[420px] w-[420px] rounded-full border-2 border-dashed border-white/15"
          />

          <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pb-28 lg:pt-24">
            <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
              <div className="max-w-2xl">
                <h1 className="max-w-2xl text-[2rem] font-black leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl">
                  Drobná pomoc v Žiline bez zbytočného hľadania
                </h1>

                <p className="mt-6 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
                  Prepájame ľudí s nedostatkom času a cudzincov so šikovnými
                  študentmi z UNIZA. Od montáže nábytku až po nastavenie počítača.
                </p>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={scrollToInterestForm}
                    className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-black text-[#1E293B] shadow-md shadow-[#2D6F8E]/15 transition hover:bg-[#F7FBFD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:w-auto"
                  >
                    Získať skorý prístup
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EAF6FB] text-[#2D7FA8] transition group-hover:translate-x-0.5">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>

              <div className="relative mx-auto flex min-h-[420px] w-full max-w-md items-center justify-center sm:min-h-[500px] lg:min-h-[620px] lg:max-w-none">
                <div
                  aria-hidden="true"
                  className="absolute h-[300px] w-[300px] rounded-full border-2 border-dashed border-white/35 motion-safe:animate-spin-slow sm:h-[380px] sm:w-[380px] lg:h-[540px] lg:w-[540px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute h-[230px] w-[230px] rounded-full border border-white/20 motion-safe:animate-spin-slow sm:h-[300px] sm:w-[300px] lg:h-[420px] lg:w-[420px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute h-[190px] w-[190px] rounded-full bg-white/10 motion-safe:animate-spin-slow sm:h-[250px] sm:w-[250px] lg:h-[360px] lg:w-[360px]"
                />
                <img
                  src="/girl-cloud.png"
                  alt=""
                  aria-hidden="true"
                  className="relative z-10 h-[270px] w-auto max-w-none select-none object-contain drop-shadow-[0_18px_30px_rgba(30,41,59,0.2)] motion-safe:animate-float sm:h-[360px] lg:h-[480px]"
                />

                <div className="pointer-events-none absolute inset-0">
                  {heroTags.map((tag, index) => {
                    const Icon = tag.icon;
                    return (
                      <div
                        key={tag.label}
                        className={`absolute ${heroTagPositions[index]}`}
                      >
                        <div>
                          <div
                            className={`${tag.tilt} rounded-2xl border border-slate-100 bg-white p-2.5 pr-4 text-[#1E293B] shadow-md`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF6FB] text-[#2D7FA8]">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span className="text-sm font-bold">
                                {tag.label}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#F7FBFD] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-black tracking-[-0.03em] text-[#1E293B] sm:text-4xl lg:text-[2.75rem]">
                Čo riešime?
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                Dve strany jednej jednoduchej myšlienky: menej hľadania a viac
                skutočnej pomoci.
              </p>
            </div>

            <div className="relative mt-12 grid gap-6 md:grid-cols-2 md:gap-12">
              <div
                aria-hidden="true"
                className="absolute bottom-10 left-1/2 top-10 hidden -translate-x-1/2 border-l border-dashed border-[#74BCE0]/50 md:block"
              />

              <article className="relative flex min-h-[430px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-[#F4FBFE] via-[#EAF6FB] to-[#DDEFF8] p-7 shadow-sm sm:min-h-[480px] sm:p-9">
                <img
                  src="/man-cloud.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-4 h-[104%] w-auto max-w-none select-none object-contain sm:-right-1"
                />
                <div className="relative">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#2D7FA8]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    Pre zákazníkov
                  </span>
                  <h3 className="mt-4 max-w-[15ch] text-2xl font-black leading-tight tracking-[-0.02em] text-[#1E293B] sm:text-[1.7rem]">
                    Nemáte čas alebo kontakty?
                  </h3>
                </div>
                <div className="relative mt-auto -mx-7 -mb-7 bg-gradient-to-t from-[#5EAAD3] from-35% via-[#5EAAD3]/90 via-65% to-transparent px-7 pb-7 pt-16 sm:-mx-9 sm:-mb-9 sm:px-9 sm:pb-9 sm:pt-20">
                  <p className="text-sb font-medium leading-6 text-[#FFFFFF] sm:text-base sm:leading-7">
                    Potrebujete poskladať skriňu, nastaviť Wi-Fi alebo pomôcť
                    s prekladom na úrade? Namiesto zdĺhavého hľadania zadáte
                    úlohu na pár klikov.
                  </p>
                  <div className="mt-4 hidden gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex">
                    {['Rýchle zadanie', 'Jasné podmienky', 'Férová cena'].map(
                      (label) => (
                        <span
                          key={label}
                          className="shrink-0 whitespace-nowrap rounded-lg border border-white/70 bg-white/60 px-2.5 py-1 text-[11px] font-semibold leading-4 text-[#1E293B]"
                        >
                          {label}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </article>

              <article className="relative flex min-h-[430px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-[#F4FBFE] via-[#EAF6FB] to-[#DDEFF8] p-7 shadow-sm sm:min-h-[480px] sm:p-9">
                <img
                  src="/guy-cloud.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-4 h-[104%] w-auto max-w-none select-none object-contain sm:-right-1"
                />
                <div className="relative">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#2D7FA8]">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    Pre študentov
                  </span>
                  <h3 className="mt-4 max-w-[15ch] text-2xl font-black leading-tight tracking-[-0.02em] text-[#1E293B] sm:text-[1.7rem]">
                    Hľadáte flexibilnú brigádu?
                  </h3>
                </div>
                <div className="relative mt-auto -mx-7 -mb-7 bg-gradient-to-t from-[#5EAAD3] from-35% via-[#5EAAD3]/90 via-65% to-transparent px-7 pb-7 pt-16 sm:-mx-9 sm:-mb-9 sm:px-9 sm:pb-9 sm:pt-20">
                  <p className="text-sb font-medium leading-6 text-[#FFFFFF] sm:text-base sm:leading-7">
                    Máte voľno medzi prednáškami a viete pomôcť s IT, doučovaním
                    alebo montážou? Vyberiete si úlohy, ktoré vám sedia, legálne
                    a férovo.
                  </p>
                  <div className="mt-4 hidden gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex">
                    {['Podľa vášho času', 'Legálna brigáda', 'Férové ohodnotenie'].map(
                      (label) => (
                        <span
                          key={label}
                          className="shrink-0 whitespace-nowrap rounded-lg border border-white/70 bg-white/60 px-2.5 py-1 text-[11px] font-semibold leading-4 text-[#1E293B]"
                        >
                          {label}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-100 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-black tracking-[-0.03em] text-[#1E293B] sm:text-4xl lg:text-[2.75rem]">
                S čím vieme pomôcť?
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                Zameriame sa na drobnú pomoc, ktorá sa dá zvládnuť bez odborných
                oprávnení a zásahov do elektrických či plynových rozvodov.
              </p>
            </div>

            <div
              className="mt-12 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-2 md:gap-10 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:shadow-none lg:gap-14"
              onMouseEnter={() => setIsStoryPaused(true)}
              onMouseLeave={() => setIsStoryPaused(false)}
              onFocusCapture={() => setIsStoryPaused(true)}
              onBlurCapture={() => setIsStoryPaused(false)}
            >
              <div className="group relative aspect-[4/5] overflow-hidden rounded-t-3xl bg-slate-100 md:aspect-[3/4] md:rounded-3xl md:shadow-sm">
                <img
                  src={activeStoryItem.image}
                  alt={activeStoryItem.imageAlt}
                  className="h-full w-full object-cover"
                />

                <div
                  className="absolute inset-x-3 top-3 z-30 flex gap-1.5 sm:inset-x-4 sm:top-4"
                  aria-label="Prehliadanie príbehov služieb"
                >
                  {stories.map((item, index) => {
                    const isActive = index === activeStory;
                    const isViewed = index < activeStory;

                    return (
                      <button
                        key={item.title}
                        type="button"
                        aria-label={`Prejsť na príbeh: ${item.title}`}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => goToStory(index)}
                        className="group/progress flex-1 rounded-full py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                      >
                        <span
                          className={`relative block h-1.5 w-full overflow-hidden rounded-full transition-colors duration-300 ${
                            isViewed
                              ? 'bg-white/85'
                              : isActive
                                ? 'bg-white/40'
                                : 'bg-white/30 group-hover/progress:bg-white/50'
                          }`}
                        >
                          {isActive ? (
                            <span
                              ref={progressFillRef}
                              aria-hidden="true"
                              className="block h-full w-full origin-left rounded-full bg-white"
                              style={{ transform: 'scaleX(0)' }}
                            />
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/45 to-transparent px-5 pb-5 pt-20 md:hidden">
                  <h3 className="text-2xl font-black tracking-[-0.02em] text-white">
                    {activeStoryItem.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={showPreviousStory}
                  aria-label="Predchádzajúci príbeh"
                  className="absolute inset-y-0 left-0 z-20 flex w-1/2 items-center justify-start px-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-[#1E293B]/35 opacity-70 backdrop-blur transition group-hover:opacity-100">
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={showNextStory}
                  aria-label="Nasledujúci príbeh"
                  className="absolute inset-y-0 right-0 z-20 flex w-1/2 items-center justify-end px-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-[#1E293B]/35 opacity-70 backdrop-blur transition group-hover:opacity-100">
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </button>
              </div>

              <div className="flex flex-col bg-white p-6 sm:p-8 md:h-full md:justify-end md:bg-transparent md:p-0">
                <h3 className="hidden text-2xl font-black tracking-[-0.02em] text-[#1E293B] md:block md:text-3xl lg:text-4xl">
                  {activeStoryItem.title}
                </h3>
                <p className="text-base leading-7 text-slate-600 md:mt-4 lg:text-lg lg:leading-8">
                  {activeStoryItem.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {activeStoryItem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#5EAAD3]/25 bg-[#F8FBFD] px-3 py-1.5 text-xs font-bold text-[#2D7FA8]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-6 md:mt-8">
                  <button
                    type="button"
                    onClick={scrollToInterestForm}
                    className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#5EAAD3] px-5 py-4 text-sm font-black text-white shadow-sm transition hover:bg-[#4F9CC5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#74BCE0]/40 md:max-w-xs"
                  >
                    Zadaj takúto úlohu
                    <ArrowRight
                      className="h-4 w-4 transition group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#EAF6FB] py-20 sm:py-24">
          <img
            src="/zilina.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-20 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#EAF6FB]/95 via-[#EAF6FB]/85 to-[#EAF6FB]/95"
          />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-black tracking-[-0.03em] text-[#1E293B] sm:text-4xl lg:text-[2.75rem]">
                Ako to bude fungovať?
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                Od zadaného problému k hotovej pomoci v troch jasných krokoch.
              </p>
            </div>

            <div className="relative mt-12">
              <div
                aria-hidden="true"
                className="absolute left-[16%] right-[16%] top-1/2 hidden border-t-2 border-dashed border-[#5EAAD3]/40 md:block"
              />
              <div className="relative grid gap-4 md:grid-cols-3 md:gap-10">
                {steps.map((step, index) => (
                  <div key={step.title} className="relative flex flex-col">
                    <article className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#5EAAD3] text-lg font-black text-white shadow-sm">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-5 text-lg font-black leading-6 tracking-[-0.01em] text-[#1E293B]">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        {step.description}
                      </p>
                    </article>

                    {index < steps.length - 1 && (
                      <>
                        <div className="absolute -right-7 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-dashed border-[#5EAAD3]/50 bg-white text-[#2D7FA8] md:flex">
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="flex justify-center py-1 md:hidden">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-[#5EAAD3]/50 bg-white text-[#2D7FA8]">
                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          ref={formSectionRef}
          id="interest-form"
          className="relative flex min-h-screen scroll-mt-28 flex-col justify-center bg-[#F7FBFD] py-20 sm:py-24"
          style={{ minHeight: 'var(--form-min-height, 100vh)' }}
        >
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
            <div className="rounded-3xl border-2 border-dashed border-[#5EAAD3]/50 bg-white p-2.5 shadow-sm sm:p-8 lg:p-12">
              <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
                <div className="flex flex-col justify-center">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-dashed border-[#5EAAD3]/35 bg-[#F7FBFD] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-[#2D7FA8]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    NePraca
                  </span>
                  <h2 className="mt-5 text-3xl font-black tracking-[-0.03em] text-[#1E293B] sm:text-4xl">
                    Chcete byť pri tom?
                  </h2>
                  <p className="mt-4 hidden text-base leading-7 text-slate-600 md:block">
                    Zanechajte kontakt a dajte nám vedieť, či hľadáte pomoc alebo
                    si chcete privyrobiť. Ozveme sa hneď pri spustení pilotu
                    v Žiline.
                  </p>

                  <ul className="mt-7 hidden space-y-3 md:block">
                    {[
                      'Nezáväzne a bez poplatkov',
                      'Ozveme sa až pri spustení pilotu',
                      'Pomôžete nastaviť férovú platformu',
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm font-medium text-slate-600"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EAF6FB] text-[#2D7FA8]">
                          <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-[#F8FBFD] p-2.5 sm:p-7">
                  {state.succeeded ? (
                    <div
                      role="status"
                      className="flex min-h-[440px] flex-col items-center justify-center text-center"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF6FB] text-[#2D7FA8]">
                        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                      </span>
                      <h3 className="mt-6 text-2xl font-black tracking-[-0.02em] text-[#1E293B]">
                        Ďakujeme! Váš záujem sme zaznamenali.
                      </h3>
                      <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
                        Ozveme sa vám, hneď ako pilot v Žiline spustíme. Ak chcete,
                        môžete poslať ďalšiu odpoveď.
                      </p>
                      <button
                        type="button"
                        onClick={handleAnotherResponse}
                        className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[#5EAAD3] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#4F9CC5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#74BCE0]/40"
                      >
                        Odoslať ďalšiu odpoveď
                        <ArrowRight
                          className="h-4 w-4 transition group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-5">
                      <div
                        role="group"
                        aria-label="Vyberte, ako sa chcete zapojiť"
                        className="grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200 bg-[#EAF6FB] p-1.5 sm:grid-cols-2"
                      >
                        <button
                          type="button"
                          onClick={() => setRole('customer')}
                          aria-pressed={role === 'customer'}
                          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-bold transition sm:text-sm ${
                            role === 'customer'
                              ? 'border border-[#5EAAD3]/50 bg-white text-[#1E293B] shadow-sm'
                              : 'border border-slate-300 bg-transparent text-slate-700 hover:border-[#5EAAD3]/60 hover:bg-white/70 hover:text-[#1E293B]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                              role === 'customer'
                                ? 'border-[#5EAAD3] bg-[#5EAAD3] text-white'
                                : 'border-slate-300 bg-transparent text-transparent'
                            }`}
                          >
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                          Chcem objednať pomoc
                        </button>
                        <button
                          type="button"
                          onClick={() => setRole('student')}
                          aria-pressed={role === 'student'}
                          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-bold transition sm:text-sm ${
                            role === 'student'
                              ? 'border border-[#5EAAD3]/50 bg-white text-[#1E293B] shadow-sm'
                              : 'border border-slate-300 bg-transparent text-slate-700 hover:border-[#5EAAD3]/60 hover:bg-white/70 hover:text-[#1E293B]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                              role === 'student'
                                ? 'border-[#5EAAD3] bg-[#5EAAD3] text-white'
                                : 'border-slate-300 bg-transparent text-transparent'
                            }`}
                          >
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                          Som študent a chcem brigádovať
                        </button>
                      </div>

                      <input type="hidden" name="role" value={role} />
                      {contactEmail && (
                        <input type="hidden" name="email" value={contactEmail} />
                      )}
                      <input
                        type="hidden"
                        name="_subject"
                        value={
                          role === 'customer'
                            ? 'NePraca: nový záujemca o pomoc'
                            : 'NePraca: nový študent – brigáda'
                        }
                      />

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="name"
                            className="mb-2 block text-sm font-bold text-[#1E293B]"
                          >
                            Meno alebo prezývka
                          </label>
                          <input
                            id="name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Napríklad Matej"
                            className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-sm text-[#1E293B] outline-none transition placeholder:text-slate-400 focus:border-[#5EAAD3] focus:ring-2 focus:ring-[#74BCE0]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact"
                            className="mb-2 flex items-center gap-1 text-sm font-bold text-[#1E293B]"
                          >
                            E-mail alebo Telegram / telefón
                            <span className="text-[#5EAAD3]" aria-hidden="true">
                              *
                            </span>
                          </label>
                          <input
                            ref={contactRef}
                            id="contact"
                            name="contact"
                            type="text"
                            autoComplete="on"
                            required
                            aria-required="true"
                            value={contact}
                            onChange={(event) => {
                              setContact(event.target.value);
                              if (error) {
                                setError('');
                              }
                            }}
                            placeholder="matej@email.sk alebo +421 ..."
                            aria-invalid={hasContactError}
                            aria-describedby={
                              error
                                ? 'contact-error'
                                : state.errors?.getFieldErrors('contact').length
                                  ? 'contact-server-error'
                                  : undefined
                            }
                            className={`w-full rounded-2xl border bg-white px-4 py-3.5 text-sm text-[#1E293B] outline-none transition placeholder:text-slate-400 focus:ring-2 ${
                              hasContactError
                                ? 'border-red-400 focus:border-red-400 focus:ring-red-100'
                                : 'border-slate-300 focus:border-[#5EAAD3] focus:ring-[#74BCE0]/20'
                            }`}
                          />
                          {error && (
                            <p
                              id="contact-error"
                              role="alert"
                              className="mt-2 text-xs font-semibold text-red-600"
                            >
                              {error}
                            </p>
                          )}
                          <ValidationError
                            field="contact"
                            errors={state.errors}
                            id="contact-server-error"
                            role="alert"
                            className="mt-2 text-xs font-semibold text-red-600"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="message"
                          className="mb-2 block text-sm font-bold text-[#1E293B]"
                        >
                          Akú úlohu by ste riešili alebo v čom viete pomôcť?
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          rows={4}
                          value={message}
                          onChange={(event) => setMessage(event.target.value)}
                          placeholder={
                            role === 'customer'
                              ? 'Napíšte, s čím potrebujete pomôcť a kedy by sa to hodilo...'
                              : 'Napíšte, v čom viete pomôcť a koľko času máte...'
                          }
                          className="w-full resize-none rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-sm text-[#1E293B] outline-none transition placeholder:text-slate-400 focus:border-[#5EAAD3] focus:ring-2 focus:ring-[#74BCE0]/20"
                        />
                      </div>

                      <ValidationError
                        errors={state.errors}
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 empty:hidden"
                      />

                      <button
                        type="submit"
                        disabled={state.submitting}
                        aria-busy={state.submitting}
                        className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#5EAAD3] px-5 py-4 text-sm font-black text-white shadow-sm transition hover:bg-[#4F9CC5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#74BCE0]/40 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {state.submitting ? 'Odosielam…' : 'Odoslať'}
                        <Send
                          className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </button>

                      <p className="hidden text-center text-xs leading-5 text-slate-500 md:block">
                        Odoslaním súhlasíte, že vás budeme kontaktovať v súvislosti
                        s pilotným projektom. Bez reklám.
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
