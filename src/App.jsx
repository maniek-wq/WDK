import { lazy, Suspense } from "react";
import ScrollHero from "./components/ScrollHero";

const projects = [
  { title: "Apartament Powiśle", style: "Nowoczesna elegancja", image: "/projects/project-1.svg" },
  { title: "Dom pod Warszawą", style: "Naturalny minimalizm", image: "/projects/project-2.svg" },
  { title: "Butik premium", style: "Soft loft", image: "/projects/project-3.svg" }
];

const services = [
  "Projekt kompleksowy",
  "Konsultacje wnętrzarskie",
  "Nadzór autorski",
  "Home staging"
];

const processSteps = [
  "Poznanie potrzeb i brief",
  "Koncepcja i układ funkcjonalny",
  "Projekt wykonawczy i kosztorys",
  "Nadzór nad realizacją"
];

const testimonials = [
  "Pełen profesjonalizm i świetne wyczucie stylu. Mieszkanie jest dokładnie takie, jak marzyliśmy.",
  "Świetna komunikacja i transparentny proces. Efekt końcowy zrobił ogromne wrażenie.",
  "Najlepsza decyzja przy remoncie domu. Każdy detal ma sens i tworzy spójną całość."
];

const LazyFooter = lazy(() => import("./components/SiteFooter"));

function SectionTitle({ overline, title, text }) {
  return (
    <header className="max-w-2xl">
      <p className="text-xs uppercase tracking-[0.22em] text-accent">{overline}</p>
      <h2 className="mt-3 font-serif text-3xl text-graphite sm:text-4xl">{title}</h2>
      <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base">{text}</p>
    </header>
  );
}

export default function App() {
  return (
    <div className="bg-warm text-zinc-800">
      <ScrollHero />

      <main>
        <section id="o-nas" className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
          <SectionTitle
            overline="O nas"
            title="Projektujemy wnętrza z charakterem i spokojem"
            text="Łączymy estetykę premium z funkcjonalnością. Każdy projekt opieramy na dialogu z klientem, świadomym doborze materiałów i konsekwencji kompozycyjnej."
          />
        </section>

        <section id="oferta" className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
          <SectionTitle
            overline="Oferta"
            title="Kompleksowe wsparcie na każdym etapie"
            text="Współpracujemy elastycznie - od pojedynczej konsultacji po pełne prowadzenie inwestycji."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {services.map((service) => (
              <article key={service} className="rounded-2xl border border-stone-200 bg-white p-8 shadow-soft">
                <h3 className="font-serif text-2xl text-graphite">{service}</h3>
                <p className="mt-3 text-sm text-zinc-600">
                  Dopasowany zakres współpracy, czytelny harmonogram i pełna kontrola nad efektem.
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="realizacje" className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
          <SectionTitle
            overline="Realizacje"
            title="Wybrane projekty"
            text="Galeria prezentuje różne podejścia stylistyczne, zawsze z naciskiem na jakość i światło."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {projects.map((project) => (
              <article key={project.title} className="group overflow-hidden rounded-2xl bg-white shadow-soft">
                <div
                  className="h-64 bg-cover bg-center transition duration-500 group-hover:scale-105"
                  style={{ backgroundImage: `url('${project.image}')` }}
                />
                <div className="p-6">
                  <h3 className="font-serif text-2xl text-graphite">{project.title}</h3>
                  <p className="mt-1 text-sm text-zinc-500">{project.style}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="proces" className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
          <SectionTitle
            overline="Proces współpracy"
            title="Cztery kroki do gotowego wnętrza"
            text="Pracujemy metodycznie, aby każdy etap był przewidywalny i komfortowy dla inwestora."
          />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {processSteps.map((step, index) => (
              <li key={step} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-soft">
                <p className="text-xs uppercase tracking-[0.2em] text-accent">Krok {index + 1}</p>
                <h3 className="mt-2 font-serif text-2xl text-graphite">{step}</h3>
              </li>
            ))}
          </ol>
        </section>

        <section id="opinie" className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
          <SectionTitle
            overline="Opinie klientów"
            title="Zaufanie budujemy jakością współpracy"
            text="Największą wartością są dla nas relacje i rekomendacje po zakończonych realizacjach."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {testimonials.map((quote) => (
              <blockquote key={quote} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-soft">
                <p className="text-sm leading-relaxed text-zinc-600">"{quote}"</p>
              </blockquote>
            ))}
          </div>
        </section>

        <section id="kontakt" className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
          <SectionTitle
            overline="Kontakt"
            title="Porozmawiajmy o Twojej przestrzeni"
            text="Opisz krótko inwestycję i oczekiwania. Odezwiemy się z propozycją dalszych kroków."
          />
          <form className="mt-10 grid gap-4 rounded-2xl border border-stone-200 bg-white p-8 shadow-soft">
            <label className="text-sm text-zinc-600">
              Imię i nazwisko
              <input className="mt-2 w-full rounded-xl border border-stone-300 p-3" type="text" required />
            </label>
            <label className="text-sm text-zinc-600">
              E-mail
              <input className="mt-2 w-full rounded-xl border border-stone-300 p-3" type="email" required />
            </label>
            <label className="text-sm text-zinc-600">
              Wiadomość
              <textarea
                className="mt-2 min-h-36 w-full rounded-xl border border-stone-300 p-3"
                required
              />
            </label>
            <button
              type="submit"
              className="mt-2 w-fit rounded-full bg-graphite px-7 py-3 text-sm uppercase tracking-[0.18em] text-warm transition hover:bg-black"
            >
              Wyślij zapytanie
            </button>
          </form>
        </section>
      </main>

      <Suspense fallback={<div className="h-20 bg-graphite" aria-hidden />}>
        <LazyFooter />
      </Suspense>
    </div>
  );
}
