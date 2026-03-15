"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

type Review = {
  name: string;
  date: string;
  rating: number;
  text: string;
};

const reviews: Review[] = [
  {
    name: "Sophie M.",
    date: "Février 2025",
    rating: 5,
    text: "Équipe très professionnelle et à l'écoute. Toutes mes questions ont reçu une réponse claire. La prise en charge a été rapide et le médecin partenaire excellent. Je recommande vivement.",
  },
  {
    name: "Karim B.",
    date: "Janvier 2025",
    rating: 5,
    text: "Service impeccable du début à la fin. L'accompagnement proposé par Centres Abraham est vraiment rassurant. On se sent entre de bonnes mains tout au long du parcours.",
  },
  {
    name: "Nadia L.",
    date: "Décembre 2024",
    rating: 5,
    text: "Très satisfaite de la prise en charge. L'équipe a été disponible pour répondre à toutes nos interrogations. La mise en relation avec le médecin s'est faite très rapidement.",
  },
  {
    name: "Youssef A.",
    date: "Novembre 2024",
    rating: 5,
    text: "Centres Abraham m'a guidé efficacement dans toutes les démarches. Sérieux, confidentiels et réactifs. Le médecin partenaire était très compétent. Merci pour ce service de qualité.",
  },
  {
    name: "Amina R.",
    date: "Octobre 2024",
    rating: 5,
    text: "Excellente expérience. L'accompagnement est humain et professionnel. On sent que l'équipe maîtrise parfaitement son domaine. Je n'hésiterai pas à recommander à mon entourage.",
  },
  {
    name: "Thomas D.",
    date: "Septembre 2024",
    rating: 4,
    text: "Très bon service d'orientation. L'équipe est disponible et répond rapidement. Le processus est bien expliqué à chaque étape. Une vraie valeur ajoutée pour se sentir accompagné.",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex justify-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-5 w-5 ${
            i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"
          }`}
        />
      ))}
    </div>
  );
}

export default function GoogleReviews() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const review = reviews[currentIndex];

  const goTo = (dir: 1 | -1) => {
    setDirection(dir);
    setCurrentIndex((prev) => (prev + dir + reviews.length) % reviews.length);
  };

  const handleDotClick = (index: number) => {
    if (index === currentIndex) return;
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number }; velocity: { x: number } }
  ) => {
    const offsetX = info.offset.x;
    const velocityX = info.velocity.x;

    const swipeThreshold = 50;
    const velocityThreshold = 500;

    if (offsetX < -swipeThreshold || velocityX < -velocityThreshold) {
      goTo(1);
    } else if (offsetX > swipeThreshold || velocityX > velocityThreshold) {
      goTo(-1);
    }
  };

  return (
    <section className="bg-gray-50/50 py-20">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-light text-gray-900 md:text-4xl">
            Ce que disent nos patients
          </h2>

          <div className="mx-auto mb-4 h-1 w-16 rounded-full bg-brand" />

          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="h-4 w-4 fill-yellow-400 text-yellow-400"
                />
              ))}
            </div>
            <span>4,9 / 5 — basé sur nos avis patients</span>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          <button
            type="button"
            onClick={() => goTo(-1)}
            aria-label="Avis précédent"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm transition-colors hover:border-brand hover:text-brand md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex-1 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentIndex}
                custom={direction}
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -direction * 60 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.9}
                onDragEnd={handleDragEnd}
                className="touch-pan-y rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm"
              >
                <StarRating rating={review.rating} />

                <p className="mt-6 mb-8 text-base leading-relaxed text-gray-600">
                  “{review.text}”
                </p>

                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10">
                    <span className="font-semibold text-brand">
                      {review.name[0]}
                    </span>
                  </div>

                  <p className="font-medium text-gray-900">{review.name}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => goTo(1)}
            aria-label="Avis suivant"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm transition-colors hover:border-brand hover:text-brand md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex justify-center gap-2">
          {reviews.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleDotClick(index)}
              aria-label={`Aller à l'avis ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? "w-6 bg-brand" : "w-2 bg-gray-300"
              }`}
            />
          ))}
        </div>

        <p className="mt-4 text-center text-xs text-gray-400 md:hidden">
          Faites glisser avec le doigt pour voir les autres avis
        </p>
      </div>
    </section>
  );
}