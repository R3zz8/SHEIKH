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
        <section className="container mx-auto px-4 py-16 md:py-24">
            <div className="max-w-4xl mx-auto text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                    Major Digital Assets
                </h2>
                <p className="text-muted-foreground mt-4">
                    Explore our supported assets and start managing your portfolio.
                </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                {categories.map((category) => (
                    <Link
                        key={category.slug}
                        href={`/categories/${category.slug}`}
                        className="group flex flex-col items-center space-y-4 p-4 bg-card border border-border rounded-lg transition-all duration-300 hover:shadow-lg hover:border-primary/50 hover:-translate-y-1"
                    >
                        <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden">
                            <Image
                                src={category.image}
                                alt={category.name}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-110"
                                sizes="(max-width: 768px) 96px, 128px"
                                priority
                                quality={85}
                                placeholder="blur"
                                blurDataURL="data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=="
                            />
                        </div>
                        <div className="text-center">
                            <h3 className="text-lg md:text-xl font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                                {category.name}
                            </h3>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
