function PriceTag({ price, currency = "KES", discount }) {
  const formattedOriginal = `${currency} ${price.toLocaleString("en-US")}`;

  if (discount) {
    const discountedPrice = Math.round(price * (1 - discount / 100));
    const formattedDiscounted = `${currency} ${discountedPrice.toLocaleString("en-US")}`;
    return (
      <div className="price-tag">
        <span className="price-discounted">{formattedDiscounted}</span>
        <span className="price-original">{formattedOriginal}</span>
        <span className="price-badge">(-{discount}%)</span>
      </div>
    );
  }

  return (
    <div className="price-tag">
      <span className="price-regular">{formattedOriginal}</span>
    </div>
  );
}

export default PriceTag;
