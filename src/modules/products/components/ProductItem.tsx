'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { Star, ShoppingCart, ArrowRight } from 'lucide-react';
import type { ProductsWithImages, Unit, ProductUnit } from '@/types';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/currency';
import { calculateFinalPricing } from '@/lib/pricing';
import CompactProductUnitSelector from '@/components/ui/CompactProductUnitSelector';

export default function ProductItem({ 
  product, 
  index = 0, 
  units: availableUnits = [],
  layout = 'grid',
}: { 
  product: ProductsWithImages; 
  index?: number;
  units?: Unit[];
  layout?: 'grid' | 'list';
}) {
  const { addToCartMutation } = useCart();
  const [selectedProductUnit, setSelectedProductUnit] = useState<ProductUnit | null>(null);

  const availableProductUnits = React.useMemo(() =>
    product.units?.filter(unit => unit.isActive).sort((a, b) => Number(a.price) - Number(b.price)) || [],
    [product.units]
  );

  useEffect(() => {
    if (availableProductUnits.length > 0) {
      setSelectedProductUnit(availableProductUnits[0]!);
    }
  }, [availableProductUnits]);

  const selectedUnitInfo = selectedProductUnit || { price: product.basePrice, name: product.baseUnit?.symbol || 'unit' };

  const unitForPricing: Unit = selectedProductUnit
    ? {
        ...selectedProductUnit,
        symbol: selectedProductUnit.name, // Assume symbol is same as name for ProductUnit
        multiplier: 1, // ProductUnit price is absolute, so multiplier is 1
        sortOrder: 0, // Default value
      }
    : product.baseUnit ?? {
        id: 'fallback-unit',
        name: 'unit',
        symbol: 'unit',
        multiplier: 1,
        sortOrder: 0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

  const pricing = calculateFinalPricing(
    Number(selectedUnitInfo.price),
    unitForPricing,
    1,
    product.discounts
  );

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCartMutation.mutate({ productId: product.id, quantity: 1 });
  };

  const rating = 4.5;
  const reviewCount = 120;

  if (layout === 'list') {
    return (
      <div className="group relative bg-card border border-border rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30 flex items-center gap-6 p-4">
        <Link href={`/products/${product.slug || product.id}`} className="absolute inset-0 z-0" />
        <div className="relative w-24 h-24 flex-shrink-0">
          <Image
            src={product.images[0]?.image || '/assets/noImage.jpg'}
            alt={product.name}
            fill
            className="object-contain"
            sizes="96px"
          />
        </div>
        <div className="flex-grow">
          <h3 className="text-lg font-semibold text-foreground mb-1">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{product.description || 'No description available.'}</p>
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < Math.round(rating) ? 'text-primary fill-primary' : 'text-muted-foreground/50'} />)}
            <span className="text-xs text-muted-foreground ml-1">({reviewCount})</span>
          </div>
        </div>
        <div className="w-48 text-right flex-shrink-0">
          <div className="mb-2">
            {pricing.hasDiscount && <p className="text-sm text-muted-foreground line-through">{formatPrice(pricing.originalPrice, 'EUR')}</p>}
            <p className="text-2xl font-bold text-primary">{formatPrice(pricing.finalPrice, 'EUR')}</p>
          </div>
          <Button onClick={handleAddToCart} disabled={addToCartMutation.isPending} className="w-full z-10 relative">
            <ShoppingCart size={16} className="mr-2" />
            {addToCartMutation.isPending ? 'Adding...' : 'Add to Cart'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative bg-card border border-border rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30 flex flex-col h-full">
      <Link href={`/products/${product.slug || product.id}`} className="absolute inset-0 z-0" />
      <div className="relative aspect-square w-full overflow-hidden p-4">
        <Image
          src={product.images[0]?.image || '/assets/noImage.jpg'}
          alt={product.name}
          fill
          className="object-contain group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {pricing.hasDiscount && <div className="absolute top-3 right-3 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-full">-{Math.round(pricing.discountPercentage)}%</div>}
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-md font-semibold text-foreground mb-2 line-clamp-2">{product.name}</h3>
        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < Math.round(rating) ? 'text-primary fill-primary' : 'text-muted-foreground/50'} />)}
          <span className="text-xs text-muted-foreground ml-1">({reviewCount})</span>
        </div>

        <div className="mt-auto space-y-3">
          <div>
            {pricing.hasDiscount && <p className="text-sm text-muted-foreground line-through">{formatPrice(pricing.originalPrice, 'EUR')}</p>}
            <p className="text-xl font-bold text-primary">{formatPrice(pricing.finalPrice, 'EUR')}</p>
          </div>

          <Button onClick={handleAddToCart} disabled={addToCartMutation.isPending} className="w-full z-10 relative">
            <ShoppingCart size={16} className="mr-2" />
            {addToCartMutation.isPending ? 'Adding...' : 'Add to Cart'}
          </Button>
        </div>
      </div>
    </div>
  );
}
