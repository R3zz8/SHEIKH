'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { ShoppingCart, Star } from 'lucide-react';
import type { ProductsWithImages, Unit } from '@/types';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/currency';
import { calculateFinalPricing } from '@/lib/pricing';

export default function ProductItemCompact({ 
  product, 
  index = 0, 
  units: availableUnits = [] 
}: { 
  product: ProductsWithImages; 
  index?: number;
  units?: Unit[];
}) {
  const { addToCartMutation } = useCart();
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);

  useEffect(() => {
    if (availableUnits.length > 0 && !selectedUnit) {
      setSelectedUnit(availableUnits[0] || null);
    }
  }, [availableUnits, selectedUnit]);

  if (!selectedUnit) {
    return (
      <div className="bg-card border border-border rounded-lg p-4 text-center">
        <p className="text-sm text-muted-foreground">Unit data not available.</p>
      </div>
    );
  }

  const pricing = calculateFinalPricing(
    product.basePrice,
    selectedUnit,
    1,
    product.discounts
  );

  const rating = 4.5;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCartMutation.mutate({ productId: product.id, quantity: 1 });
  };

  return (
    <div className="group relative bg-card border border-border rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30 flex flex-col h-full">
      <Link href={`/products/${product.slug || product.id}`} className="block">
        <div className="relative aspect-square w-full overflow-hidden p-4">
          <Image
            src={product.images[0]?.image || '/assets/noImage.jpg'}
            alt={product.name}
            fill
            className="object-contain group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, 33vw"
          />
        </div>
        <div className="p-4 pt-0 flex flex-col flex-grow">
          <h3 className="text-sm font-semibold text-foreground mb-2 line-clamp-2">{product.name}</h3>
          <div className="flex items-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => <Star key={i} size={12} className={i < Math.round(rating) ? 'text-primary fill-primary' : 'text-muted-foreground/50'} />)}
          </div>
          <div className="mt-auto space-y-3">
            <div>
              {pricing.hasDiscount && <p className="text-xs text-muted-foreground line-through">{formatPrice(pricing.originalPrice, 'EUR')}</p>}
              <p className="text-lg font-bold text-primary">{formatPrice(pricing.finalPrice, 'EUR')}</p>
            </div>
            <Button onClick={handleAddToCart} disabled={addToCartMutation.isPending} size="sm" className="w-full text-xs">
              <ShoppingCart size={14} className="mr-2" />
              {addToCartMutation.isPending ? 'Adding...' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </Link>
    </div>
  );
}
