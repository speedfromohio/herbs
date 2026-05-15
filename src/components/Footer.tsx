import { Leaf } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-10 text-center sm:px-6">
        <div className="flex items-center gap-2 font-display text-lg font-semibold text-primary">
          <Leaf className="h-5 w-5" /> Herbs Store
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          Pure, ethically sourced herbs delivered to your doorstep. Rooted in tradition, made for modern living.
        </p>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Herbs Store · All rights reserved</p>
      </div>
    </footer>
  );
}
