import Image from "next/image";
import Link from "next/link";
import CartButtons from "@/components/CartButtons";

export interface CardVariant {
  id: string;
  size: string;
  /** Selling price (after discount). */
  price: number;
  /** Original list price, present only when the variant is discounted. */
  mrp?: number;
  stock: number;
}

export interface CardProduct {
  id: string;
  name: string;
  slug: string;
  images: string[];
  variants: CardVariant[];
}

/** Derives total stock, price range and size label from a product's variants. */
function summarize(product: CardProduct, weight: string = "all") {
  const stock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const matching =
    weight === "all"
      ? product.variants
      : product.variants.filter((v) => v.size === weight);
  const list = matching.length > 0 ? matching : product.variants;
  const prices = list.map((v) => v.price);
  const lo = prices.length ? Math.min(...prices) : 0;
  const hi = prices.length ? Math.max(...prices) : 0;
  const priceLabel = lo === hi ? `৳${lo}` : `৳${lo} - ৳${hi}`;
  // Strike-through original price only when there is a single, discounted price.
  const cheapest = list.reduce((a, b) => (b.price < a.price ? b : a), list[0]);
  const mrp =
    lo === hi && cheapest?.mrp && cheapest.mrp > cheapest.price
      ? cheapest.mrp
      : null;
  const sizes = list.map((v) => v.size);
  const sizeLabel =
    sizes.length <= 2 ? sizes.join(" / ") : `${sizes.length} sizes`;
  // Biggest percentage off across the shown sizes, e.g. 10 or 15.
  const discountPct = Math.max(
    0,
    ...list.map((v) =>
      v.mrp && v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0,
    ),
  );
  return { stock, priceLabel, sizeLabel, mrp, discountPct };
}

/** Green-gold badge pinned to the image's top-left corner. */
function DiscountBadge({ pct, lowered = false }: { pct: number; lowered?: boolean }) {
  if (pct <= 0) return null;
  return (
    <span
      className={`absolute left-2.5 z-10 rounded-full bg-[#C0392B] px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm sm:text-xs ${
        lowered ? "top-10 sm:top-11" : "top-2.5"
      }`}
    >
      {pct}% OFF
    </span>
  );
}

/**
 * NEW product card (used in every grid except desktop "Top Selling").
 *  - desktop: full-bleed image, name, price + green "Buy Now" button
 *  - mobile : contained image on white, centred name, price + round "+"
 */
export function ProductCard({
  product,
  weight = "all",
  rank,
}: {
  product: CardProduct;
  /** Which size's price to show — "all" shows the full price range. */
  weight?: string;
  /** Small #N badge (mobile top-selling grid). */
  rank?: number;
}) {
  const { stock, priceLabel, sizeLabel, mrp, discountPct } = summarize(
    product,
    weight,
  );
  const soldOut = stock <= 0;
  const lowStock = !soldOut && stock <= 5;

  return (
    <div
      data-product-card
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white border border-[#0E3A24]/[0.04] shadow-[0_2px_14px_rgba(14,58,36,0.06)] transition-all duration-300 md:hover:-translate-y-0.5 md:hover:shadow-[0_12px_32px_rgba(14,58,36,0.14)]"
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative block w-full aspect-square overflow-hidden bg-white"
      >
        {product.images.length > 0 ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-contain p-3 md:object-cover md:p-0 transition-transform duration-500 group-hover:scale-105 ${
              soldOut ? "opacity-50" : ""
            }`}
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-xs text-[#0E3A24]/30 font-bold uppercase tracking-wider">
            No Image
          </span>
        )}

        <DiscountBadge pct={discountPct} />

        {soldOut && (
          <span
            className={`absolute left-2.5 z-10 bg-red-600 text-white font-extrabold text-[10px] sm:text-xs px-2.5 py-1 rounded-full shadow-sm ${
              discountPct > 0 ? "top-10 sm:top-11" : "top-2.5"
            }`}
          >
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 md:p-5">
        <Link href={`/products/${product.slug}`}>
          <h3 className=" md:text-left font-normal text-[#0E3A24] text-[13px] md:text-base leading-snug line-clamp-2 min-h-[2.5rem] md:min-h-[2.75rem] group-hover:text-[#3B7A42] transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5  text-[11px] font-medium text-[#0E3A24]/50 md:hidden">
          {sizeLabel}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3 md:pt-4">
          <span className="font-extrabold text-[#6C4E31] text-sm md:text-lg whitespace-nowrap">
            {priceLabel}
            {mrp ? (
              <s className="ml-1.5 text-[11px] font-normal text-[#0E3A24]/40">
                ৳{mrp}
              </s>
            ) : null}
          </span>
          {soldOut ? (
            <span className="shrink-0 rounded-xl bg-[#0E3A24]/10 px-3 h-9 md:h-10 flex items-center text-[11px] md:text-sm font-bold text-[#0E3A24]/50">
              Sold out
            </span>
          ) : (
            <CartButtons
              variant="card"
              productId={product.id}
              productName={product.name}
              variants={product.variants}
              image={product.images?.[0] ?? "/placeholder.png"}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * The ORIGINAL card, kept only for the desktop "Top Selling Products"
 * section (that section was asked to stay unchanged).
 */
export function ClassicProductCard({
  product,
  rank,
}: {
  product: CardProduct;
  rank: number;
}) {
  const { priceLabel, sizeLabel, mrp, discountPct } = summarize(product);
  return (
    <div
      data-product-card
      className="group rounded-2xl bg-white shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden relative border-2 border-green-800/40 h-full"
    >
      <Link
        href={`/products/${product.slug}`}
        className="w-full aspect-square bg-[#F9F8F3] relative overflow-hidden flex items-center justify-center p-4"
      >
        {product.images && product.images.length > 0 ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 33vw, 25vw"
            className="object-contain transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="text-sm text-[#0E3A24]/30 font-bold uppercase tracking-wider">
            No Image
          </span>
        )}
        <DiscountBadge pct={discountPct} />
      </Link>
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between gap-2 sm:gap-4">
        <div className="space-y-1">
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-normal text-[#0E3A24] text-sm sm:text-base line-clamp-2 min-h-[40px] leading-tight hover:text-[#3B7A42] transition-colors">
              {product.name}
            </h3>
          </Link>
        </div>
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 border-t border-[#F9F8F3] pt-2">
            <span className="text-sm text-[#0E3A24]/50 font-bold">
              {sizeLabel}
            </span>
            <span className="text-[#6C4E31] font-extrabold text-sm sm:text-lg">
              {priceLabel}
              {mrp ? (
                <s className="ml-1.5 text-[11px] font-normal text-[#0E3A24]/40">
                  ৳{mrp}
                </s>
              ) : null}
            </span>
          </div>
          <CartButtons
            productId={product.id}
            productName={product.name}
            variants={product.variants}
            image={product.images?.[0] ?? "/placeholder.png"}
          />
        </div>
      </div>
    </div>
  );
}
