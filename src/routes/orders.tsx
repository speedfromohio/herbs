import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Package, Leaf } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
});

type OrderRow = {
  id: string;
  total: number;
  subtotal: number;
  shipping: number;
  status: string;
  created_at: string;
  order_items: { id: string; name: string; image: string | null; price: number; quantity: number }[];
};

function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id,total,subtotal,shipping,status,created_at,order_items(id,name,image,price,quantity)")
        .order("created_at", { ascending: false });
      if (error) setError(error.message);
      else setOrders((data as unknown as OrderRow[]) ?? []);
    })();
  }, [user, authLoading, navigate]);

  if (authLoading || orders === null) {
    return (
      <section className="mx-auto flex min-h-[50vh] max-w-md items-center justify-center px-4 py-16 text-center">
        <Leaf className="h-6 w-6 animate-pulse text-primary" />
      </section>
    );
  }

  if (error) {
    return <p className="mx-auto max-w-md py-16 text-center text-sm text-destructive">{error}</p>;
  }

  if (orders.length === 0) {
    return (
      <section className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <Package className="h-10 w-10 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-semibold">No orders yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your future herbal orders will appear here.</p>
        <Link to="/" className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Browse Herbs
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">My Orders</h1>
      <p className="mt-1 text-sm text-muted-foreground">{orders.length} order{orders.length > 1 ? "s" : ""}</p>

      <div className="mt-8 space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-mono text-xs text-muted-foreground">Order #{o.id.slice(0, 8).toUpperCase()}</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {new Date(o.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </div>
              </div>
              <div className="text-right">
                <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
                  {o.status}
                </span>
                <div className="mt-1 font-display text-xl font-semibold text-primary">₹{Number(o.total)}</div>
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              {o.order_items.map((it) => (
                <div key={it.id} className="flex items-center gap-3 text-sm">
                  {it.image && <img src={it.image} alt={it.name} className="h-10 w-10 rounded-lg object-cover" />}
                  <span className="flex-1">{it.name}</span>
                  <span className="text-muted-foreground">× {it.quantity}</span>
                  <span className="font-medium">₹{Number(it.price) * it.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
