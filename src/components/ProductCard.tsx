import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const handleAdd = () => {
    add(product);
    toast.success(`${product.name} added to cart`, { description: `₹${product.price}` });
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_4px_20px_-6px_oklch(0.3_0.05_150/0.1)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-12px_oklch(0.3_0.05_150/0.25)]">
      <div className="aspect-square overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.name}
          width={800}
          height={800}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">{product.name}</h3>
          <p className="text-xs text-muted-foreground">{product.tagline}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3">
          <span className="text-xl font-semibold text-primary">₹{product.price}</span>
          <button
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-all hover:bg-primary/90 active:scale-95"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
