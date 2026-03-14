import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  Loader2,
  Package,
  Pencil,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { OrderStatus, type Product } from "../backend";
import {
  useAddProduct,
  useAllProducts,
  useDeleteProduct,
  useIsAdmin,
  useIsStripeConfigured,
  useOrdersByStatus,
  useSetStripeConfiguration,
  useUpdateOrderStatus,
  useUpdateProduct,
} from "../hooks/useQueries";

const SKELETON_KEYS_4 = ["sk-0", "sk-1", "sk-2", "sk-3"];
const SKELETON_KEYS_3 = ["sk-0", "sk-1", "sk-2"];

const EMPTY_PRODUCT: Omit<Product, "id"> = {
  name: "",
  description: "",
  category: "",
  priceCents: 0n,
  stock: 0n,
  isActive: true,
  imageId: undefined,
};

function ProductDialog({
  trigger,
  initialProduct,
  onSave,
  isPending,
}: {
  trigger: React.ReactNode;
  initialProduct?: Product;
  onSave: (p: Product) => Promise<void>;
  isPending: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<Product, "id">>(
    initialProduct ? { ...initialProduct } : { ...EMPTY_PRODUCT },
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = initialProduct?.id ?? crypto.randomUUID();
    await onSave({ ...form, id });
    setOpen(false);
    setForm({ ...EMPTY_PRODUCT });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg" data-ocid="admin.product.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            {initialProduct ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Product Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ceramic Botanica Vase"
              required
              data-ocid="admin.product.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              rows={3}
              placeholder="Product description..."
              data-ocid="admin.product.textarea"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
                placeholder="Home Decor"
                required
                data-ocid="admin.product.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (USD)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={(Number(form.priceCents) / 100).toFixed(2)}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    priceCents: BigInt(
                      Math.round(Number.parseFloat(e.target.value) * 100),
                    ),
                  }))
                }
                placeholder="0.00"
                required
                data-ocid="admin.product.input"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                value={Number(form.stock)}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stock: BigInt(e.target.value) }))
                }
                required
                data-ocid="admin.product.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Active</Label>
              <div className="flex items-center h-9">
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(v) =>
                    setForm((f) => ({ ...f, isActive: v }))
                  }
                  data-ocid="admin.product.switch"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="admin.product.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-primary text-primary-foreground"
              data-ocid="admin.product.submit_button"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {initialProduct ? "Save Changes" : "Add Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProductsTab() {
  const { data: products, isLoading } = useAllProducts();
  const { mutateAsync: addProduct, isPending: addPending } = useAddProduct();
  const { mutateAsync: updateProduct, isPending: updatePending } =
    useUpdateProduct();
  const { mutateAsync: deleteProduct, isPending: deletePending } =
    useDeleteProduct();

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl font-bold">Products</h2>
        <ProductDialog
          trigger={
            <Button
              className="gap-2 bg-primary text-primary-foreground"
              data-ocid="admin.products.open_modal_button"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          }
          onSave={async (p) => {
            await addProduct(p);
            toast.success("Product added");
          }}
          isPending={addPending}
        />
      </div>
      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.products.loading_state">
          {SKELETON_KEYS_4.map((k) => (
            <Skeleton key={k} className="h-14 w-full" />
          ))}
        </div>
      ) : !products || products.length === 0 ? (
        <div
          className="text-center py-12 text-muted-foreground"
          data-ocid="admin.products.empty_state"
        >
          No products yet. Add your first product.
        </div>
      ) : (
        <div
          className="rounded-lg border border-border overflow-hidden"
          data-ocid="admin.products.table"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product, i) => (
                <TableRow
                  key={product.id}
                  data-ocid={`admin.products.row.${i + 1}`}
                >
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {product.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    ${(Number(product.priceCents) / 100).toFixed(2)}
                  </TableCell>
                  <TableCell>{Number(product.stock)}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        product.isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {product.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <ProductDialog
                        trigger={
                          <Button
                            variant="ghost"
                            size="icon"
                            data-ocid={`admin.products.edit_button.${i + 1}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        }
                        initialProduct={product}
                        onSave={async (p) => {
                          await updateProduct(p);
                          toast.success("Product updated");
                        }}
                        isPending={updatePending}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(product.id)}
                        disabled={deletePending}
                        data-ocid={`admin.products.delete_button.${i + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

const ALL_STATUSES: OrderStatus[] = [
  OrderStatus.pending,
  OrderStatus.paid,
  OrderStatus.shipped,
  OrderStatus.delivered,
  OrderStatus.cancelled,
];

function OrdersTab() {
  const { data: orders, isLoading } = useOrdersByStatus(OrderStatus.pending);
  const { mutateAsync: updateStatus, isPending } = useUpdateOrderStatus();

  const handleStatusChange = async (orderId: bigint, status: OrderStatus) => {
    try {
      await updateStatus({ orderId, status });
      toast.success("Order status updated");
    } catch {
      toast.error("Failed to update order status");
    }
  };

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-6">Orders</h2>
      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.orders.loading_state">
          {SKELETON_KEYS_3.map((k) => (
            <Skeleton key={k} className="h-14 w-full" />
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        <div
          className="text-center py-12 text-muted-foreground"
          data-ocid="admin.orders.empty_state"
        >
          No orders found.
        </div>
      ) : (
        <div
          className="rounded-lg border border-border overflow-hidden"
          data-ocid="admin.orders.table"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order, i) => (
                <TableRow
                  key={order.id.toString()}
                  data-ocid={`admin.orders.row.${i + 1}`}
                >
                  <TableCell className="font-mono text-xs">
                    #{order.id.toString()}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(
                      Number(order.createdAt) / 1_000_000,
                    ).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    ${(Number(order.totalAmount) / 100).toFixed(2)}
                  </TableCell>
                  <TableCell>{order.items.length}</TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onValueChange={(v) =>
                        handleStatusChange(order.id, v as OrderStatus)
                      }
                      disabled={isPending}
                    >
                      <SelectTrigger
                        className="w-32 h-8 text-xs"
                        data-ocid={`admin.orders.select.${i + 1}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ALL_STATUSES.map((s) => (
                          <SelectItem
                            key={s}
                            value={s}
                            className="text-xs capitalize"
                          >
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function SettingsTab() {
  const { data: isConfigured } = useIsStripeConfigured();
  const { mutateAsync: setConfig, isPending } = useSetStripeConfiguration();
  const [secretKey, setSecretKey] = useState("");
  const [countries, setCountries] = useState("US,CA,GB,AU");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setConfig({
        secretKey,
        allowedCountries: countries.split(",").map((c) => c.trim()),
      });
      toast.success("Stripe configuration saved");
      setSecretKey("");
    } catch {
      toast.error("Failed to save Stripe configuration");
    }
  };

  return (
    <div className="max-w-md">
      <h2 className="font-display text-xl font-bold mb-6">Stripe Settings</h2>
      <div className="mb-6 p-4 rounded-lg bg-secondary border border-border">
        <div className="flex items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${isConfigured ? "bg-primary" : "bg-muted-foreground"}`}
          />
          <span className="text-sm font-medium">
            Stripe: {isConfigured ? "Configured" : "Not configured"}
          </span>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="stripe-key">Stripe Secret Key</Label>
          <Input
            id="stripe-key"
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder="sk_live_..."
            required
            data-ocid="admin.settings.input"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="countries">Allowed Countries (comma-separated)</Label>
          <Input
            id="countries"
            value={countries}
            onChange={(e) => setCountries(e.target.value)}
            placeholder="US,CA,GB"
            data-ocid="admin.settings.input"
          />
        </div>
        <Button
          type="submit"
          disabled={isPending}
          className="bg-primary text-primary-foreground"
          data-ocid="admin.settings.submit_button"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Save Configuration
        </Button>
      </form>
    </div>
  );
}

export default function Admin() {
  const { data: isAdmin, isLoading } = useIsAdmin();

  if (isLoading) {
    return (
      <main
        className="container max-w-5xl mx-auto px-4 py-12"
        data-ocid="admin.loading_state"
      >
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main
        className="container max-w-2xl mx-auto px-4 py-20 text-center"
        data-ocid="admin.error_state"
      >
        <ShoppingBag className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold mb-3">Access Denied</h1>
        <p className="text-muted-foreground mb-6">
          You need admin privileges to access this page.
        </p>
        <Link to="/">
          <Button data-ocid="admin.primary_button">Go Home</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="container max-w-6xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-2">
            Management
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            Admin Dashboard
          </h1>
        </div>
        <Tabs defaultValue="products" data-ocid="admin.tab">
          <TabsList className="mb-8">
            <TabsTrigger
              value="products"
              className="gap-2"
              data-ocid="admin.products.tab"
            >
              <Package className="w-4 h-4" /> Products
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="gap-2"
              data-ocid="admin.orders.tab"
            >
              <ShoppingBag className="w-4 h-4" /> Orders
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="gap-2"
              data-ocid="admin.settings.tab"
            >
              <Settings className="w-4 h-4" /> Settings
            </TabsTrigger>
          </TabsList>
          <TabsContent value="products">
            <ProductsTab />
          </TabsContent>
          <TabsContent value="orders">
            <OrdersTab />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsTab />
          </TabsContent>
        </Tabs>
      </motion.div>
    </main>
  );
}
