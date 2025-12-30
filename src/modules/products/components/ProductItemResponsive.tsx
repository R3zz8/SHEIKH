'use client';

import React from 'react';
import type { ProductsWithImages, Unit } from '@/types';
import ProductItem from './ProductItem';

interface ProductItemResponsiveProps {
  product: ProductsWithImages;
  index?: number;
  units?: Unit[];
  variant?: 'compact' | 'list' | 'auto';
}

export default function ProductItemResponsive({ 
  product, 
  index = 0, 
  units = [],
  variant = 'auto'
}: ProductItemResponsiveProps) {
  return (
    <ProductItem
      product={product}
      index={index}
      units={units}
      layout={variant === 'list' ? 'list' : 'grid'}
    />
  );
}
