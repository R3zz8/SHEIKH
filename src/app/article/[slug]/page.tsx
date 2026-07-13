import { notFound } from 'next/navigation';
import { getArticleBySlug, getRelatedArticles } from '@/lib/data/articles';
import { Calendar, User, ArrowLeft, Clock, Share2, MessageCircle, Tag, ChevronRight, ExternalLink, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import type { ArticleWithAuthor } from '@/types';
import { generateCompleteArticleSchema, extractFAQsFromContent } from '@/lib/seo/generateArticleSchema';
import { sanitizeDescription } from '@/lib/seo/helpers';
import { Suspense } from 'react';
import ArticleLoadingSkeleton from './_components/ArticleLoadingSkeleton';
import RelatedArticles from './_components/RelatedArticles';
import SocialSharing from './_components/SocialSharing';
import Breadcrumbs from './_components/Breadcrumbs';
import TableOfContents from './_components/TableOfContents';
import JsonLd from '@/components/seo/JsonLd';
import { getLanguageFromPath, generateHreflangPaths, supportedLanguages } from '@/i18n.config';
import { generatePageSEO } from '@/lib/seo/core';
import { manageHeadings } from '@/lib/seo/heading-manager';

// Enable ISR with 60-second revalidation
export const revalidate = 60;

interface ArticlePageProps {
    params: {
        slug: string;
    };
    searchParams?: { [key: string]: string | string[] | undefined };
}

export async function generateMetadata({ params }: ArticlePageProps) {
    const result = await getArticleBySlug(params.slug);
    
    if (!result.success || !result.data) {
        return generatePageSEO({
            title: 'Article Not Found',
            description: 'The requested article could not be found.',
            noIndex: true,
        });
    }

    const article = result.data;
    const canonicalPath = `/article/${article.slug}`;

    // SEO Fallback Logic
    const title = article.metaTitle || article.title;
    const description = article.metaDescription || article.summary || sanitizeDescription(article.content, 150);
    const keywords = article.keywords && article.keywords.length > 0 ? article.keywords : article.tags || [];

    if (process.env.NODE_ENV === 'development') {
        process.env.NODE_ENV === "development" && console.log(`[SEO Debug] Generating metadata for article: "${article.title}"`);
        if (!article.metaTitle) process.env.NODE_ENV === "development" && console.log(`  - Title: Fallback to article title.`);
        if (!article.metaDescription) process.env.NODE_ENV === "development" && console.log(`  - Description: Fallback to summary or content.`);
    }

    const baseSEO = generatePageSEO({
        title,
        description,
        keywords,
        ogTitle: article.metaTitle || title,
        ogDescription: article.metaDescription || description,
        ogImage: article.imageUrl || '',
        canonical: canonicalPath,
    });

    // Enhance with article-specific metadata
    return {
        ...baseSEO,
        authors: [{ name: formatAuthorName(article.author) }],
        openGraph: {
            ...baseSEO.openGraph,
            type: 'article',
            publishedTime: article.publishedAt?.toISOString(),
            modifiedTime: article.updatedAt.toISOString(),
            authors: [formatAuthorName(article.author)],
            section: article.category,
            tags: keywords,
        },
        alternates: {
            ...baseSEO.alternates,
            languages: generateHreflangPaths(canonicalPath),
        },
    };
}

async function getArticle(slug: string): Promise<ArticleWithAuthor | null> {
    try {
        const result = await getArticleBySlug(slug);
        if (result.success && result.data) {
            return result.data as ArticleWithAuthor;
        }
        return null;
    } catch (error) {
        console.error('Error fetching article:', error);
        return null;
    }
}

// Calculate reading time based on content
function calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
}

// Format author name
function formatAuthorName(author: any): string {
    if (author.firstName && author.lastName) {
        return `${author.firstName} ${author.lastName}`;
    }
    if (author.username) {
        return author.username;
    }
    return author.email.split('@')[0];
}

export default async function ArticlePage({ params }: ArticlePageProps) {
    const article = await getArticle(params.slug);

    if (!article) {
        notFound();
    }

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }).format(new Date(date));
    };

    const readingTime = article.readTime || calculateReadingTime(article.content);
    const authorName = formatAuthorName(article.author);

    // Generate structured data
    const faqs = extractFAQsFromContent(article.content);
    const breadcrumbs = [
        { name: 'Home', url: '/' },
        { name: 'Articles', url: '/article' },
        { name: article.title, url: `/article/${article.slug}` }
    ];

    const structuredData = generateCompleteArticleSchema(article, {
        faqs: faqs.length > 0 ? faqs : undefined,
        breadcrumbs,
        baseUrl: 'https://cryptovault.pro',
        logoUrl: 'https://cryptovault.pro/logo.png',
        organizationName: 'Crypto Vault'
    });

    const processedContent = manageHeadings(article.content);

    return (
        <>
            {/* JSON-LD Structured Data */}
            {structuredData.map((schema, index) => (
                <JsonLd key={index} data={schema} />
            ))}
            
            <article itemScope itemType="https://schema.org/Article" className="min-h-screen bg-background text-foreground">
                <div className="relative z-10">
                    {/* Breadcrumbs */}
                    <div className="container mx-auto px-6 pt-8">
                        <Breadcrumbs
                            title={article.title}
                            category={article.category}
                        />
                    </div>

                    {/* Hero Section with Full-Width Cover Image */}
                    {article.imageUrl && (
                        <div className="relative w-full h-[60vh] md:h-[70vh] overflow-hidden">
                            <Image
                                src={article.imageUrl}
                                alt={article.title}
                                fill
                                className="object-cover"
                                sizes="100vw"
                                priority
                                itemProp="image"
                            />
                            {/* Dark-to-transparent gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

                            {/* Article title overlay */}
                            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
                                <div className="container mx-auto">
                                    <h1 itemProp="headline" className="text-3xl md:text-5xl lg:text-6xl font-serif text-foreground font-bold leading-tight mb-4">
                                        {article.title}
                                    </h1>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="container mx-auto px-6 py-8">
                        <div className="max-w-6xl mx-auto">
                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                                {/* Main Content */}
                                <div className="lg:col-span-3">
                                    {/* Article Meta Information */}
                                    <div className="bg-card rounded-2xl p-6 border border-border mb-8">
                                        <div className="flex flex-wrap items-center gap-6 text-muted-foreground text-sm mb-4">
                                            <div className="flex items-center gap-2" itemProp="author" itemScope itemType="https://schema.org/Person">
                                                <User className="w-4 h-4 text-primary" />
                                                <span itemProp="name">By {authorName}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-primary" />
                                                <time itemProp="datePublished" dateTime={(article.publishedAt || article.createdAt).toISOString()}>
                                                    {formatDate(article.publishedAt || article.createdAt)}
                                                </time>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-primary" />
                                                <span>{readingTime} min read</span>
                                            </div>
                                            {article.category && (
                                                <div className="flex items-center gap-2">
                                                    <Tag className="w-4 h-4 text-primary" />
                                                    <span className="bg-primary/20 text-primary px-2 py-1 rounded-full text-xs">
                                                        {article.category}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Article Summary */}
                                        <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                                            {article.summary}
                                        </p>

                                        {/* Keywords */}
                                        {article.keywords && article.keywords.length > 0 && (
                                            <div className="mb-4">
                                                <h4 className="text-sm font-medium text-primary mb-2">Keywords:</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {article.keywords.map((keyword, index) => (
                                                        <span
                                                            key={index}
                                                            className="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm border border-primary/30"
                                                        >
                                                            {keyword}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Tags */}
                                        {article.tags && article.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {article.tags.map((tag, index) => (
                                                    <span
                                                        key={index}
                                                        className="bg-secondary text-muted-foreground px-3 py-1 rounded-full text-sm border border-border"
                                                    >
                                                        #{tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Article Content */}
                                    <div className="bg-card rounded-2xl p-8 border border-border mb-8" itemProp="articleBody">
                                        <div className="prose prose-invert prose-lg max-w-none">
                                            <div
                                                className="text-muted-foreground leading-relaxed space-y-6"
                                                dangerouslySetInnerHTML={{ __html: processedContent }}
                                            />
                                        </div>
                                    </div>

                                    {/* Internal and External Links */}
                                    {(article.internalLinks.length > 0 || article.externalLinks.length > 0) && (
                                        <div className="bg-card rounded-2xl p-6 border border-border mb-8">
                                            <h3 className="text-xl font-semibold text-foreground mb-4">References</h3>

                                            {article.internalLinks.length > 0 && (
                                                <div className="mb-6">
                                                    <h4 className="text-lg font-medium text-primary mb-3 flex items-center gap-2">
                                                        <LinkIcon className="w-5 h-5" />
                                                        Internal Links
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {article.internalLinks.map((link, index) => (
                                                            <a
                                                                key={index}
                                                                href={link}
                                                                className="block text-primary/80 hover:text-primary transition-colors"
                                                            >
                                                                {link}
                                                            </a>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {article.externalLinks.length > 0 && (
                                                <div>
                                                    <h4 className="text-lg font-medium text-primary mb-3 flex items-center gap-2">
                                                        <ExternalLink className="w-5 h-5" />
                                                        External References
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {article.externalLinks.map((link, index) => (
                                                            <a
                                                                key={index}
                                                                href={link}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="block text-primary/80 hover:text-primary transition-colors"
                                                            >
                                                                {link}
                                                                <ExternalLink className="w-3 h-3 inline ml-1" />
                                                            </a>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Sidebar */}
                                <div className="lg:col-span-1">
                                    <div className="sticky top-24">
                                        {/* Table of Contents */}
                                        <div className="bg-card rounded-2xl p-6 border border-border mb-6">
                                            <Suspense fallback={<div className="h-32 bg-secondary rounded animate-pulse" />}>
                                                <TableOfContents content={article.content} />
                                            </Suspense>
                                        </div>

                                        {/* Social Sharing */}
                                        <div className="bg-card rounded-2xl p-6 border border-border">
                                            <div className="flex items-center gap-2 mb-4">
                                                <Share2 className="w-5 h-5 text-primary" />
                                                <span className="text-foreground font-medium">Share Article</span>
                                            </div>
                                            <SocialSharing
                                                title={article.title}
                                                url={`https://cryptovault.pro/article/${article.slug}`}
                                                summary={article.summary}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Comments Section */}
                            {article.comments && article.comments.length > 0 && (
                                <div className="bg-card rounded-2xl p-8 border border-border mb-8">
                                    <div className="flex items-center gap-2 mb-6">
                                        <MessageCircle className="w-5 h-5 text-primary" />
                                        <h3 className="text-xl font-semibold text-foreground">
                                            Comments ({article.comments.length})
                                        </h3>
                                    </div>
                                    <div className="space-y-4">
                                        {article.comments.map((comment) => (
                                            <div key={comment.id} className="bg-secondary rounded-lg p-4 border border-border">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-primary font-medium">
                                                        {comment.author?.username || 'Anonymous'}
                                                    </span>
                                                    <span className="text-muted-foreground text-sm">
                                                        {formatDate(comment.createdAt)}
                                                    </span>
                                                </div>
                                                <p className="text-muted-foreground">{comment.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Related Articles */}
                            <Suspense fallback={<div className="h-64 bg-card rounded-2xl animate-pulse" />}>
                                <RelatedArticles
                                    currentArticleId={article.id}
                                    category={article.category}
                                    tags={article.tags}
                                />
                            </Suspense>

                            {/* Back to Articles */}
                            <div className="text-center mt-12">
                                <Link
                                    href="/article"
                                    className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors duration-300 group"
                                >
                                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
                                    <span>Back to All Articles</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </article>
        </>
    );
} 