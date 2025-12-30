'use client';

import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, EffectCoverflow, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';

interface Slide {
  id: number;
  title: string;
  image: string;
}

const images = [
  '/assets/carousel/carousel1.jpg',
  '/assets/carousel/carousel2.jpg',
  '/assets/carousel/carousel3.jpg',
  '/assets/carousel/carousel4.jpg',
  '/assets/carousel/carousel5.jpg',
];

const slides: Slide[] = images.map((image, index) => ({
  id: index + 1,
  title: `Asset Class ${String.fromCharCode(65 + index)}`,
  image,
}));

export default function BMWCarousel() {
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  if (!isDesktop) {
    return null;
  }

  return (
    <div className="hidden lg:flex min-h-screen items-center justify-center p-4 bg-background">
      <div className="w-full max-w-7xl">
        <Swiper
          effect="coverflow"
          grabCursor={true}
          centeredSlides={true}
          slidesPerView={2.5}
          speed={800}
          loop={true}
          modules={[EffectCoverflow, Pagination, Autoplay]}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ el: '.custom-pagination', clickable: true }}
          coverflowEffect={{
            rotate: 0,
            stretch: 80,
            depth: 200,
            modifier: 1,
            slideShadows: false,
          }}
          className="pb-16"
        >
          {slides.map((slide) => (
            <SwiperSlide key={slide.id}>
              {({ isActive }) => (
                <div
                  className="relative h-[500px] rounded-lg overflow-hidden bg-cover bg-center transition-all duration-500"
                  style={{ backgroundImage: `url('${slide.image}')` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                  <div
                    className={`absolute bottom-0 left-0 right-0 text-center p-8 transition-opacity duration-500 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <h2 className="text-foreground text-2xl font-semibold uppercase tracking-wider mb-4">
                      {slide.title}
                    </h2>
                    <a
                      href="#"
                      className="inline-block px-8 py-3 bg-primary text-primary-foreground font-medium text-sm uppercase rounded-md hover:bg-primary/90 transition-colors"
                    >
                      Explore
                    </a>
                  </div>
                </div>
              )}
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="custom-pagination flex justify-center gap-2 mt-4"></div>
      </div>
      <style jsx global>{`
        .custom-pagination .swiper-pagination-bullet {
          width: 10px; height: 10px; background-color: #2A2A2A; opacity: 1;
        }
        .custom-pagination .swiper-pagination-bullet-active {
          background-color: #D4AF37;
        }
      `}</style>
    </div>
  );
}
