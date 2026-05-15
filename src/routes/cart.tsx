import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const { items, count, total, setQty, remove, clear } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-primary/10 text-primary">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold">Your cart is empty 🌿</h1>
        <p className="mt-2 text-muted-foreground">Discover herbs that match your wellness rituals.</p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Continue Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Your Cart</h1>
          <p className="mt-1 text-sm text-muted-foreground">{count} item{count > 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => { clear(); toast.success("Cart cleared"); }}
          className="text-sm text-muted-foreground hover:text-destructive"
        >
          Clear all
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <img
                src={item.image}
                alt={item.name}
                width={120}
                height={120}
                loading="lazy"
                className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
              />
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">{item.tagline}</p>
                  </div>
                  <button
                    onClick={() => { remove(item.id); toast(`${item.name} removed`); }}
                    className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="inline-flex items-center rounded-full border border-border bg-background">
                    <button
                      onClick={() => setQty(item.id, item.quantity - 1)}
                      className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted"
                      aria-label="Decrease"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => setQty(item.id, item.quantity + 1)}
                      className="grid h-8 w-8 place-items-center rounded-full hover:bg-muted"
                      aria-label="Increase"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-semibold text-primary">₹{item.price * item.quantity}</div>
                    <div className="text-xs text-muted-foreground">₹{item.price} each</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal ({count} items)</span>
              <span className="font-medium">₹{total}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-medium text-primary">{total >= 499 ? "Free" : "₹49"}</span>
            </div>
          </div>
          <div className="my-4 h-px bg-border" />
          <div className="flex items-end justify-between">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-semibold text-primary">
              ₹{total + (total >= 499 ? 0 : 49)}
            </span>
          </div>
          <button
            onClick={() => navigate({ to: "/checkout" })}
            className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.99]"
          >
            Proceed to Checkout
          </button>
          <Link to="/" className="mt-3 block text-center text-xs text-muted-foreground hover:text-primary">
            Continue shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}
