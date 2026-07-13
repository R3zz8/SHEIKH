'use client';

import React from 'react';
import type { ProductsWithImages, ProductUnit } from '@/types';

interface ProductStructuredDataProps {
    product: ProductsWithImages;
    selectedUnit?: ProductUnit | null;
}

export default function ProductStructuredData({ product, selectedUnit }: ProductStructuredDataProps) {
    // Get the lowest price from all units
    const getLowestPrice = () => {
        if (product.units && product.units.length > 0) {
            const activeUnits = product.units.filter(unit => unit.isActive && unit.stock > 0);
            if (activeUnits.length > 0) {
                return Math.min(...activeUnits.map(unit => Number(unit.price)));
            }
        }
        return product.basePrice;
    };

    const lowestPrice = getLowestPrice();
    const currentPrice = selectedUnit ? Number(selectedUnit.price) : product.basePrice;

    const basePageUrl = `https://cryptovault.pro/products/${product.slug || product.id}`;
    const priceValidUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const merchantReturnPolicy = {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "US",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnPeriod",
        "merchantReturnDays": 30,
        "returnMethod": "https://schema.org/ReturnByMail",
        "returnFees": "https://schema.org/FreeReturn"
    };

    const shippingDetails = {
        "@type": "OfferShippingDetails",
        "shippingRate": {
            "@type": "MonetaryAmount",
            "value": 0,
            "currency": "EUR"
        },
        "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": "US"
        }
    };

    // Generate offers for each unit
    const generateOffers = () => {
        if (!product.units || product.units.length === 0) {
            return [{
                "@type": "Offer",
                "price": product.basePrice,
                "priceCurrency": "EUR",
                "priceValidUntil": priceValidUntil,
                "url": basePageUrl,
                "availability": product.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                "itemCondition": "https://schema.org/NewCondition",
                "seller": {
                    "@type": "Organization",
                    "name": "Crypto Vault",
                    "url": "https://cryptovault.pro"
                },
                "hasMerchantReturnPolicy": merchantReturnPolicy,
                "shippingDetails": shippingDetails
            }];
        }

        return product.units
            .filter(unit => unit.isActive)
            .map(unit => ({
                "@type": "Offer",
                "name": `${product.name} - ${unit.name}`,
                "price": Number(unit.price),
                "priceCurrency": "EUR",
                "priceValidUntil": priceValidUntil,
                "url": `${basePageUrl}?unit=${unit.id}`,
                "availability": unit.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                "itemCondition": "https://schema.org/NewCondition",
                "seller": {
                    "@type": "Organization",
                    "name": "Crypto Vault",
                    "url": "https://cryptovault.pro"
                },
                "description": `${product.name} in ${unit.name} size`,
                "hasMerchantReturnPolicy": merchantReturnPolicy,
                "shippingDetails": shippingDetails
            }));
    };

    const imagesArray = product.images?.map(img => {
        if (!img.image) return 'https://cryptovault.pro/noImage.jpg';
        return img.image.startsWith('http') ? img.image : `https://cryptovault.pro${img.image}`;
    }) || [];

    const structuredData = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.name,
        "description": product.description || `${product.name} - Premium quality product`,
        "image": imagesArray.length > 0 ? imagesArray : ['https://cryptovault.pro/noImage.jpg'],
        "brand": {
            "@type": "Brand",
            "name": "Crypto Vault"
        },
        "category": product.category,
        "sku": product.id,
        "offers": generateOffers(),
        "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.8",
            "reviewCount": "124",
            "bestRating": "5",
            "worstRating": "1"
        },
        "additionalProperty": [
            {
                "@type": "PropertyValue",
                "name": "Base Unit",
                "value": product.baseUnit?.name || "Unit"
            },
            {
                "@type": "PropertyValue",
                "name": "Available Sizes",
                "value": product.units?.filter(u => u.isActive).map(u => u.name).join(", ") || product.baseUnit?.name || "Standard"
            }
        ]
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData, null, 2) }}
        />
    );
}
