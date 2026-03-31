import { useEffect, useMemo, useRef, useState } from "react";

const DESKTOP_TOTAL_FRAMES = 278;
const MOBILE_TOTAL_FRAMES = 120;
const FRAME_PATH = "/frames/frame_";
const SCROLL_STEP_COOLDOWN_MS = 420;
const TRANSITION_DURATION_MS = 650;
const WHEEL_DELTA_THRESHOLD = 65;
const WHEEL_GESTURE_LOCK_MS = 950;
const TOUCH_SWIPE_THRESHOLD = 44;
const FINAL_VIEW_IMAGE = "/projects/project-1.svg";

const DESKTOP_SCENES = [
  {
    frame: 1,
    title: "Wejście do strefy dziennej",
    body: "Pierwszy widok otwiera przestrzeń i prowadzi do głównej osi wnętrza.",
    position: "left-6 top-20 sm:left-10 sm:top-24"
  },
  {
    frame: 72,
    title: "Salon - centrum codziennego życia",
    body: "Tu budujemy komfort: miękkie światło, proporcje i materiały premium.",
    position: "right-6 top-1/2 -translate-y-1/2 sm:right-10"
  },
  {
    frame: 138,
    title: "Przejście do kuchni",
    body: "Kolejny scroll prowadzi płynnie do nowego pomieszczenia i nowego kadru.",
    position: "left-6 bottom-28 sm:left-10 sm:bottom-24"
  },
  {
    frame: 198,
    title: "Strefa kuchenna i detal",
    body: "Widok skupia się na funkcji i rytmie zabudowy.",
    position: "right-6 bottom-28 sm:right-10 sm:bottom-24"
  },
  {
    frame: 244,
    title: "Przestrzeń wspólna",
    body: "Kadr ponownie rozszerza perspektywę i spina całe wnętrze w jedną opowieść.",
    position: "left-6 top-20 sm:left-10 sm:top-24"
  },
  {
    frame: 278,
    title: "Finalny widok",
    body: "Kończymy sekwencję pełnym ujęciem, po czym możesz przejść dalej na stronie.",
    position: "right-6 top-1/2 -translate-y-1/2 sm:right-10"
  }
];

const MOBILE_SCENES = [
  { ...DESKTOP_SCENES[0], frame: 1 },
  { ...DESKTOP_SCENES[1], frame: 55 },
  { ...DESKTOP_SCENES[2], frame: 95 },
  { ...DESKTOP_SCENES[5], frame: 120 }
];

const padFrame = (value) => String(value).padStart(4, "0");

const buildFramePath = (index) => `${FRAME_PATH}${padFrame(index)}.jpg`;

const getFrameList = (isMobile) => {
  const total = isMobile ? MOBILE_TOTAL_FRAMES : DESKTOP_TOTAL_FRAMES;
  return Array.from({ length: total }, (_, idx) => buildFramePath(idx + 1));
};

const drawFrameCover = (ctx, image, canvas) => {
  const canvasRatio = canvas.width / canvas.height;
  const imageRatio = image.width / image.height;
  let drawWidth = canvas.width;
  let drawHeight = canvas.height;
  let offsetX = 0;
  let offsetY = 0;

  if (imageRatio > canvasRatio) {
    drawWidth = canvas.height * imageRatio;
    offsetX = (canvas.width - drawWidth) / 2;
  } else {
    drawHeight = canvas.width / imageRatio;
    offsetY = (canvas.height - drawHeight) / 2;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
};

export default function ScrollHero() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const imageCacheRef = useRef([]);
  const rafRef = useRef(null);
  const lastWheelAtRef = useRef(0);
  const wheelDeltaBufferRef = useRef(0);
  const currentStepRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const isWheelLockedRef = useRef(false);
  const wheelUnlockTimerRef = useRef(null);
  const touchStartYRef = useRef(null);
  const [loadedCount, setLoadedCount] = useState(0);
  const [failed, setFailed] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [displayFrame, setDisplayFrame] = useState(1);

  const frameList = useMemo(() => getFrameList(isMobile), [isMobile]);
  const scenes = isMobile ? MOBILE_SCENES : DESKTOP_SCENES;
  const maxStep = scenes.length - 1;
  const currentScene = scenes[currentStep] || scenes[0];
  const messagePositionClass = currentScene.position;
  const isFinalStep = currentStep === maxStep;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMobile = () => setIsMobile(mediaQuery.matches);
    const updateReduceMotion = () => setIsReducedMotion(reduceMotionQuery.matches);

    updateMobile();
    updateReduceMotion();

    mediaQuery.addEventListener("change", updateMobile);
    reduceMotionQuery.addEventListener("change", updateReduceMotion);

    return () => {
      mediaQuery.removeEventListener("change", updateMobile);
      reduceMotionQuery.removeEventListener("change", updateReduceMotion);
    };
  }, []);

  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  useEffect(() => {
    setCurrentStep(0);
    setDisplayFrame(scenes[0].frame);
    currentStepRef.current = 0;
  }, [isMobile, scenes]);

  useEffect(() => {
    if (isReducedMotion) {
      setLoadedCount(0);
      setFailed(false);
      return;
    }

    let cancelled = false;
    imageCacheRef.current = new Array(frameList.length);
    setLoadedCount(0);
    setFailed(false);

    // Preload klatek; minimum 1 klatka jest wymagane, aby uruchomić canvas.
    frameList.forEach((src, index) => {
      const image = new Image();
      image.decoding = "async";
      image.src = src;

      image.onload = () => {
        if (cancelled) return;
        imageCacheRef.current[index] = image;
        setLoadedCount((prev) => prev + 1);
      };

      image.onerror = () => {
        if (!cancelled && index === 0) {
          setFailed(true);
        }
      };
    });

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [frameList, isReducedMotion]);

  useEffect(() => {
    const onResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(canvas.clientWidth * ratio);
      canvas.height = Math.floor(canvas.clientHeight * ratio);
      const frameIndex = Math.max(0, Math.min(frameList.length - 1, Math.round(displayFrame) - 1));
      const frame = imageCacheRef.current[frameIndex] || imageCacheRef.current[0];
      if (frame) {
        const ctx = canvas.getContext("2d");
        drawFrameCover(ctx, frame, canvas);
      }
    };

    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [displayFrame, frameList.length]);

  useEffect(() => {
    if (isReducedMotion || failed) return undefined;

    const animateToStep = (nextStep) => {
      const fromFrame = scenes[currentStepRef.current]?.frame || 1;
      const toFrame = scenes[nextStep]?.frame || fromFrame;
      const startedAt = performance.now();
      isTransitioningRef.current = true;
      setCurrentStep(nextStep);

      const tick = (now) => {
        const elapsed = now - startedAt;
        const t = Math.min(elapsed / TRANSITION_DURATION_MS, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplayFrame(fromFrame + (toFrame - fromFrame) * eased);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setDisplayFrame(toFrame);
          isTransitioningRef.current = false;
        }
      };

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    const navigateStep = (direction, timestamp, event) => {
      const stepNow = currentStepRef.current;
      if (direction > 0 && stepNow < maxStep) {
        if (event) event.preventDefault();
        isWheelLockedRef.current = true;
        animateToStep(stepNow + 1);
        lastWheelAtRef.current = timestamp;
        if (wheelUnlockTimerRef.current) clearTimeout(wheelUnlockTimerRef.current);
        wheelUnlockTimerRef.current = setTimeout(() => {
          isWheelLockedRef.current = false;
          wheelDeltaBufferRef.current = 0;
        }, WHEEL_GESTURE_LOCK_MS);
      } else if (direction < 0 && stepNow > 0) {
        if (event) event.preventDefault();
        isWheelLockedRef.current = true;
        animateToStep(stepNow - 1);
        lastWheelAtRef.current = timestamp;
        if (wheelUnlockTimerRef.current) clearTimeout(wheelUnlockTimerRef.current);
        wheelUnlockTimerRef.current = setTimeout(() => {
          isWheelLockedRef.current = false;
          wheelDeltaBufferRef.current = 0;
        }, WHEEL_GESTURE_LOCK_MS);
      }
    };

    const onWheel = (event) => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const isHeroActive = rect.top <= 0 && rect.bottom >= window.innerHeight;
      if (!isHeroActive) return;

      if (isWheelLockedRef.current) {
        event.preventDefault();
        return;
      }

      if (isTransitioningRef.current) {
        wheelDeltaBufferRef.current = 0;
        event.preventDefault();
        return;
      }

      const now = performance.now();
      if (now - lastWheelAtRef.current < SCROLL_STEP_COOLDOWN_MS) {
        event.preventDefault();
        return;
      }

      wheelDeltaBufferRef.current += event.deltaY;
      if (Math.abs(wheelDeltaBufferRef.current) < WHEEL_DELTA_THRESHOLD) {
        event.preventDefault();
        return;
      }

      const direction = wheelDeltaBufferRef.current > 0 ? 1 : -1;
      wheelDeltaBufferRef.current = 0;

      navigateStep(direction, now, event);
    };

    const onTouchStart = (event) => {
      if (!isMobile) return;
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (event) => {
      if (!isMobile) return;
      const section = sectionRef.current;
      if (!section || touchStartYRef.current === null) return;

      const rect = section.getBoundingClientRect();
      const isHeroActive = rect.top <= 0 && rect.bottom >= window.innerHeight;
      if (!isHeroActive) return;

      if (isWheelLockedRef.current || isTransitioningRef.current) {
        event.preventDefault();
        return;
      }

      const currentY = event.touches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - currentY;
      if (Math.abs(deltaY) < TOUCH_SWIPE_THRESHOLD) return;

      const now = performance.now();
      if (now - lastWheelAtRef.current < SCROLL_STEP_COOLDOWN_MS) {
        event.preventDefault();
        return;
      }

      const direction = deltaY > 0 ? 1 : -1;
      touchStartYRef.current = currentY;
      navigateStep(direction, now, event);
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (wheelUnlockTimerRef.current) clearTimeout(wheelUnlockTimerRef.current);
    };
  }, [failed, isReducedMotion, isMobile, maxStep, scenes]);

  useEffect(() => {
    if (isReducedMotion || failed || loadedCount < 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const frameIndex = Math.max(0, Math.min(frameList.length - 1, Math.round(displayFrame) - 1));
    const frame = imageCacheRef.current[frameIndex] || imageCacheRef.current[0];
    if (!frame) return;

    rafRef.current = requestAnimationFrame(() => {
      const ctx = canvas.getContext("2d");
      drawFrameCover(ctx, frame, canvas);
    });
  }, [displayFrame, failed, frameList.length, isReducedMotion, loadedCount]);

  const isReady = loadedCount > Math.min(10, frameList.length - 1);
  const parallaxStyle = { transform: `translateY(${currentStep * -6}px)` };

  return (
    <section
      ref={sectionRef}
      aria-label="Animowane intro studia architektury wnętrz"
      className="relative h-[200vh] bg-graphite sm:h-[220vh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {!isReducedMotion && !failed ? (
          <>
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
                isFinalStep ? "opacity-0" : "opacity-100"
              }`}
            />
            <div
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ${
                isFinalStep ? "opacity-100" : "opacity-0"
              }`}
              style={{ backgroundImage: `url('${FINAL_VIEW_IMAGE}')` }}
              aria-hidden
            >
              <div className="absolute inset-0 bg-black/35" />
            </div>
            {!isReady && (
              <div className="absolute inset-0 grid place-items-center bg-graphite/90 text-warm">
                <p className="text-sm tracking-[0.2em] uppercase">
                  Wczytywanie animacji {Math.round((loadedCount / frameList.length) * 100)}%
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 bg-[url('/fallback-hero.svg')] bg-cover bg-center">
            <div className="absolute inset-0 bg-black/40" />
          </div>
        )}

        <div
          className={`absolute z-10 w-[calc(100%-2rem)] max-w-2xl text-warm transition-all duration-700 sm:w-auto ${messagePositionClass}`}
        >
          <div style={parallaxStyle}>
            <p className="mb-3 text-xs uppercase tracking-[0.24em] text-sand sm:text-sm">
              Studio Architektury Wnętrz
            </p>
            <h1 className="font-serif text-3xl leading-tight sm:text-5xl md:text-6xl">{currentScene.title}</h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-200 sm:mt-5 sm:text-base">
              {currentScene.body}
            </p>
            <a
              href="#kontakt"
              className="mt-6 inline-flex w-full justify-center rounded-full border border-sand px-6 py-3 text-xs uppercase tracking-[0.18em] transition hover:bg-sand hover:text-graphite sm:mt-7 sm:w-auto sm:px-7 sm:text-sm"
            >
              Umów konsultację
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
