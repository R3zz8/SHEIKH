'use client';

import dynamic from 'next/dynamic';

const Categories = dynamic(() => import('@/components/Categories'), {
    ssr: false,
    loading: () => <div className="min-h-screen flex items-center justify-center bg-black/50">
        <div className="w-12 h-12 border-4 border-[#ff060a] border-t-transparent rounded-full animate-spin" />
    </div>
});

export default function CategoriesWrapper() {
    return <Categories />;
}
