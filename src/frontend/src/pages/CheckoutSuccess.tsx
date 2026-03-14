import { Button } from "@/components/ui/button";
import { Link, useSearch } from "@tanstack/react-router";
import { CheckCircle, Loader2, Package, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { OrderItem } from "../backend";
import { useCart } from "../contexts/CartContext";
import { useCreateOrder, useGetStripeSessionStatus } from "../hooks/useQueries";

export default function CheckoutSuccess() {
  const search = useSearch({ strict: false }) as { session_id?: string };
  const sessionId = search.session_id ?? "";
  const { items, clearCart, totalPrice } = useCart();
  const [orderCreated, setOrderCreated] = useState(false);
  const [orderId, setOrderId] = useState<bigint | null>(null);

  const cartRef = useRef({ items, totalPrice });

  const { data: sessionStatus, isLoading } =
    useGetStripeSessionStatus(sessionId);
  const { mutateAsync: createOrder } = useCreateOrder();

  const handleCreateOrder = useCallback(async () => {
    if (!sessionStatus || orderCreated) return;
    if (sessionStatus.__kind__ === "completed") {
      const { items: capturedItems, totalPrice: capturedTotal } =
        cartRef.current;
      const orderItems: OrderItem[] = capturedItems.map((item) => ({
        productId: item.product.id,
        quantity: BigInt(item.quantity),
        priceAtPurchase: item.product.priceCents,
      }));
      const paymentIntentId = sessionStatus.completed.response ?? sessionId;
      createOrder({
        items: orderItems,
        totalAmount: BigInt(Math.round(capturedTotal * 1.08)),
        stripePaymentIntentId: paymentIntentId,
      })
        .then((id) => {
          setOrderId(id);
          setOrderCreated(true);
          clearCart();
        })
        .catch(console.error);
    }
  }, [sessionStatus, orderCreated, sessionId, createOrder, clearCart]);

  useEffect(() => {
    handleCreateOrder();
  }, [handleCreateOrder]);

  if (!sessionId) {
    return (
      <main
        className="container max-w-lg mx-auto px-4 py-20 text-center"
        data-ocid="checkout.error_state"
      >
        <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold mb-3">
          Invalid Session
        </h1>
        <p className="text-muted-foreground mb-6">No session ID provided.</p>
        <Link to="/">
          <Button data-ocid="checkout.primary_button">Back to Shop</Button>
        </Link>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main
        className="container max-w-lg mx-auto px-4 py-20 text-center"
        data-ocid="checkout.loading_state"
      >
        <Loader2 className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
        <h1 className="font-display text-2xl font-bold mb-3">
          Verifying Payment…
        </h1>
        <p className="text-muted-foreground">
          Please wait while we confirm your order.
        </p>
      </main>
    );
  }

  if (!sessionStatus || sessionStatus.__kind__ === "failed") {
    return (
      <main
        className="container max-w-lg mx-auto px-4 py-20 text-center"
        data-ocid="checkout.error_state"
      >
        <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold mb-3">Payment Failed</h1>
        <p className="text-muted-foreground mb-6">
          {sessionStatus?.__kind__ === "failed"
            ? sessionStatus.failed.error
            : "Something went wrong."}
        </p>
        <Link to="/cart">
          <Button
            className="bg-primary text-primary-foreground"
            data-ocid="checkout.primary_button"
          >
            Return to Cart
          </Button>
        </Link>
      </main>
    );
  }

  return (
    <main
      className="container max-w-lg mx-auto px-4 py-20 text-center"
      data-ocid="checkout.success_state"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-primary" />
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="font-display text-3xl font-bold text-foreground mb-3">
          Order Confirmed!
        </h1>
        <p className="text-muted-foreground mb-2">
          Thank you for your purchase. Your order has been placed successfully.
        </p>
        {orderId !== null && (
          <p className="text-sm text-primary font-medium mb-6">
            Order #{orderId.toString()}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Link to="/orders">
            <Button
              className="bg-primary text-primary-foreground gap-2"
              data-ocid="checkout.primary_button"
            >
              <Package className="w-4 h-4" /> View Orders
            </Button>
          </Link>
          <Link to="/">
            <Button variant="outline" data-ocid="checkout.secondary_button">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
