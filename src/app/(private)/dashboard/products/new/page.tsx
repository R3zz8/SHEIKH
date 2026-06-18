'use client';

import dynamic from 'next/dynamic';
import React from 'react';

const ProductDetailClient = dynamic(() => import('../[id]/_components/ProductDetailClient'), { ssr: false });

export default function NewProductPage() {
    return <ProductDetailClient product={null} />;
}
