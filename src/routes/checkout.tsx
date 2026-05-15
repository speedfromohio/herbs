import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Leaf } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

type Form = { name: string; email: string; phone: string; address: string };
type Errors = Partial<Record<keyof Form, string>>;

function CheckoutPage() {
  const { items, count, total, clear } = useCart();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<Form>({ name: "", email: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState<{ id: string; name: string } | null>(null);

  // Require auth
  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please sign in to checkout");
      navigate({ to: "/login" });
    }
  }, [user, authLoading, navigate]);

  // Prefill from profile
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name,email,phone")
        .eq("id", user.id)
        .maybeSingle();
      if (data) {
        setForm((f) => ({
          ...f,
          name: f.name || data.full_name || "",
          email: f.email || data.email || user.email || "",
          phone: f.phone || data.phone || "",
        }));
      } else {
        setForm((f) => ({ ...f, email: f.email || user.email || "" }));
      }
    })();
  }, [user]);

  const update = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = (f: Form): Errors => {
    const e: Errors = {};
    if (!f.name.trim()) e.name = "Name is required";
    else if (f.name.trim().length < 2) e.name = "Name is too short";
    if (!f.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email";
    if (!f.phone.trim()) e.phone = "Mobile number is required";
    else if (!/^\d{10}$/.test(f.phone.trim())) e.phone = "Enter a valid 10-digit number";
    if (!f.address.trim()) e.address = "Address is required";
    else if (f.address.trim().length < 10) e.address = "Address is too short";
    return e;
  };

  const shipping = total >= 499 ? 0 : 49;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const er = validate(form);
    if (Object.keys(er).length) {
      setErrors(er);
      toast.error("Please fix the errors in the form");
      return;
    }
    setLoading(true);

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        full_name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        subtotal: total,
        shipping,
        total: total + shipping,
      })
      .select("id")
      .single();

    if (orderErr || !order) {
      setLoading(false);
      toast.error(orderErr?.message ?? "Could not place order");
      return;
    }

    const { error: itemsErr } = await supabase.from("order_items").insert(
      items.map((i) => ({
        order_id: order.id,
        product_id: i.id,
        name: i.name,
        image: i.image,
        price: i.price,
        quantity: i.quantity,
      })),
    );

    if (itemsErr) {
      setLoading(false);
      toast.error(itemsErr.message);
      return;
    }

    // Save profile details for next time
    await supabase.from("profiles").upsert({
      id: user.id,
      full_name: form.name,
      email: form.email,
      phone: form.phone,
    });

    clear();
    setConfirmed({ id: order.id.slice(0, 8).toUpperCase(), name: form.name });
    setLoading(false);
    toast.success("Order placed successfully! 🌿");
  };

  if (confirmed) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold sm:text-4xl">Thank you, {confirmed.name}!</h1>
        <p className="mt-2 text-muted-foreground">Your order has been confirmed.</p>
        <div className="mt-6 rounded-2xl border border-border bg-card px-6 py-4 text-sm shadow-sm">
          <span className="text-muted-foreground">Order ID:</span>{" "}
          <span className="font-semibold text-primary">HS{confirmed.id}</span>
        </div>
        <div className="mt-8 flex gap-3">
          <Link to="/orders" className="rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-muted">
            View Orders
          </Link>
          <Link to="/" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  if (authLoading || !user) {
    return (
      <section className="mx-auto flex min-h-[50vh] items-center justify-center">
        <Leaf className="h-6 w-6 animate-pulse text-primary" />
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-20 text-center">
        <Leaf className="h-10 w-10 text-primary" />
        <h1 className="mt-4 font-display text-2xl font-semibold">Your cart is empty 🌿</h1>
        <p className="mt-2 text-sm text-muted-foreground">Add some herbs before checking out.</p>
        <button
          onClick={() => navigate({ to: "/" })}
          className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Browse Herbs
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Checkout</h1>
        <p className="mt-1 text-sm text-muted-foreground">Almost there — just a few details.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <form onSubmit={onSubmit} noValidate
          className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
          <h2 className="font-display text-xl font-semibold">Shipping Details</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Full Name" value={form.name} onChange={update("name")} error={errors.name} placeholder="Aarav Sharma" />
            <Field label="Email" type="email" value={form.email} onChange={update("email")} error={errors.email} placeholder="you@example.com" />
            <Field
              label="Mobile Number" type="tel" value={form.phone}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 10);
                setForm((f) => ({ ...f, phone: v }));
                setErrors((er) => ({ ...er, phone: undefined }));
              }}
              error={errors.phone} placeholder="9876543210" inputMode="numeric" maxLength={10}
            />
            <Field label="Address" value={form.address} onChange={update("address")} error={errors.address}
              placeholder="House, street, city, PIN" textarea className="sm:col-span-2" />
          </div>

          <button type="submit" disabled={loading}
            className="mt-8 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-70">
            {loading ? "Placing order..." : `Place Order · ₹${total + shipping}`}
          </button>
        </form>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold">Order Summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-3">
                <img src={i.image} alt={i.name} width={48} height={48} loading="lazy" className="h-12 w-12 rounded-lg object-cover" />
                <div className="flex-1">
                  <div className="text-sm font-medium">{i.name}</div>
                  <div className="text-xs text-muted-foreground">Qty {i.quantity}</div>
                </div>
                <div className="text-sm font-semibold">₹{i.price * i.quantity}</div>
              </li>
            ))}
          </ul>
          <div className="my-4 h-px bg-border" />
          <div className="space-y-2 text-sm">
            <Row label={`Subtotal (${count})`} value={`₹${total}`} />
            <Row label="Shipping" value={shipping === 0 ? "Free" : `₹${shipping}`} highlight={shipping === 0} />
          </div>
          <div className="my-4 h-px bg-border" />
          <div className="flex items-end justify-between">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-semibold text-primary">₹{total + shipping}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium ${highlight ? "text-primary" : ""}`}>{value}</span>
    </div>
  );
}

function Field({
  label, value, onChange, error, placeholder, type = "text", textarea, className = "", inputMode, maxLength,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error?: string;
  placeholder?: string;
  type?: string;
  textarea?: boolean;
  className?: string;
  inputMode?: "numeric" | "text" | "tel" | "email";
  maxLength?: number;
}) {
  const base =
    "w-full rounded-xl border bg-background px-4 text-sm outline-none transition-all focus:ring-2 " +
    (error
      ? "border-destructive focus:border-destructive focus:ring-destructive/20"
      : "border-input focus:border-primary focus:ring-primary/20");
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-foreground">{label}</span>
      {textarea ? (
        <textarea value={value} onChange={onChange} placeholder={placeholder} rows={3} className={`${base} py-3 resize-none`} />
      ) : (
        <input type={type} value={value} onChange={onChange} placeholder={placeholder}
          inputMode={inputMode} maxLength={maxLength} className={`${base} h-11`} />
      )}
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}
