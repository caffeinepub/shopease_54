import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { CheckCircle, Clock, Package, Truck, XCircle } from "lucide-react";
import { motion } from "motion/react";
import type { ElementType } from "react";
import { OrderStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMyOrders } from "../hooks/useQueries";

const SKELETON_KEYS = ["sk-0", "sk-1", "sk-2"];

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; icon: ElementType }
> = {
  [OrderStatus.pending]: {
    label: "Pending",
    color: "bg-accent/20 text-accent-foreground border-accent/30",
    icon: Clock,
  },
  [OrderStatus.paid]: {
    label: "Paid",
    color: "bg-primary/10 text-primary border-primary/30",
    icon: CheckCircle,
  },
  [OrderStatus.shipped]: {
    label: "Shipped",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Truck,
  },
  [OrderStatus.delivered]: {
    label: "Delivered",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle,
  },
  [OrderStatus.cancelled]: {
    label: "Cancelled",
    color: "bg-destructive/10 text-destructive border-destructive/30",
    icon: XCircle,
  },
};

export default function MyOrders() {
  const { identity, login } = useInternetIdentity();
  const { data: orders, isLoading } = useMyOrders();

  if (!identity) {
    return (
      <main className="container max-w-2xl mx-auto px-4 py-20 text-center">
        <Package className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
        <h1 className="font-display text-3xl font-bold mb-3">My Orders</h1>
        <p className="text-muted-foreground mb-6">
          Sign in to view your order history.
        </p>
        <Button
          className="bg-primary text-primary-foreground"
          onClick={login}
          data-ocid="orders.primary_button"
        >
          Sign In
        </Button>
      </main>
    );
  }

  return (
    <main className="container max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-2">
          Account
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
          My Orders
        </h1>
      </div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="orders.loading_state">
          {SKELETON_KEYS.map((k) => (
            <div
              key={k}
              className="bg-card rounded-lg border border-border/50 p-6"
            >
              <div className="flex justify-between mb-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="h-4 w-48" />
            </div>
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16 bg-card rounded-lg border border-border/50"
          data-ocid="orders.empty_state"
        >
          <Package className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
          <h2 className="font-display text-xl font-semibold mb-2">
            No orders yet
          </h2>
          <p className="text-muted-foreground mb-6">
            Your order history will appear here.
          </p>
          <Link to="/">
            <Button
              className="bg-primary text-primary-foreground"
              data-ocid="orders.primary_button"
            >
              Shop Now
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => {
            const status =
              STATUS_CONFIG[order.status] ?? STATUS_CONFIG[OrderStatus.pending];
            const StatusIcon = status.icon;
            const date = new Date(
              Number(order.createdAt) / 1_000_000,
            ).toLocaleDateString();
            const total = (Number(order.totalAmount) / 100).toFixed(2);
            return (
              <motion.div
                key={order.id.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="bg-card rounded-lg border border-border/50 p-6"
                data-ocid={`orders.item.${i + 1}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-card-foreground text-lg">
                      Order #{order.id.toString()}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">{date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold text-foreground">
                      ${total}
                    </span>
                    <Badge
                      className={`${status.color} flex items-center gap-1 text-xs`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </Badge>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground">
                    {order.items.length} item
                    {order.items.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </main>
  );
}
