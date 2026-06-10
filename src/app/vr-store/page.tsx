import { prisma } from '@/lib/prisma';
import VRStore from '@/components/vr/VRStore';
import { AlertTriangle } from 'lucide-react';

export const revalidate = 0;

function serializeProduct(product: any) {
  if (!product) return product;
  return {
    ...product,
    createdAt: product.createdAt ? product.createdAt.toISOString() : null,
    updatedAt: product.updatedAt ? product.updatedAt.toISOString() : null,
    basePrice: typeof product.basePrice === 'object' && product.basePrice !== null && 'toNumber' in product.basePrice
      ? (product.basePrice as any).toNumber()
      : product.basePrice,
    images: Array.isArray(product.images)
      ? product.images.map((img: any) => ({
          ...img,
          createdAt: img.createdAt ? img.createdAt.toISOString() : null,
        }))
      : [],
  };
}

export default async function VRStorePage() {
  try {
    const products = await prisma.product.findMany({ include: { images: true } });
    const safeProducts = products.map(serializeProduct);

    return (
      <div className="w-full h-[calc(100vh-5rem)]">
        <VRStore products={safeProducts as any} />
      </div>
    );
  } catch (error) {
    console.error('Error fetching VR store products:', error);
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-lg mx-auto bg-card border border-destructive/20 rounded-lg">
              <AlertTriangle className="mx-auto h-12 w-12 text-destructive mb-4" />
              <h1 className="text-2xl font-bold text-foreground mb-2">VR Store Unavailable</h1>
              <p className="text-muted-foreground mb-6">
                  We encountered an issue while loading the virtual store experience. Please try again later.
              </p>
          </div>
      </div>
    );
  }
}
