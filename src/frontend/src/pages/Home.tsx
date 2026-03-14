import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { Product } from "../backend";
import { useCart } from "../contexts/CartContext";
import { MOCK_PRODUCTS, MOCK_PRODUCT_IMAGES } from "../data/mockProducts";
import { useActiveProducts } from "../hooks/useQueries";

const SKELETON_KEYS = ["sk-0", "sk-1", "sk-2", "sk-3", "sk-4", "sk-5"];

function ProductCardItem({
  product,
  index,
}: { product: Product; index: number }) {
  const { addItem } = useCart();
  const mockImage = MOCK_PRODUCT_IMAGES[product.id];
  const inStock = Number(product.stock) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group bg-card rounded-lg overflow-hidden shadow-card product-card-hover border border-border/50"
    >
      <Link to="/product/$id" params={{ id: product.id }}>
        <div className="relative aspect-square overflow-hidden bg-secondary">
          {mockImage ? (
            <img
              src={mockImage}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : product.imageId ? (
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
              ${(Number(product.priceCents) / 100).toFixed(2)}
            </span>
            <Button
              size="sm"
              disabled={!inStock}
              data-ocid="product.add_to_cart_button"
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={(e) => {
                e.preventDefault();
                addItem(product);
                toast.success(`${product.name} added to cart`);
              }}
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

export default function Home() {
  const { data: products, isLoading } = useActiveProducts();
  const displayProducts =
    products && products.length > 0 ? products : isLoading ? [] : MOCK_PRODUCTS;

  return (
    <main>
      <section className="relative overflow-hidden grain-overlay">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-banner.dim_1400x600.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-foreground/50" />
        <div className="relative container max-w-7xl mx-auto px-4 py-24 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-xl"
          >
            <Badge className="mb-4 bg-accent/20 text-accent border-accent/30 text-xs uppercase tracking-widest">
              New Collection
            </Badge>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-[1.1] mb-6">
              Curated Objects
              <br />
              <em className="italic font-normal text-accent">Worth Keeping</em>
            </h1>
            <p className="text-white/70 text-lg mb-8 leading-relaxed">
              Thoughtfully sourced goods for those who appreciate quality over
              quantity.
            </p>
            <div className="flex gap-3">
              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                onClick={() =>
                  document
                    .getElementById("products")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                data-ocid="hero.primary_button"
              >
                <ShoppingBag className="w-5 h-5" /> Shop Now
              </Button>
              <Link to="/orders">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 gap-2"
                  data-ocid="hero.secondary_button"
                >
                  My Orders <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="products" className="container max-w-7xl mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-2">
              Catalogue
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Featured Products
            </h2>
          </div>
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            data-ocid="products.loading_state"
          >
            {SKELETON_KEYS.map((k) => (
              <div
                key={k}
                className="bg-card rounded-lg overflow-hidden border border-border/50"
              >
                <Skeleton className="aspect-square w-full" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="text-center py-20" data-ocid="products.empty_state">
            <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">
              No products yet
            </h3>
            <p className="text-muted-foreground">
              Check back soon for new arrivals.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProducts.map((product, i) => (
              <ProductCardItem key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
