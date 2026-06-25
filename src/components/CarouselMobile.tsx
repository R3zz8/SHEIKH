'use client';

import React, { useCallback, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

type CarouselImage = { 
  id?: string | number; 
  url: string; 
  alt: string; 
  title: string; 
  ctaText?: string;
  ctaLink?: string;
};

const FALLBACK_IMAGE = '/noImage.jpg';

const fetchCarouselData = async (): Promise<CarouselImage[]> => {
  const res = await fetch('/api/mobile-carousel');
  if (!res.ok) throw new Error('Failed to fetch carousel data');
  const data = await res.json();
  return data.map((slide: any) => ({
    id: slide.id,
    url: slide.image,
    alt: slide.title,
    title: slide.title,
    ctaText: 'Explore Now',
    ctaLink: slide.link
  }));
};

export default function MobileCarousel({ autoPlayInterval = 5000 }) {
  const { data: images = [], isLoading, isError } = useQuery({
    queryKey: ['mobileCarousel'],
    queryFn: fetchCarouselData
  });

  const [activeIndex, setActiveIndex] = useState(0);

  if (isLoading || isError || images.length === 0) {
    return (
      <div className="w-full block md:hidden py-8">
        <div className="relative overflow-hidden rounded-lg shadow-lg bg-card border border-border mx-auto max-w-sm h-64 flex items-center justify-center">
          <p className="text-muted-foreground">{isLoading ? 'Loading...' : 'No slides available.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full block md:hidden pt-0 pb-0">
      <div className="relative overflow-hidden rounded-lg shadow-lg bg-card border border-border mx-auto max-w-sm">
        <Swiper
          modules={[Navigation, Pagination, Autoplay, EffectFade]}
          loop={true}
          effect="fade"
          autoplay={{ delay: autoPlayInterval, disableOnInteraction: false }}
          pagination={{ clickable: true, el: '.swiper-pagination-custom' }}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          className="h-64"
        >
          {images.map((img, index) => (
            <SwiperSlide key={img.id || index}>
              <div className="relative h-full w-full">
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  className="object-cover"
                  priority={index === 0}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-6 text-left">
                  <motion.h2
                    key={activeIndex}
                    className="text-3xl font-bold text-foreground leading-tight mb-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    {img.title}
                  </motion.h2>
                  {img.ctaText && (
                    <motion.div
                      key={`btn-${activeIndex}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                    >
                      <Button asChild size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <a href={img.ctaLink}>
                          {img.ctaText} <Zap size={16} className="ml-2" />
                        </a>
                      </Button>
                    </motion.div>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="swiper-pagination-custom absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2" />
      </div>
      <style jsx global>{`
        .swiper-pagination-custom .swiper-pagination-bullet {
          width: 8px; height: 8px; background-color: rgba(255, 255, 255, 0.5);
          opacity: 1; transition: all 0.3s;
        }
        .swiper-pagination-custom .swiper-pagination-bullet-active {
          width: 24px; border-radius: 4px; background-color: #D4AF37;
        }
      `}</style>
    </div>
  );
}
