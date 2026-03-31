# WDK - Landing Page (React + Tailwind)

Nowoczesna strona wizytowka studia architektury wnetrz z animowanym hero typu scroll-driven video (canvas + image sequence).

## Uruchomienie lokalnie

```bash
npm install
npm run dev
```

Build produkcyjny:

```bash
npm run build
npm run preview
```

## Struktura projektu

```text
public/
  fallback-hero.svg
  frames/                 # tu wrzucasz klatki animacji
  source/
    interior-walkthrough.mp4
  projects/
    project-1.svg
    project-2.svg
    project-3.svg
src/
  components/
    ScrollHero.jsx        # preload + scroll mapping + rendering canvas
    SiteFooter.jsx
  App.jsx
  index.css
  main.jsx
```

## Jak dodac wlasne klatki animacji

1. Umiesc pliki w `public/frames/`.
2. Nazewnictwo:
   - `frame_0001.jpg` (w repo sa gotowe klatki wyciete z przykładowego filmu)
   - `frame_0002.jpg`
   - ...
   - `frame_0278.jpg` (desktop)
3. Dla mobile domyslnie uzywanych jest 120 klatek (patrz `MOBILE_TOTAL_FRAMES` w `src/components/ScrollHero.jsx`).
4. Jezeli pierwsza klatka nie zaladuje sie poprawnie, automatycznie zadziala fallback (`fallback-hero.svg`).

## Ustawienia i personalizacja

- Zmien liczbe klatek: `DESKTOP_TOTAL_FRAMES` oraz `MOBILE_TOTAL_FRAMES` w `ScrollHero.jsx`.
- Zmien format plikow (np. webp): funkcja `buildFramePath`.
- Zmien kolorystyke i fonty: `tailwind.config.js`.
- Tresci sekcji: `src/App.jsx`.

## Checklista optymalizacji przed publikacja

- Skonwertuj klatki do `webp` lub `avif` (jakosc ~70-80).
- Upewnij sie, ze rozdzielczosc klatek jest adekwatna (np. 1920px szerokosci dla desktop, mniejsza dla mobile).
- Sprawdz FPS i zuzycie CPU na slabszym laptopie.
- Przetestuj `prefers-reduced-motion`.
- Ustaw realne URL-e social media i dane kontaktowe.
- Dodaj analityke i favicon.

## Zrodlo przykladowego wideo

- Pexels (free to use): [Video 5926472](https://www.pexels.com/video/5926472/)
- Uzyty plik MP4: `https://videos.pexels.com/video-files/5926472/5926472-uhd_2560_1440_24fps.mp4`