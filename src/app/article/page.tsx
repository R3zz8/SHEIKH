import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getArticles } from '@/lib/actions/articles';
import ArticlesList from './_components/ArticlesList';
import type { ArticleWithAuthor } from '@/types';
import ArticlesSkeleton from './_components/ArticlesSkeleton';

// Force dynamic rendering to prevent build-time database queries
export const dynamic = 'force-dynamic';

export const metadata = {
    title: 'Articles - Crypto Vault',
    description: 'Discover insightful articles about premium products, health benefits, and culinary excellence.',
};

async function fetchArticles() {
    try {
        const result = await getArticles();
        if (result.success) {
            return result.data;
        } else {
            console.error('Error fetching articles:', result.error);
            return [];
        }
    } catch (error) {
        console.error('Error fetching articles:', error);
        return [];
    }
}

export default async function ArticlesPage() {
    const articles = (await fetchArticles()) as ArticleWithAuthor[];

    if (!articles || articles.length === 0) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <div className="container mx-auto px-6 py-16">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-5xl md:text-6xl font-serif text-foreground mb-8 tracking-tight">
                            Articles
                        </h1>
                        <div className="bg-card rounded-2xl p-12 border border-border">
                            <p className="text-xl text-muted-foreground mb-6">
                                No articles available at the moment.
                            </p>
                            <p className="text-muted-foreground/80">
                                Check back soon for insightful content about our premium products.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="container mx-auto px-6 py-16">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-6xl font-serif text-foreground text-center mb-12 tracking-tight">
                        Articles
                    </h1>

                    <Suspense fallback={<ArticlesSkeleton />}>
                        <ArticlesList articles={articles} />
                    </Suspense>
                </div>
            </div>
        </div>
    );
} 