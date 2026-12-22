import StarRating from "./StarRating";

function ProductCard({ image, name, price, rating, inStock }) {
  return (
    <div className={`product-card ${!inStock ? "out-of-stock" : ""}`}>
      <div className="product-image-wrap">
        <img
          src={image}
          alt={name}
          className="product-image"
          style={{ filter: inStock ? "none" : "grayscale(100%)" }}
        />
        {!inStock && <span className="stock-badge">Out of Stock</span>}
      </div>

      <div className="product-body">
        <h3 className="product-name">{name}</h3>
        <StarRating rating={rating} />
        <p className="product-price">KES {price.toLocaleString("en-US")}</p>
        {inStock ? (
          <button className="btn btn-primary">Add to Cart</button>
        ) : (
          <button className="btn btn-disabled" disabled>
            Unavailable
          </button>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
