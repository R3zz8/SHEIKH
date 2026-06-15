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
    <div className="hidden lg:flex py-24 items-center justify-center p-4 bg-[#050505]">
      <div className="w-full max-w-7xl">
        <div className="max-w-4xl mx-auto text-center mb-20 relative z-10">
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-6 uppercase">
            Strategic <span className="text-[#ff060a]">Assets</span>
          </h2>
          <p className="text-gray-400 text-lg md:text-xl font-medium">
            Curated high-performance portfolios within the TRON ecosystem.
          </p>
        </div>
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
                  className="relative h-[500px] rounded-2xl overflow-hidden bg-cover bg-center transition-all duration-500 border border-white/5"
                  style={{ backgroundImage: `url('${slide.image}')` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <div
                    className={`absolute bottom-0 left-0 right-0 text-center p-8 transition-all duration-500 ${
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                    }`}
                  >
                    <h2 className="text-white text-3xl font-black uppercase tracking-tighter mb-6">
                      {slide.title}
                    </h2>
                    <a
                      href="/investments"
                      className="inline-block px-10 py-4 bg-[#ff060a] text-white font-bold text-xs uppercase rounded-sm hover:bg-[#ff4500] transition-all shadow-[0_0_20px_rgba(255,6,10,0.4)]"
                    >
                      Analyze Asset
                    </a>
                  </div>
                </div>
              )}
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="custom-pagination flex justify-center gap-3 mt-4"></div>
      </div>
      <style jsx global>{`
        .custom-pagination .swiper-pagination-bullet {
          width: 8px; height: 8px; background-color: #2A2A2A; opacity: 1; border-radius: 2px; transition: all 0.3s;
        }
        .custom-pagination .swiper-pagination-bullet-active {
          background-color: #ff060a; width: 24px; box-shadow: 0 0 10px #ff060a;
        }
      `}</style>
    </div>
  );
}
