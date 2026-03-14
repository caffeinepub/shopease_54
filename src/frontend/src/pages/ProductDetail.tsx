import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, ShoppingCart, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "../contexts/CartContext";
import { MOCK_PRODUCTS, MOCK_PRODUCT_IMAGES } from "../data/mockProducts";
import { useProductById } from "../hooks/useQueries";

const STAR_KEYS = ["star-1", "star-2", "star-3", "star-4", "star-5"];

export default function ProductDetail() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data: fetchedProduct, isLoading } = useProductById(id ?? "");
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const mockProduct = MOCK_PRODUCTS.find((p) => p.id === id);
  const product = fetchedProduct ?? mockProduct ?? null;
  const mockImage = id ? MOCK_PRODUCT_IMAGES[id] : undefined;

  const price = product
    ? (Number(product.priceCents) / 100).toFixed(2)
    : "0.00";
  const inStock = product ? Number(product.stock) > 0 : false;
  const stock = product ? Number(product.stock) : 0;

  const handleAddToCart = () => {
    if (!product || !inStock) return;
    addItem(product, quantity);
    toast.success(`${product.name} ×${quantity} added to cart`);
  };

  if (isLoading && !mockProduct) {
    return (
      <main className="container max-w-6xl mx-auto px-4 py-12">
        <div
          className="grid md:grid-cols-2 gap-12"
          data-ocid="product.loading_state"
        >
          <Skeleton className="aspect-square rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-1/2" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main
        className="container max-w-6xl mx-auto px-4 py-12 text-center"
        data-ocid="product.error_state"
      >
        <h2 className="font-display text-2xl font-bold mb-4">
          Product not found
        </h2>
        <Link to="/">
          <Button>Back to Shop</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="container max-w-6xl mx-auto px-4 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        data-ocid="nav.link"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="relative aspect-square rounded-lg overflow-hidden bg-secondary"
        >
          {mockImage ? (
            <img
              src={mockImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : product.imageId ? (
            <img
              src={`/api/assets/${product.imageId}`}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-display text-8xl font-bold text-muted-foreground/20">
                {product.name.charAt(0)}
              </span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col"
        >
          <Badge className="w-fit mb-3 bg-secondary text-secondary-foreground">
            {product.category}
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            {product.name}
          </h1>

          <div className="flex items-center gap-1 mb-4">
            {STAR_KEYS.map((k) => (
              <Star key={k} className="w-4 h-4 fill-accent stroke-accent" />
            ))}
            <span className="text-sm text-muted-foreground ml-2">
              (24 reviews)
            </span>
          </div>

          <p className="font-display text-4xl font-bold text-foreground mb-6">
            ${price}
          </p>
          <Separator className="mb-6" />
          <p className="text-muted-foreground leading-relaxed mb-6">
            {product.description}
          </p>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium text-foreground">Stock:</span>
            {inStock ? (
              <Badge
                variant="outline"
                className="border-primary/40 text-primary"
              >
                {stock} available
              </Badge>
            ) : (
              <Badge variant="destructive">Sold Out</Badge>
            )}
          </div>

          {inStock && (
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm font-medium text-foreground">
                Quantity:
              </span>
              <div className="flex items-center border border-border rounded-md">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-none"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  data-ocid="product.secondary_button"
                >
                  <Minus className="w-3.5 h-3.5" />
                </Button>
                <span className="w-10 text-center text-sm font-medium">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-none"
                  onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  data-ocid="product.secondary_button"
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}

          <Button
            size="lg"
            onClick={handleAddToCart}
            disabled={!inStock}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            data-ocid="product.add_to_cart_button"
          >
            <ShoppingCart className="w-5 h-5" />
            {inStock ? "Add to Cart" : "Out of Stock"}
          </Button>
        </motion.div>
      </div>
    </main>
  );
}
