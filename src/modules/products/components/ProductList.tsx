'use client';

import React, { useState, useEffect } from 'react';
import type { ProductsWithImages, Unit } from '@/types';
import ProductItemResponsive from './ProductItemResponsive';
import { ProductListSkeleton } from '@/components/ui';
import { Search, Filter, LayoutGrid, Rows } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ProductListProps {
  products: ProductsWithImages[];
  units?: Unit[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
}

export default function ProductList({
  products,
  units,
  isLoading = false,
  title = 'Digital Assets',
  subtitle = 'Explore our curated collection of leading digital assets',
}: ProductListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredProducts, setFilteredProducts] = useState<ProductsWithImages[]>(products);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    setFilteredProducts(
      products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, products]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        <ProductListSkeleton count={8} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-3">{title}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
      </div>

      <div className="mb-8 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
          <Input
            type="text"
            placeholder="Search assets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline"><Filter className="h-4 w-4 mr-2" /> Filter</Button>
          <Button variant={layout === 'grid' ? 'secondary' : 'outline'} size="icon" onClick={() => setLayout('grid')}><LayoutGrid className="h-4 w-4" /></Button>
          <Button variant={layout === 'list' ? 'secondary' : 'outline'} size="icon" onClick={() => setLayout('list')}><Rows className="h-4 w-4" /></Button>
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className={layout === 'grid'
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          : "space-y-4"
        }>
          {filteredProducts.map((product, index) => (
            <ProductItemResponsive
              key={product.id}
              product={product}
              index={index}
              units={units}
              variant={layout === 'grid' ? 'compact' : 'list'}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border border-dashed border-border rounded-lg">
          <p className="text-muted-foreground">
            {products.length > 0 ? 'No assets match your search.' : 'No assets available.'}
          </p>
        </div>
      )}
    </div>
  );
}
