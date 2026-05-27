# CBU Campus Connect — Build Plan

A Facebook-Marketplace-meets-campus-social-network PWA for Copperbelt University, built on TanStack Start + Lovable Cloud.

## Design language
- **Style:** Clean, mobile-first, Facebook/Instagram-inspired card UI with generous whitespace
- **Palette:** Deep emerald primary (CBU green heritage) + warm sand neutrals + copper accents (Copperbelt nod)
- **Typography:** Inter for body, Sora for headings
- **Mobile-first** with a bottom tab bar; desktop gets a top nav

## Database schema (one migration)
- `profiles` — id (FK auth.users), display_name, avatar_url, bio, phone, campus, created_at
- `shops` — id, owner_id, slug, name, tagline, description, logo_url, cover_url, phone, whatsapp, location_text, lat, lng, created_at
- `products` — id, shop_id, name, category (enum: phones, clothes, shoes, gadgets, food, books, other), price, currency (ZMW), description, image_url, status, created_at
- `posts` — id, author_id, body, image_url, category (memes, sports, fashion, food, movies, general), created_at
- `post_likes`, `post_comments` — engagement
- `conversations` — id, buyer_id, seller_id, product_id, created_at
- `messages` — id, conversation_id, sender_id, body, created_at
- `user_roles` + `has_role()` security-definer fn (admin/user)
- RLS on every table; `service_role` + `authenticated` grants
- Triggers: auto-create profile on signup; `updated_at` maintenance
- Storage buckets: `avatars`, `shop-assets`, `product-images`, `post-media` (all public-read, auth-write)

## Routes (file-based, all under `src/routes/`)
- `index.tsx` — Home: featured shops, trending products, latest posts
- `marketplace.tsx` — Grid with category filters + search
- `shops.tsx` — All shops directory
- `shops.$slug.tsx` — Shop profile (header, products grid, contact)
- `products.$id.tsx` — Product detail + Contact Seller / Request Purchase
- `map.tsx` — Leaflet OSM map of shops with lat/lng
- `social.tsx` — Lifestyle feed (posts, likes, categories: memes/sports/fashion/food/movies)
- `study.tsx`, `tech-finance.tsx` — Section landings (curated cards + AdSense slot)
- `messages.tsx` + `messages.$conversationId.tsx` — Buyer↔seller chat (Realtime)
- `_authenticated/dashboard.tsx` — My shop, my listings, bulk CSV upload
- `_authenticated/shop/new.tsx` — Create shop
- `_authenticated/shop/products/new.tsx` — Single product form
- `_authenticated/shop/products/bulk.tsx` — CSV upload with preview
- `login.tsx`, `signup.tsx` — Email/password + Google
- Existing: `__root.tsx` updated with providers, header/footer, PWA meta

## Server functions (`src/lib/*.functions.ts`)
- `shops.functions.ts` — getFeaturedShops, getShopBySlug, createShop, updateShop
- `products.functions.ts` — listProducts (filter/search), getProduct, createProduct, bulkCreateProducts (CSV rows)
- `posts.functions.ts` — listPosts, createPost, likePost
- `messages.functions.ts` — listConversations, getMessages, sendMessage, startConversation

## PWA setup
- Install `vite-plugin-pwa` + `workbox-window`
- `vite.config.ts` plugin with manifest "Copperbelt Corner" / "CBU Corner", theme `#0f5132`
- Workbox: NetworkFirst HTML, CacheFirst images/fonts, SWR JS/CSS, `navigateFallbackDenylist: [/^\/api\//, /^\/~oauth/]`
- `src/lib/pwa.ts` — strict register guard (no iframes, no preview hosts, auto-unregister stale)
- Generated 192/512/apple-touch icons in `public/icons/`
- `<InstallPrompt />` — beforeinstallprompt + iOS instructions, 7-day dismiss, safe-area aware
- Manifest + icon links in `__root.tsx` head

## Components
- `Header` (desktop nav), `MobileTabBar` (Marketplace / Shops / Map / Social / Me)
- `ProductCard`, `ShopCard`, `PostCard`, `CategoryChips`, `SearchBar`
- `AdSlot` — placeholder for AdSense (with `ads.txt` in `public/`)
- `LeafletMap` (client-only)
- `BulkUploadForm` — CSV parse via PapaParse, preview table, batch insert
- `ContactSellerSheet` — WhatsApp deep-link + in-app message

## Auth
- Email/password + Google (via Lovable broker)
- `_authenticated` layout guards shop/product creation, messaging, dashboard

## AdSense considerations
- `public/ads.txt` placeholder
- `<AdSlot slot="..." />` zones reserved on Marketplace, Shop, Social, Section pages
- Layout reserves min-height to prevent CLS
- Real AdSense client ID set later by user via env var

## Out of scope this pass
- Payments (Stripe) — Contact Seller only
- Reviews/ratings
- Push notifications
- Admin moderation UI

## Risks / notes
- Service worker won't activate inside Lovable preview (intentional)
- Leaflet needs `'use client'`-style guard via dynamic import for SSR
- Google OAuth requires `configure_social_auth` in same turn
- Large file count this turn — favoring concise, focused components
