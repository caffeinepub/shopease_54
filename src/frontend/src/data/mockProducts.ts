import type { Product } from "../backend";

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "mock-1",
    name: "Ceramic Botanica Vase",
    description:
      "Hand-thrown stoneware vase with a matte sage green glaze. Perfect for dried botanicals or single-stem arrangements.",
    category: "Home Decor",
    priceCents: 8900n,
    stock: 12n,
    isActive: true,
    imageId: undefined,
  },
  {
    id: "mock-2",
    name: "Forest Leather Tote",
    description:
      "Full-grain Italian leather tote in deep forest green. Brass hardware and a canvas interior pocket. Ages beautifully.",
    category: "Accessories",
    priceCents: 24500n,
    stock: 5n,
    isActive: true,
    imageId: undefined,
  },
  {
    id: "mock-3",
    name: "Amber & Cedar Candle",
    description:
      "100% soy wax candle with amber glass vessel. Hand-poured with cedar, sandalwood, and vanilla essential oils. 60-hour burn time.",
    category: "Home Fragrance",
    priceCents: 4200n,
    stock: 28n,
    isActive: true,
    imageId: undefined,
  },
  {
    id: "mock-4",
    name: "Cashmere Throw Blanket",
    description:
      "Ultra-soft Grade-A cashmere in forest green. Generous 140cm × 200cm size, finished with knotted fringe trim.",
    category: "Textiles",
    priceCents: 18500n,
    stock: 8n,
    isActive: true,
    imageId: undefined,
  },
  {
    id: "mock-5",
    name: "Verde Automatic Watch",
    description:
      "Swiss-made automatic movement with a forest green sunburst dial. Sapphire crystal, 100m water resistance, Milanese bracelet.",
    category: "Watches",
    priceCents: 48000n,
    stock: 3n,
    isActive: true,
    imageId: undefined,
  },
  {
    id: "mock-6",
    name: "Walnut Serving Board",
    description:
      "Hand-finished American black walnut with cast brass handle. A centrepiece for entertaining that gets better with age.",
    category: "Kitchen",
    priceCents: 7800n,
    stock: 15n,
    isActive: true,
    imageId: undefined,
  },
];

export const MOCK_PRODUCT_IMAGES: Record<string, string> = {
  "mock-1": "/assets/generated/product-vase.dim_600x600.jpg",
  "mock-2": "/assets/generated/product-bag.dim_600x600.jpg",
  "mock-3": "/assets/generated/product-candle.dim_600x600.jpg",
  "mock-4": "/assets/generated/product-blanket.dim_600x600.jpg",
  "mock-5": "/assets/generated/product-watch.dim_600x600.jpg",
  "mock-6": "/assets/generated/product-board.dim_600x600.jpg",
};
