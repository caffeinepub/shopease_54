import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { Product } from "../backend";
import { useCart } from "../contexts/CartContext";

interface Props {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: Props) {
  const { addItem } = useCart();

  const price = (Number(product.priceCents) / 100).toFixed(2);
  const inStock = Number(product.stock) > 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inStock) return;
    addItem(product);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        className="group block bg-card rounded-lg overflow-hidden shadow-card product-card-hover border border-border/50"
      >
        <div className="relative aspect-square overflow-hidden bg-secondary">
          {product.imageId ? (
            <img
              src={`/api/assets/${product.imageId}`}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-muted">
              <span className="font-display text-6xl font-bold text-muted-foreground/20">
                {product.name.charAt(0)}
              </span>
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge className="bg-foreground/80 text-primary-foreground text-xs backdrop-blur-sm">
              {product.category}
            </Badge>
          </div>
          {!inStock && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
              <span className="text-foreground font-medium text-sm uppercase tracking-wider">
                Sold Out
              </span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-display text-base font-semibold text-card-foreground line-clamp-1 mb-1">
            {product.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
            {product.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="font-display text-xl font-bold text-foreground">
              ${price}
            </span>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={!inStock}
              data-ocid="product.add_to_cart_button"
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add
            </Button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
