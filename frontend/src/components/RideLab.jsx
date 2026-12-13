import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { ArrowRight, Check, LoaderCircle, Package, Sparkles } from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../context/CartContext";
import { getProductImageUrl } from "../utils/whatsappOrder";
import "./RideLab.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const RIDE_STYLES = [
  { id: "street", label: "Street & road", keywords: ["street", "on-road", "on road", "urban", "city", "commute"] },
  { id: "offroad", label: "Off-road", keywords: ["motocross", "off-road", "off road", "dirt", "enduro", "mx"] },
  { id: "track", label: "Track & racing", keywords: ["race", "racing", "track", "motogp", "circuit"] },
  { id: "touring", label: "Touring", keywords: ["touring", "adventure", "travel", "long-distance", "long distance"] },
];

const CONDITIONS = [
  { id: "warm", label: "Warm & dry", keywords: ["warm weather", "dry weather", "summer", "ventilated"] },
  { id: "hot", label: "Hot & humid", keywords: ["hot weather", "humid", "mesh", "breathable", "airflow", "perforated"] },
  { id: "cold", label: "Cold weather", keywords: ["winter", "thermal", "insulated", "cold-weather", "cold weather", "windproof"] },
  { id: "wet", label: "Wet weather", keywords: ["waterproof", "water-resistant", "rain", "weatherproof", "sealed seams"] },
  { id: "allseason", label: "All-season", keywords: ["all-season", "all season", "removable liner", "adjustable ventilation", "layering", "versatile"] },
];

const PRIORITIES = [
  { id: "protection", label: "Protection", keywords: ["protective", "protection", "armor", "armour", "reinforced", "guard", "impact", "safety", "ce-rated"] },
  { id: "comfort", label: "Comfort", keywords: ["comfort", "comfortable", "lightweight", "flexible", "breathable"] },
  { id: "performance", label: "Performance", keywords: ["performance", "racing", "race", "sport", "professional", "track-focused"] },
  { id: "durability", label: "Durability", keywords: ["durable", "abrasion-resistant", "abrasion resistant", "heavy-duty", "heavy duty", "long-lasting", "sturdy", "wear-resistant"] },
  { id: "visibility", label: "Night visibility", keywords: ["reflective", "hi-vis", "high-visibility", "high visibility", "night riding", "visibility"] },
];

const normalizeCategories = (categoryGroups) =>
  Object.entries(categoryGroups || {}).flatMap(([parentCategory, items]) =>
    Array.isArray(items)
      ? items.map((category) => ({
          id: String(category._id),
          name: category.name,
          parentCategory: category.parentCategory || parentCategory,
        }))
      : [],
  );

const getProductCategoryId = (product) =>
  product.category && typeof product.category === "object"
    ? String(product.category._id || product.category.id || "")
    : String(product.category || "");

const normalizeCategoryName = (name) =>
  String(name || "").trim().toLowerCase().replace(/[\s_-]+/g, " ");

const productMatchesCategory = (product, category) => {
  if (!category) return true;
  const categoryId = getProductCategoryId(product);
  const productCategoryName =
    typeof product.category === "object"
      ? product.category.name || product.productCategory
      : product.productCategory;

  return (
    categoryId === category.id ||
    normalizeCategoryName(productCategoryName) === normalizeCategoryName(category.name)
  );
};

const getProductText = (product) =>
  [
    product.title,
    product.description,
    product.parentCategory,
    product.category?.name,
    product.productCategory,
    ...(product.tags || []),
    ...(product.features || []),
    product.specifications?.material,
    product.specifications?.brand,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

const hasAnyKeyword = (text, keywords) => {
  const normalizedText = text.replace(/[^a-z0-9]+/g, " ").trim();
  return keywords.some((keyword) => {
    const normalizedKeyword = keyword.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    return ` ${normalizedText} `.includes(` ${normalizedKeyword} `);
  });
};

const isAvailable = (product) =>
  !product.sizes?.length ||
  product.sizes.some((size) => Number(size.stock) > 0);

const getRecommendations = (products, profile) => {
  const rideStyle = RIDE_STYLES.find((item) => item.id === profile.rideStyle);
  const condition = CONDITIONS.find((item) => item.id === profile.condition);
  const priority = PRIORITIES.find((item) => item.id === profile.priority);
  const rankedProducts = products
    .filter(isAvailable)
    .filter(
      (product) =>
        !profile.categoryId ||
        productMatchesCategory(
          product,
          { id: profile.categoryId, name: profile.categoryName },
        ),
    )
    .map((product) => {
      const text = getProductText(product);
      const matchReasons = [];
      let score = 0;

      if (rideStyle && hasAnyKeyword(text, rideStyle.keywords)) {
        score += 5;
        matchReasons.push(rideStyle.label);
      }
      if (condition && hasAnyKeyword(text, condition.keywords)) {
        score += 4;
        matchReasons.push(condition.label);
      }
      if (priority && hasAnyKeyword(text, priority.keywords)) {
        score += 3;
        matchReasons.push(priority.label);
      }

      return { product, matchReasons, score };
    })
    .filter((match) => match.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (Number(b.product.rating?.average) || 0) -
          (Number(a.product.rating?.average) || 0),
    );

  const recommendations = [];
  const selectedIds = new Set();
  const selectedCategories = new Set();

  rankedProducts.forEach(({ product, matchReasons }) => {
    if (recommendations.length >= 4 || selectedIds.has(product._id)) return;

    const categoryName =
      product.category?.name || product.productCategory || product.parentCategory;
    const categoryKey = normalizeCategoryName(categoryName);
    if (
      !profile.categoryId &&
      categoryKey &&
      selectedCategories.has(categoryKey)
    ) {
      return;
    }

    selectedIds.add(product._id);
    if (categoryKey) selectedCategories.add(categoryKey);
    recommendations.push({ ...product, matchReasons });
  });

  return recommendations;
};

const RideLab = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState({
    rideStyle: "offroad",
    categoryId: "",
    condition: "warm",
    priority: "protection",
  });
  const [recommendations, setRecommendations] = useState([]);
  const [addedProductIds, setAddedProductIds] = useState([]);
  const [imageErrorIds, setImageErrorIds] = useState([]);
  const [addingProductId, setAddingProductId] = useState("");
  const [addingSetup, setAddingSetup] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/products?page=1&limit=200&sort=newest`),
        axios.get(`${API_BASE_URL}/api/categories`),
      ]);
      if (!productsResponse.data?.success || !Array.isArray(productsResponse.data.products)) {
        throw new Error(productsResponse.data?.message || "Product catalog is unavailable.");
      }
      const loadedProducts = productsResponse.data.products;
      const loadedCategories = normalizeCategories(categoriesResponse.data?.categories);
      setProducts(loadedProducts);
      setCategories(loadedCategories);
    } catch (requestError) {
      console.error("Ride Lab could not load products:", requestError);
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load products for your setup.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const selectedLabels = useMemo(
    () => ({
      rideStyle: RIDE_STYLES.find((item) => item.id === profile.rideStyle)?.label,
      category:
        categories.find((item) => item.id === profile.categoryId)?.name ||
        "All gear",
      condition: CONDITIONS.find((item) => item.id === profile.condition)?.label,
      priority: PRIORITIES.find((item) => item.id === profile.priority)?.label,
    }),
    [categories, profile],
  );
  const selectedCategory = categories.find((item) => item.id === profile.categoryId);
  const updateProfile = (key, value) => {
    setProfile((current) => ({ ...current, [key]: value }));
    setRecommendations([]);
    setAddedProductIds([]);
    setError("");
  };

  const getCategoryProductCount = (categoryId) =>
    products.filter((product) =>
      productMatchesCategory(product, categories.find((item) => item.id === categoryId)),
    ).length;

  const buildSetup = () => {
    const nextRecommendations = getRecommendations(products, {
      ...profile,
      categoryName: selectedCategory?.name,
    });
    setRecommendations(nextRecommendations);
    setAddedProductIds([]);
    setImageErrorIds([]);

    if (!nextRecommendations.length) {
      const availableProducts = products
        .filter(isAvailable)
        .filter((product) => productMatchesCategory(product, selectedCategory));
      setError(
        !availableProducts.length && selectedCategory
          ? `No in-stock products are available in ${selectedCategory.name} yet. Try another category or check back soon.`
          : availableProducts.length
            ? "No products match these exact ride preferences yet. Try changing a choice or selecting All gear."
            : "There are no in-stock products available to build this setup yet.",
      );
      return;
    }

    setError("");
  };

  const addProduct = async (product) => {
    const size = product.sizes?.find((item) => Number(item.stock) > 0)?.size || null;
    const color = product.colors?.[0]?.name || null;
    const result = await addToCart(product._id, 1, size, color);

    if (!result.success) {
      throw new Error(result.message || `Unable to add ${product.title}.`);
    }

    setAddedProductIds((current) =>
      current.includes(product._id) ? current : [...current, product._id],
    );
  };

  const handleAddProduct = async (product) => {
    setAddingProductId(product._id);
    setError("");
    try {
      await addProduct(product);
      toast.success(`${product.title} added to your inquiry cart.`);
    } catch (addError) {
      console.error("Ride Lab product could not be added:", addError);
      setError(addError.message || "Unable to add this product.");
    } finally {
      setAddingProductId("");
    }
  };

  const handleAddSetup = async () => {
    const productsToAdd = recommendations.filter(
      (product) => !addedProductIds.includes(product._id),
    );
    if (!productsToAdd.length) {
      toast.info("Your complete setup is already in the inquiry cart.");
      return;
    }

    setAddingSetup(true);
    setError("");
    const failedProducts = [];

    try {
      for (const product of productsToAdd) {
        try {
          await addProduct(product);
        } catch (addError) {
          failedProducts.push(`${product.title}: ${addError.message}`);
        }
      }

      if (failedProducts.length) {
        const message = `Some products could not be added: ${failedProducts.join("; ")}`;
        setError(message);
        toast.error("Some setup items could not be added. Check the message on the page.");
      } else {
        toast.success("Your gear setup is in the inquiry cart. Use the bottom bar when ready.");
      }
    } finally {
      setAddingSetup(false);
    }
  };

  return (
    <section className="ride-lab-section" id="ride-lab">
      <div className="ride-lab-shell">
        <header className="ride-lab-header">
          <div className="ride-lab-heading-copy">
            <span className="ride-lab-eyebrow">
              <Sparkles size={14} />
              BLITZLY RIDE LAB
            </span>
            <h2>Build a setup that <span>rides like you.</span></h2>
            <p>
              Tell us how and where you ride. We&apos;ll match a gear setup from
              the live Blitzly catalog.
            </p>
          </div>
          <div className="ride-lab-live-badge">
            <span />
            SMART CATALOG MATCH
          </div>
        </header>

        <div className="ride-lab-builder">
          <div className="ride-lab-controls">
            <div className="ride-lab-step">
              <span className="ride-lab-step-number">01</span>
              <div>
                <h3>Where do you ride?</h3>
                <p>Choose your riding style.</p>
              </div>
            </div>
            <div className="ride-lab-choice-grid">
              {RIDE_STYLES.map((option) => (
                <button
                  className={`ride-lab-choice${profile.rideStyle === option.id ? " is-selected" : ""}`}
                  key={option.id}
                  type="button"
                  aria-pressed={profile.rideStyle === option.id}
                  onClick={() => updateProfile("rideStyle", option.id)}
                >
                  {option.label}
                  {profile.rideStyle === option.id && <Check size={15} />}
                </button>
              ))}
            </div>

            <div className="ride-lab-step">
              <span className="ride-lab-step-number">02</span>
              <div>
                <h3>What gear are you looking for?</h3>
                <p>Choose from Blitzly&apos;s current categories.</p>
              </div>
            </div>
            <div className="ride-lab-category-grid">
              <button
                className={`ride-lab-category${profile.categoryId === "" ? " is-selected" : ""}`}
                type="button"
                aria-pressed={profile.categoryId === ""}
                onClick={() => updateProfile("categoryId", "")}
              >
                <strong>All gear</strong>
                <span>Explore every category</span>
                <small>{products.length} products</small>
              </button>
              {categories.map((category) => (
                <button
                  className={`ride-lab-category${profile.categoryId === category.id ? " is-selected" : ""}`}
                  key={category.id}
                  type="button"
                  aria-pressed={profile.categoryId === category.id}
                  onClick={() => updateProfile("categoryId", category.id)}
                >
                  <strong>{category.name}</strong>
                  <span>{category.parentCategory}</span>
                  <small>{getCategoryProductCount(category.id)} products</small>
                </button>
              ))}
            </div>

            <div className="ride-lab-step">
              <span className="ride-lab-step-number">03</span>
              <div>
                <h3>What&apos;s the weather like?</h3>
                <p>We&apos;ll match products tagged for these conditions.</p>
              </div>
            </div>
            <div className="ride-lab-choice-row">
              {CONDITIONS.map((option) => (
                <button
                  className={`ride-lab-chip${profile.condition === option.id ? " is-selected" : ""}`}
                  key={option.id}
                  type="button"
                  aria-pressed={profile.condition === option.id}
                  onClick={() => updateProfile("condition", option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="ride-lab-step">
              <span className="ride-lab-step-number">04</span>
              <div>
                <h3>What matters most?</h3>
                <p>Choose the feature that matters most to you.</p>
              </div>
            </div>
            <div className="ride-lab-choice-row">
              {PRIORITIES.map((option) => (
                <button
                  className={`ride-lab-chip${profile.priority === option.id ? " is-selected" : ""}`}
                  key={option.id}
                  type="button"
                  aria-pressed={profile.priority === option.id}
                  onClick={() => updateProfile("priority", option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <button
              className="ride-lab-build-button"
              type="button"
              onClick={buildSetup}
              disabled={loading || products.length === 0}
              style={{
                backgroundColor: "#ed111d",
                color: "#fff",
                width: "100%",
                minHeight: "48px",
              }}
            >
              {loading ? (
                <>
                  <LoaderCircle className="ride-lab-spinner" size={17} />
                  Loading catalog
                </>
              ) : (
                <>
                  Build my setup <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="ride-lab-error" role="alert">
            <span>{error}</span>
            {products.length === 0 && !loading && (
              <button type="button" onClick={fetchProducts}>Retry</button>
            )}
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="ride-lab-results">
            <div className="ride-lab-results-heading">
              <div>
                <span className="ride-lab-results-kicker">
                  YOUR MATCHED GEAR · {selectedLabels.category.toUpperCase()}
                </span>
                <h3>
                  {recommendations.length} {recommendations.length === 1 ? "match" : "matches"} for{" "}
                  {selectedLabels.rideStyle.toLowerCase()} riding
                </h3>
              </div>
              <button
                className="ride-lab-add-all"
                type="button"
                onClick={handleAddSetup}
                disabled={addingSetup || addedProductIds.length === recommendations.length}
              >
                {addingSetup ? (
                  <><LoaderCircle className="ride-lab-spinner" size={16} /> Adding setup</>
                ) : addedProductIds.length === recommendations.length ? (
                  <><Check size={16} /> Setup added</>
                ) : (
                  <>Add full setup <ArrowRight size={16} /></>
                )}
              </button>
            </div>

            <div className="ride-lab-product-grid">
              {recommendations.map((product) => {
                const imageUrl = getProductImageUrl(product);
                const isAdded = addedProductIds.includes(product._id);
                const isAdding = addingProductId === product._id;

                return (
                  <article className="ride-lab-product-card" key={product._id}>
                    <div className="ride-lab-product-image">
                      {imageUrl && !imageErrorIds.includes(product._id) ? (
                        <img
                          src={imageUrl}
                          alt={product.title}
                          loading="lazy"
                          onError={() =>
                            setImageErrorIds((current) =>
                              current.includes(product._id) ? current : [...current, product._id],
                            )
                          }
                        />
                      ) : (
                        <Package size={30} />
                      )}
                      <span>{product.matchReasons[0]}</span>
                    </div>
                    <div className="ride-lab-product-info">
                      <h4>{product.title}</h4>
                      <span>
                        {product.category?.name || product.productCategory || product.parentCategory || "Riding gear"}
                      </span>
                      <div className="ride-lab-product-reasons">
                        {product.matchReasons.map((reason) => (
                          <span key={reason}><Check size={10} /> {reason}</span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddProduct(product)}
                        disabled={isAdded || isAdding || addingSetup}
                      >
                        {isAdded ? (
                          <><Check size={14} /> Added</>
                        ) : isAdding ? (
                          <><LoaderCircle className="ride-lab-spinner" size={14} /> Adding</>
                        ) : (
                          <>Add to inquiry cart <ArrowRight size={14} /></>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default RideLab;
