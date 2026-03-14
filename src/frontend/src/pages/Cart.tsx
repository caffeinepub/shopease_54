import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import type { ShoppingItem } from "../backend";
import { useCart } from "../contexts/CartContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreateCheckoutSession } from "../hooks/useQueries";

export default function Cart() {
  const { items, removeItem, updateQuantity, totalPrice } = useCart();
  const { mutateAsync: createSession, isPending } = useCreateCheckoutSession();
  const { identity, login } = useInternetIdentity();

  const handleCheckout = async () => {
    if (!identity) {
      toast.error("Please sign in to checkout");
      login();
      return;
    }
    if (items.length === 0) return;

    const shoppingItems: ShoppingItem[] = items.map((item) => ({
      productName: item.product.name,
      currency: "usd",
      quantity: BigInt(item.quantity),
      priceInCents: item.product.priceCents,
      productDescription: item.product.description,
    }));

    const origin = window.location.origin;
    const successUrl = `${origin}/#/checkout/success`;
    const cancelUrl = `${origin}/#/cart`;

    try {
      const url = await createSession({
        items: shoppingItems,
        successUrl,
        cancelUrl,
      });
      window.location.href = url;
    } catch {
      toast.error("Failed to create checkout session. Please try again.");
    }
  };

  const subtotal = (totalPrice / 100).toFixed(2);
  const tax = ((totalPrice * 0.08) / 100).toFixed(2);
  const total = ((totalPrice * 1.08) / 100).toFixed(2);

  return (
    <main className="container max-w-5xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">
        Shopping Cart
      </h1>

      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
          data-ocid="cart.empty_state"
        >
          <ShoppingBag className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">
            Your cart is empty
          </h2>
          <p className="text-muted-foreground mb-8">
            Looks like you haven't added anything yet.
          </p>
          <Link to="/">
            <Button
              className="bg-primary text-primary-foreground gap-2"
              data-ocid="cart.primary_button"
            >
              Continue Shopping <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item, i) => (
                <motion.div
                  key={item.product.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-lg border border-border/50 p-4 flex gap-4"
                  data-ocid={`cart.item.${i + 1}`}
                >
                  <div className="w-20 h-20 rounded-md bg-secondary flex-shrink-0 overflow-hidden">
                    {item.product.imageId ? (
                      <img
                        src={`/api/assets/${item.product.imageId}`}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="font-display text-2xl font-bold text-muted-foreground/30">
                          {item.product.name.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-semibold text-card-foreground line-clamp-1">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.product.category}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="flex-shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeItem(item.product.id)}
                        data-ocid={`cart.delete_button.${i + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-border rounded-md">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-none"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1)
                          }
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-sm">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-none"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1)
                          }
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <span className="font-display font-bold text-foreground">
                        $
                        {(
                          (Number(item.product.priceCents) * item.quantity) /
                          100
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card rounded-lg border border-border/50 p-6 sticky top-24">
              <h2 className="font-display text-xl font-bold text-card-foreground mb-6">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. Tax (8%)</span>
                  <span className="font-medium">${tax}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-display font-bold text-base">
                  <span>Total</span>
                  <span>${total}</span>
                </div>
              </div>
              <Button
                className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                size="lg"
                onClick={handleCheckout}
                disabled={isPending}
                data-ocid="cart.submit_button"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                  </>
                ) : (
                  <>
                    Checkout <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
              <Link to="/" className="block mt-3">
                <Button
                  variant="ghost"
                  className="w-full text-muted-foreground"
                  data-ocid="cart.secondary_button"
                >
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
