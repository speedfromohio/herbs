import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingCart, Leaf, Menu, X, LogOut, Package } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function Navbar() {
  const { count } = useCart();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-primary">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10">
            <Leaf className="h-5 w-5 text-primary" />
          </span>
          Herbs Store
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          <Link to="/" className="text-sm font-medium text-foreground/80 hover:text-primary"
            activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
            Home
          </Link>
          {user ? (
            <>
              <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/80 hover:text-primary"
                activeProps={{ className: "text-primary" }}>
                <Package className="h-4 w-4" /> Orders
              </Link>
              <button onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/80 hover:text-primary">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm font-medium text-foreground/80 hover:text-primary"
              activeProps={{ className: "text-primary" }}>
              Login
            </Link>
          )}
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <ShoppingCart className="h-4 w-4" /> Cart
            {count > 0 && (
              <span className="ml-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-foreground">
                {count}
              </span>
            )}
          </Link>
        </div>

        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="flex flex-col gap-1 px-4 py-3">
            <Link to="/" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">Home</Link>
            {user ? (
              <>
                <Link to="/orders" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">My Orders</Link>
                <button onClick={handleLogout} className="rounded-md px-3 py-2 text-left text-sm font-medium hover:bg-muted">Logout</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">Login</Link>
            )}
            <Link to="/cart" onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
              <span className="inline-flex items-center gap-2"><ShoppingCart className="h-4 w-4" /> Cart</span>
              {count > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-foreground">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
