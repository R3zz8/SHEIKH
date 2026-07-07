'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Star, Zap, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatPrice } from '@/lib/currency';
import { useAmazingDeals } from '@/hooks/useAmazingDeals';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, Keyboard } from 'swiper/modules';
import { Button } from '@/components/ui';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';

interface Product {
  id: string;
  slug: string;
  name: string;
  basePrice: number;
  images: { id: string; image: string }[];
  baseUnit: { id: string; name: string; symbol: string };
  units: { id: string; name: string; price: number; stock: number; isActive: boolean }[];
  discounts: { id: string; value: number; discountType: string; endDate: string }[];
  isAmazing: boolean;
}

export default function AmazingDeals() {
  const [isClient, setIsClient] = useState(false);
  const { products, loading, error } = useAmazingDeals();
  const CURRENCY = 'EUR';

  useEffect(() => {
    setIsClient(true);
  }, []);

  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isClient || loading) {
    return (
      <section className="container mx-auto px-4 py-8 md:py-16">
        <div className="animate-pulse">
          <div className="h-8 bg-secondary rounded w-64 mx-auto mb-4"></div>
          <div className="h-4 bg-secondary rounded w-96 mx-auto mb-12"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map( (unused, i) => (
              <div key={i} className="bg-card p-4 rounded-lg border border-border">
                <div className="aspect-square bg-secondary rounded-md mb-4"></div>
                <div className="h-4 bg-secondary rounded w-3/4 mb-2"></div>
                <div className="h-6 bg-secondary rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="container mx-auto px-4 py-8 md:py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-destructive mb-4">Error Loading Deals</h2>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="container mx-auto px-4 py-8 md:py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">No Amazing Deals</h2>
          <p className="text-muted-foreground">Check back soon for amazing offers!</p>
        </div>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 pt-0 pb-0 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          Amazing Deals
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Limited time offers on our premium digital assets.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate="visible"
        className="relative"
      >
        <Swiper
          modules={[Navigation, Autoplay, Keyboard]}
          spaceBetween={24}
          slidesPerView={1}
          loop={true}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          navigation={{
            nextEl: '.swiper-button-next-amazing',
            prevEl: '.swiper-button-prev-amazing',
          }}
          keyboard={{ enabled: true }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
          className="amazing-deals-swiper"
        >
          {products.map((product) => {
            const finalPrice = product.basePrice * (1 - (product.discounts[0]?.value || 0) / 100);

            return (
              <SwiperSlide key={product.id}>
                <motion.div className="group h-full">
                  <Link href={`/products/${product.slug || product.id}`} className="block h-full">
                    <div className="bg-card rounded-lg border border-border shadow-sm hover:border-primary/50 transition-all duration-300 overflow-hidden h-full flex flex-col">
                      <div className="relative aspect-square overflow-hidden">
                        <Image
                          src={product.images[0]?.image || '/placeholder-product.jpg'}
                          alt={product.name}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, 50vw"
                        />
                        {product.discounts[0] && (
                          <div className="absolute top-3 left-3 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-full">
                            -{product.discounts[0].value}%
                          </div>
                        )}
                        <div className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <Zap size={12} /> DEAL
                        </div>
                      </div>
                      <div className="p-4 flex-grow flex flex-col">
                        <h3 className="text-md font-semibold text-foreground truncate">{product.name}</h3>
                        <div className="mt-2">
                          <span className="text-xl font-bold text-primary">{formatPrice(finalPrice, CURRENCY)}</span>
                          {product.discounts.length > 0 && (
                            <span className="text-sm text-muted-foreground line-through ml-2">{formatPrice(product.basePrice, CURRENCY)}</span>
                          )}
                        </div>
                        <div className="mt-auto pt-4">
                          <Button variant="outline" className="w-full">
                            View Details <ArrowRight size={16} className="ml-2" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <Button className="swiper-button-prev-amazing" variant="outline" size="icon"><ChevronLeft /></Button>
        <Button className="swiper-button-next-amazing" variant="outline" size="icon"><ChevronRight /></Button>
      </motion.div>

      <style jsx global>{`
        .amazing-deals-swiper { padding: 0 48px !important; }
        .swiper-button-prev-amazing, .swiper-button-next-amazing {
          position: absolute !important; top: 50% !important; transform: translateY(-50%); z-index: 10;
        }
        .swiper-button-prev-amazing { left: 0 !important; }
        .swiper-button-next-amazing { right: 0 !important; }
        @media (max-width: 767px) {
          .swiper-button-prev-amazing, .swiper-button-next-amazing { display: none !important; }
          .amazing-deals-swiper { padding: 0 !important; }
        }
      `}</style>
    </section>
  );
}
