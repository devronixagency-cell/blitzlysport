import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, X } from "lucide-react";
import { useCart as useMainCart } from "../../context/CartContext";
import { useCart as useClothingCart } from "../../context/ClothingCartContext";
import { resolveMotoMediaUrl } from "../../utils/resolveMotoMediaUrl";
import "./ProductQuickView.css";

const getImageSource = (image) => {
  if (typeof image === "string") return resolveMotoMediaUrl(image);
  if (image && typeof image.url === "string") {
    return resolveMotoMediaUrl(image.url);
  }
  return "";
};

const ProductQuickView = ({ product, onClose, catalog = "main" }) => {
  const navigate = useNavigate();
  const { addToCart: addToMainCart } = useMainCart();
  const { addToCart: addToClothingCart } = useClothingCart();
  const isClothingCatalog = catalog === "clothing";
  const closeButtonRef = useRef(null);
  const closeTimerRef = useRef(null);
  const closeRequestRef = useRef(null);
  const closeCallbackRef = useRef(onClose);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    () =>
      product.sizes?.find(
        (sizeOption) =>
          typeof sizeOption === "object" && Number(sizeOption.stock) > 0,
      )?.size ||
      product.sizes?.find((sizeOption) => typeof sizeOption === "object")
        ?.size ||
      "",
  );
  const [selectedColor, setSelectedColor] = useState(
    () => {
      const firstColor = product.colors?.[0];
      return typeof firstColor === "string"
        ? firstColor
        : firstColor?.name || firstColor?.colorName || "";
    },
  );
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const [imageUnavailable, setImageUnavailable] = useState(false);

  const images = useMemo(() => {
    const sources = [
      product.images?.main,
      ...(Array.isArray(product.images?.gallery) ? product.images.gallery : []),
    ]
      .map(getImageSource)
      .filter(Boolean);

    return [...new Set(sources)];
  }, [product]);

  const sizes = useMemo(
    () =>
      (Array.isArray(product.sizes) ? product.sizes : [])
        .filter((option) => option && typeof option === "object")
        .map((option) => ({
          size: option.size,
          stock: Number(option.stock) || 0,
        }))
        .filter((option) => option.size),
    [product],
  );

  const colors = useMemo(
    () =>
      (Array.isArray(product.colors) ? product.colors : [])
        .map((color) =>
          typeof color === "string"
            ? { name: color }
            : {
                name: color?.name || color?.colorName || "",
                hexCode: color?.hexCode || color?.colorCode || "",
              },
        )
        .filter((color) => color.name),
    [product],
  );

  const selectedSizeOption = sizes.find(
    (sizeOption) => sizeOption.size === selectedSize,
  );
  const selectedStock = selectedSizeOption?.stock;
  const categoryName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name || product.parentCategory;
  const hasPrice =
    product.price !== null &&
    product.price !== undefined &&
    product.price !== "" &&
    Number.isFinite(Number(product.price));
  const currentPrice = hasPrice
    ? `$${Number(product.price).toFixed(2)}`
    : "";
  const comparePrice =
    hasPrice &&
    product.comparePrice !== null &&
    product.comparePrice !== undefined &&
    product.comparePrice !== "" &&
    Number.isFinite(Number(product.comparePrice)) &&
    Number(product.comparePrice) > Number(product.price)
      ? `$${Number(product.comparePrice).toFixed(2)}`
      : "";

  closeCallbackRef.current = onClose;

  const requestClose = useCallback(() => {
    if (closeTimerRef.current || isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeCallbackRef.current();
    }, 220);
  }, [isClosing]);

  closeRequestRef.current = requestClose;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeRequestRef.current?.();
    };

    document.addEventListener("keydown", handleKeyDown);
    const focusFrame = window.requestAnimationFrame(() =>
      closeButtonRef.current?.focus(),
    );

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.cancelAnimationFrame(focusFrame);
      window.clearTimeout(closeTimerRef.current);
      previousFocus?.focus?.();
    };
  }, []);

  const changeImage = (index) => {
    setActiveImageIndex(index);
    setImageUnavailable(false);
  };

  const handleQuantityChange = (nextQuantity) => {
    setQuantity(
      Math.max(
        1,
        selectedStock > 0 ? Math.min(nextQuantity, selectedStock) : nextQuantity,
      ),
    );
    setFeedback("");
  };

  const handleAddToCart = async () => {
    if (isClothingCatalog && (!selectedSize || !selectedColor)) {
      setFeedback("Choose an available size and color to add this item.");
      return;
    }

    if (sizes.length > 0 && !selectedSize) {
      setFeedback("Choose an available size to continue.");
      return;
    }

    if (selectedSizeOption && selectedSizeOption.stock < quantity) {
      setFeedback(
        `Only ${selectedSizeOption.stock} available in size ${selectedSize}.`,
      );
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      setFeedback("Choose a color to continue.");
      return;
    }

    setAddingToCart(true);
    setFeedback("");

    try {
      const result = isClothingCatalog
        ? await addToClothingCart(
            product._id,
            quantity,
            selectedSize || null,
            selectedColor || null,
            Number(product.price) || 0,
          )
        : await addToMainCart(
            product._id,
            quantity,
            selectedSize || null,
            selectedColor || null,
          );

      if (result?.success) {
        setFeedback("Added to your cart.");
      } else {
        setFeedback(
          result?.message || "Unable to add this product to your cart.",
        );
      }
    } catch (requestError) {
      setFeedback(
        requestError.message || "Unable to add this product to your cart.",
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const handleViewDetails = () => {
    requestClose();
    navigate(
      isClothingCatalog
        ? `/clothing-product/${product.slug || product._id}`
        : `/product/${product.slug}`,
    );
  };

  const addButtonDisabled =
    addingToCart ||
    (sizes.length > 0 && (!selectedSizeOption || selectedStock < 1)) ||
    (selectedStock !== undefined && selectedStock < quantity);

  return (
    <div
      className={`hanging-quick-view${isClosing ? " is-closing" : ""}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <section
        className="hanging-quick-view__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hanging-quick-view-title"
      >
        <button
          ref={closeButtonRef}
          className="hanging-quick-view__close"
          type="button"
          aria-label="Close product details"
          onClick={requestClose}
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="hanging-quick-view__gallery">
          <div className="hanging-quick-view__main-image">
            {images[activeImageIndex] && !imageUnavailable ? (
              <img
                key={images[activeImageIndex]}
                src={images[activeImageIndex]}
                alt={product.title}
                onError={() => setImageUnavailable(true)}
              />
            ) : (
              <span className="hanging-quick-view__image-message">
                Product image unavailable
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div
              className="hanging-quick-view__thumbnails"
              aria-label="Product image gallery"
            >
              {images.map((image, index) => (
                <button
                  className={`hanging-quick-view__thumbnail${index === activeImageIndex ? " is-active" : ""}`}
                  type="button"
                  key={image}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={index === activeImageIndex}
                  onClick={() => changeImage(index)}
                >
                  <img src={image} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hanging-quick-view__details">
          <div className="hanging-quick-view__details-scroll">
            {categoryName && (
              <p className="hanging-quick-view__category">{categoryName}</p>
            )}
            <h2 id="hanging-quick-view-title">{product.title}</h2>

            {currentPrice && (
              <div className="hanging-quick-view__price">
                <span>{currentPrice}</span>
                {comparePrice && (
                  <del aria-label={`Previous price ${comparePrice}`}>
                    {comparePrice}
                  </del>
                )}
              </div>
            )}

            {product.description && (
              <p className="hanging-quick-view__description">
                {product.description}
              </p>
            )}

            {product.specifications?.material && (
              <dl className="hanging-quick-view__specifications">
                <div>
                  <dt>Material</dt>
                  <dd>{product.specifications.material}</dd>
                </div>
              </dl>
            )}

            {sizes.length > 0 && (
              <fieldset className="hanging-quick-view__option-group">
                <legend>Size</legend>
                <div className="hanging-quick-view__size-options">
                  {sizes.map((sizeOption) => (
                    <button
                      className={`hanging-quick-view__size${selectedSize === sizeOption.size ? " is-selected" : ""}`}
                      type="button"
                      key={sizeOption.size}
                      disabled={sizeOption.stock < 1}
                      aria-pressed={selectedSize === sizeOption.size}
                      onClick={() => {
                        setSelectedSize(sizeOption.size);
                        setQuantity(1);
                        setFeedback("");
                      }}
                    >
                      {sizeOption.size}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {colors.length > 0 && (
              <fieldset className="hanging-quick-view__option-group">
                <legend>
                  Color{selectedColor ? ` · ${selectedColor}` : ""}
                </legend>
                <div className="hanging-quick-view__color-options">
                  {colors.map((color) => (
                    <button
                      className={`hanging-quick-view__color${selectedColor === color.name ? " is-selected" : ""}`}
                      type="button"
                      key={color.name}
                      aria-label={color.name}
                      aria-pressed={selectedColor === color.name}
                      onClick={() => {
                        setSelectedColor(color.name);
                        setFeedback("");
                      }}
                    >
                      {color.hexCode && (
                        <span
                          className="hanging-quick-view__swatch"
                          style={{ backgroundColor: color.hexCode }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{color.name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {(selectedSizeOption || sizes.length > 0) && (
              <p className="hanging-quick-view__stock">
                {selectedSizeOption
                  ? selectedStock > 0
                    ? `${selectedStock} available in size ${selectedSize}`
                    : `Size ${selectedSize} is out of stock`
                  : "Select a size to check availability"}
              </p>
            )}

            <div className="hanging-quick-view__purchase">
              <div className="hanging-quick-view__quantity" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1}
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={selectedStock !== undefined && quantity >= selectedStock}
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
              <button
                className="hanging-quick-view__add"
                type="button"
                onClick={handleAddToCart}
                disabled={addButtonDisabled}
              >
                {addingToCart
                  ? "Adding..."
                  : selectedStock === 0 && sizes.length > 0
                    ? "Out of stock"
                    : "Add to cart"}
              </button>
            </div>

            {feedback && (
              <p
                className={`hanging-quick-view__feedback${feedback.startsWith("Added") ? " is-success" : " is-error"}`}
                role="status"
                aria-live="polite"
              >
                {feedback}
              </p>
            )}

            <button
              className="hanging-quick-view__details-link"
              type="button"
              onClick={handleViewDetails}
            >
              View full details
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductQuickView;
