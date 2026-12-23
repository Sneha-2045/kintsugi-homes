type DiscountedPriceProps = {
  price: number;
  format: (amount: number) => string;
  className?: string;
  originalClassName?: string;
  discountedClassName?: string;
};

export function DiscountedPrice({
  price,
  format,
  className = "",
  discountedClassName = "text-lg font-bold text-primary-light",
}: DiscountedPriceProps) {
  if (!Number.isFinite(price) || price <= 0) return null;

  return (
    <div className={className}>
      <span className={discountedClassName}>{format(price)}</span>
    </div>
  );
}
