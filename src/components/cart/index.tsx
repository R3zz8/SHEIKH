'use client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Button,
} from '@/components/ui';
import { useCart } from '@/hooks/useCart';
import type { CartWithProduct } from '@/types';
import { Wallet, Trash2, Sparkles, Plus, Minus, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/currency';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';

export default function CartDropdown() {
  const {
    cart,
    isLoading,
    incrementQuantity,
    decrementQuantity,
    removeCartItemById,
    clearCart,
    cartTotals
  } = useCart();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          aria-label="Open cart"
          className={cn(
            'relative w-10 h-10 p-0 flex items-center justify-center',
            'bg-[#050505]/60 border-[#ff060a]/20 text-gray-400 hover:text-white',
            'rounded-sm transition-all duration-300 hover:border-[#ff060a]/50 hover:shadow-[0_0_10px_rgba(255,6,10,0.3)]',
            'focus-visible:ring-2 focus-visible:ring-[#ff060a] focus-visible:ring-offset-2',
          )}
        >
          <Wallet className="w-5 h-5" />
          {cartTotals.itemCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={cn(
                'absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full',
                'bg-[#ff060a] text-white text-[10px] font-black',
                'border-2 border-[#050505] shadow-[0_0_8px_rgba(255,6,10,0.6)]',
              )}
            >
              {cartTotals.itemCount > 99 ? '99+' : cartTotals.itemCount}
            </motion.span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className={cn(
        'w-96 p-4 bg-[#050505]/95 backdrop-blur-2xl border border-[#ff060a]/20',
        'shadow-[0_10px_40px_rgba(0,0,0,0.5)] rounded-sm',
      )}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-[#ff060a] drop-shadow-[0_0_5px_rgba(255,6,10,0.5)]" />
            <h4 className="text-lg font-bold uppercase tracking-tighter text-white">Your Wallet</h4>
            {cartTotals.uniqueItems > 0 && (
              <span className="px-2 py-0.5 rounded-sm text-[10px] font-black uppercase bg-[#ff060a]/20 text-[#ff060a]">
                {cartTotals.uniqueItems} assets
              </span>
            )}
          </div>
          {cart && cart.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearCart}
              className="text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              Clear All
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground text-sm">Loading cart...</div>
          </div>
        ) : !cart || cart?.length === 0 ? (
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Your cart is empty</p>
            <p className="text-muted-foreground/80 text-xs mt-1">Add some premium products to get started</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
            <AnimatePresence>
              {cart?.map((item: CartWithProduct) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-3 p-2 rounded-md bg-secondary/50"
                >
                  <div className="relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0">
                    <Image
                      src={(item.product as any).images?.[0]?.image || '/assets/noImage.jpg'}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate uppercase tracking-tighter">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-[#ff060a] font-black">
                      {formatPrice(item.unitPrice || item.product.basePrice, 'EUR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => decrementQuantity(Number(item.id))}
                      aria-label="Decrement quantity"
                      className="w-6 h-6 rounded-md"
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="text-sm font-medium text-foreground w-6 text-center">
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => incrementQuantity(Number(item.id))}
                      aria-label="Increment quantity"
                      className="w-6 h-6 rounded-md"
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCartItemById(Number(item.id))}
                    aria-label="Remove item"
                    className="w-6 h-6 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {cart && cart.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 pt-4 border-t border-border"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Total Value:</span>
              <span className="text-xl font-black text-[#ff060a] drop-shadow-[0_0_10px_rgba(255,6,10,0.3)]">
                {formatPrice(cartTotals.subtotal, 'EUR')}
              </span>
            </div>
            <Button asChild className="w-full bg-[#ff060a] text-white font-bold uppercase tracking-widest hover:bg-[#ff4500] transition-all duration-300 rounded-sm shadow-[0_0_15px_rgba(255,6,10,0.4)]">
              <Link href="/checkout">
                <Sparkles className="w-4 h-4 mr-2" />
                Finalize Investment
              </Link>
            </Button>
          </motion.div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
