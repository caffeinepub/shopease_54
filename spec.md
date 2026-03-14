# ShopEase - E-Commerce Store

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Public storefront with product listings grid
- Product detail page with image, description, price, and add-to-cart
- Shopping cart with quantity management and subtotal
- Checkout flow with Stripe payment integration
- Admin panel (login required) to add/edit/delete products and manage orders
- Product image uploads via blob storage
- Role-based access: admin vs. guest/buyer

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Select components: authorization, blob-storage, stripe
2. Generate Motoko backend with:
   - Product CRUD (id, name, description, price, imageId, stock, category)
   - Order management (cart -> checkout -> order record)
   - Admin role enforcement
3. Build frontend:
   - Homepage with featured products grid
   - Product detail page
   - Shopping cart sidebar/page
   - Checkout page (Stripe)
   - Admin dashboard: product manager, order viewer
   - Auth flow (login/logout)
