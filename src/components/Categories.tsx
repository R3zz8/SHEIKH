'use client';

import Link from 'next/link';
import Image from 'next/image';

interface Category {
    name: string;
    image: string;
    slug: string;
}

const categories: Category[] = [
    {
        name: 'USDT',
        image: '/usdt.webp',
        slug: 'usdt'
    },
    {
        name: 'TRON',
        image: '/tron.webp',
        slug: 'tron'
    },
    {
        name: 'DOGECOIN',
        image: '/dogecoin.webp',
        slug: 'dogecoin'
    },
    {
        name: 'SHIBA',
        image: '/shiba.webp',
        slug: 'shiba'
    }
];

export default function Categories() {
    return (
        <section className="container-fluid section-padding bg-gradient-to-br from-primary-900 via-primary-950 to-primary-900 rounded-lg">
            <div className="max-w-6xl mx-auto">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <h2 style={{ opacity: 1 }} className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary-200 via-primary-400 to-primary-600 bg-clip-text text-transparent mb-4">
                        Main Categories
                    </h2>
                    <p style={{ opacity: 1 }} className="text-gray-300 text-lg max-w-2xl mx-auto">
                        Explore our premium collection of authentic products from the finest sources
                    </p>
                </div>

                {/* Categories Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                    {categories.map((category) => (
                        <Link
                            key={category.slug}
                            href={`/categories/${category.slug}`}
                            className="group flex flex-col items-center space-y-4 cursor-pointer transition-all duration-300 hover:scale-105"
                        >
                            {/* Circular Image Container */}
                            <div className="relative w-32 h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 rounded-full overflow-hidden shadow-lg group-hover:shadow-2xl transition-all duration-300">
                                <Image
                                    src={category.image}
                                    alt={category.name}
                                    fill
                                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                                    sizes="(max-width: 768px) 128px, (max-width: 1024px) 160px, 192px"
                                    priority
                                    quality={85}
                                    placeholder="blur"
                                    blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                                />
                                {/* Overlay for better text readability */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>

                            {/* Category Name */}
                            <div className="text-center">
                                <h3 style={{ opacity: 1 }} className="text-lg md:text-xl font-semibold text-white group-hover:text-primary-400 transition-colors duration-300">
                                    {category.name}
                                </h3>
                                <div className="w-0 group-hover:w-8 h-0.5 bg-gradient-to-r from-primary-600 to-primary-800 mx-auto transition-all duration-300 mt-2" />
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Decorative Elements */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-br from-primary-400/10 to-primary-600/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-gradient-to-br from-primary-400/10 to-primary-600/10 rounded-full blur-2xl" />
                </div>
            </div>
        </section>
    );
} 