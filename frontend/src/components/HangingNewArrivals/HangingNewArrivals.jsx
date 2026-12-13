import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { gsap } from "gsap";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { resolveMotoMediaUrl } from "../../utils/resolveMotoMediaUrl";
import ProductQuickView from "./ProductQuickView";
import "./HangingNewArrivals.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const PRODUCT_FETCH_LIMIT = 25;
const AUTOPLAY_DELAY = 3000;
const SECTION_TAGLINE = "Premium Sportswear";

/* ------------------------------------------------------------------ */
/* Photo ke corners se background colour nikalta hai, taake card ka    */
/* matte photo se seamless mil jaye. CORS na ho to neutral colour.     */
/* ------------------------------------------------------------------ */
const bgCache = new Map();

const sampleBackground = (src) => {
  if (!src) return Promise.resolve(null);
  if (bgCache.has(src)) return bgCache.get(src);

  const task = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = () => resolve(null);
    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);

        const corners = [
          [1, 1],
          [size - 2, 1],
          [1, size - 2],
          [size - 2, size - 2],
        ]
          .map(([x, y]) => ctx.getImageData(x, y, 1, 1).data)
          .filter((px) => px[3] > 200);

        if (corners.length < 3) {
          resolve(null);
          return;
        }

        const avg = [0, 1, 2].map(
          (c) => corners.reduce((sum, px) => sum + px[c], 0) / corners.length,
        );

        // Corners alag-alag rang ke hon to background uniform nahi hai
        const uniform = corners.every((px) =>
          [0, 1, 2].every((c) => Math.abs(px[c] - avg[c]) <= 28),
        );

        resolve(
          uniform
            ? `rgb(${avg.map((v) => Math.round(v)).join(" ")})`
            : null,
        );
      } catch {
        resolve(null);
      }
    };
    img.src = src;
  });

  bgCache.set(src, task);
  return task;
};

/* Ek hanging card */
const RailCard = ({ src, alt, tag }) => {
  const [bg, setBg] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setBg(null);
    sampleBackground(src).then((color) => {
      if (!cancelled) setBg(color);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <span className="rail__piece">
      <span className="rail__sway">
        <span className="rail__wire rail__wire--left" aria-hidden="true" />
        <span className="rail__wire rail__wire--right" aria-hidden="true" />
        <span
          className={`rail__card${bg ? "" : " is-fallback"}`}
          style={bg ? { "--card-bg": bg } : undefined}
        >
          <img src={src} alt={alt} loading="lazy" draggable="false" />
          {tag && (
            <span className={`rail__tag rail__tag--${tag.tone}`}>
              {tag.text}
            </span>
          )}
        </span>
      </span>
    </span>
  );
};

/* ------------------------------------------------------------------ */

// Kam cards = bare cards
const getVisibleCount = () => {
  const width = window.innerWidth;
  if (width <= 600) return 2;
  if (width <= 1024) return 4;
  if (width <= 1480) return 6;
  return 7;
};

// Curve (jhool) kitni gehri ho, px mein
const getCurveDepth = (count) => {
  if (count <= 2) return 26;
  if (count <= 4) return 44;
  if (count <= 6) return 58;
  return 70;
};

const getImageSource = (image) => {
  if (typeof image === "string") return resolveMotoMediaUrl(image);
  if (image && typeof image.url === "string") {
    return resolveMotoMediaUrl(image.url);
  }
  return "";
};

const getProductImage = (product) => getImageSource(product?.images?.main);

const getCategoryName = (product) => {
  if (typeof product?.category === "string") return product.category;
  return product?.category?.name || product?.parentCategory || "";
};

const isClothingProduct = (product) => {
  const productText = `${getCategoryName(product)} ${product?.parentCategory || ""} ${product?.title || ""}`;
  const clothingPattern =
    /\b(apparel|clothes|clothing|sportswear|sportwear|wear|jackets?|jerseys?|hoodies?|sweatshirts?|tracksuits?|t[\s-]?shirts?|shirts?|polo|coats?|windbreakers?|pants?|trousers?|shorts?|vests?|suits?|uniforms?|leggings?|sweatpants?|base\s+layers?)\b/i;
  const nonClothingPattern =
    /\b(gloves?|footwear|boots?|shoes?|sneakers?|trainers?|cleats?|helmets?|pads?|protectors?|guards?|bags?|accessories|caps?|socks?|goggles?|balls?)\b/i;

  return clothingPattern.test(productText) && !nonClothingPattern.test(productText);
};

const getFormattedPrice = (product) => {
  const price = Number(product?.price);
  if (
    product?.price === null ||
    product?.price === undefined ||
    product.price === "" ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return "";
  }

  return `$${price.toFixed(price % 1 === 0 ? 0 : 2)}`;
};

/* Tag: discount > kam stock > naya product */
const getTag = (product) => {
  const price = Number(product?.price);
  const original = Number(
    product?.compareAtPrice ??
      product?.originalPrice ??
      product?.oldPrice ??
      product?.mrp,
  );
  if (Number.isFinite(price) && price > 0 && original > price) {
    return {
      text: `-${Math.round((1 - price / original) * 100)}%`,
      tone: "dark",
    };
  }

  const stock = Number(
    product?.stock ?? product?.countInStock ?? product?.quantity,
  );
  if (Number.isFinite(stock) && stock > 0 && stock <= 5) {
    return { text: `Only ${stock} left`, tone: "dark" };
  }

  const created = new Date(product?.createdAt).getTime();
  if (Number.isFinite(created) && Date.now() - created < 30 * 86400000) {
    return { text: "New", tone: "light" };
  }

  return null;
};

/* Har slide ko beech se doori ke hisaab se:
   --p (-1..1)  : ghoomne ki direction
   --d (0..2)   : fade / scale
   --drop (px)  : curve par neeche kitna latakna hai (beech mein sab se zyada) */
const applyProgress = (swiper, depth = 0) => {
  if (!swiper || !swiper.slides) return;
  const half = (swiper.params.slidesPerView || 1) / 2;
  swiper.slides.forEach((slide) => {
    const progress = slide.progress || 0;
    const p = Math.max(-1, Math.min(1, progress));
    const d = Math.min(2, Math.abs(progress));
    const u = Math.min(1.2, Math.abs(progress) / half);
    const drop = depth * (1 - u * u);
    slide.style.setProperty("--p", p.toFixed(3));
    slide.style.setProperty("--d", d.toFixed(3));
    slide.style.setProperty("--drop", `${drop.toFixed(1)}px`);
  });
};

const HangingNewArrivals = ({ catalog = "main" }) => {
  const isClothingCatalog = catalog === "clothing";
  const sectionRef = useRef(null);
  const swiperRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(getVisibleCount);
  const [activeSlide, setActiveSlide] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Products kam hon to repeat kar dete hain, taake rail kabhi khali na dikhe */
  const slides = useMemo(() => {
    if (products.length === 0) return [];
    const target = Math.ceil(visibleCount * 2 + 2);
    const copies =
      products.length < 3 || products.length >= target
        ? 1
        : Math.ceil(target / products.length);

    const list = [];
    for (let copy = 0; copy < copies; copy += 1) {
      products.forEach((product) => {
        list.push({ product, key: `${product._id}-${copy}` });
      });
    }
    return list;
  }, [products, visibleCount]);

  const canLoop = products.length >= 3;
  const curveDepth = getCurveDepth(visibleCount);

  const fetchProducts = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/${isClothingCatalog ? "clothingproducts" : "products"}`,
          {
            params: {
              page: 1,
              limit: PRODUCT_FETCH_LIMIT,
              ...(isClothingCatalog
                ? { sortBy: "newest" }
                : { sort: "newest" }),
            },
            signal,
          },
        );
        if (!Array.isArray(response.data?.products)) {
          throw new Error("The product service returned an unexpected response.");
        }

        const activeClothing = response.data.products.filter(
          (product) =>
            product?.isActive === true &&
            product?._id &&
            product?.slug &&
            getProductImage(product) &&
            isClothingProduct(product),
        );

        setProducts(activeClothing);
        setActiveSlide(0);
      } catch (requestError) {
        if (axios.isCancel(requestError)) return;
        setError(
          requestError.response?.data?.message ||
            "New arrivals could not be loaded. Please try again.",
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [isClothingCatalog],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts(controller.signal);
    return () => controller.abort();
  }, [fetchProducts]);

  useEffect(() => {
    const updateVisibleCount = () => setVisibleCount(getVisibleCount());
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  // Quick view khulne par autoplay pause, band hone par resume
  useEffect(() => {
    const autoplay = swiperRef.current?.autoplay;
    if (!autoplay) return;
    if (quickViewProduct) autoplay.stop();
    else autoplay.start();
  }, [quickViewProduct]);

  useLayoutEffect(() => {
    if (
      loading ||
      error ||
      products.length === 0 ||
      hasAnimatedRef.current ||
      prefersReducedMotion
    ) {
      return undefined;
    }

    const animationContext = gsap.context(() => {
      gsap.fromTo(
        ".rail__heading",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", clearProps: "all" },
      );
      gsap.fromTo(
        ".rail__stage",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay: 0.1,
          ease: "power3.out",
          clearProps: "all",
        },
      );
    }, sectionRef);

    hasAnimatedRef.current = true;
    return () => animationContext.revert();
  }, [error, loading, prefersReducedMotion, products.length]);

  const handleSlideChange = (swiper) => {
    setActiveSlide(swiper.realIndex);
  };

  // Beech wala click = quick view, side wala click = beech mein aa jaye
  const handleItemClick = (product, slideIndex) => {
    if (slideIndex === activeSlide) {
      setQuickViewProduct(product);
      return;
    }
    const swiper = swiperRef.current;
    if (!swiper) return;
    if (canLoop) swiper.slideToLoop(slideIndex);
    else swiper.slideTo(slideIndex);
  };

  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const activeProduct = slides[activeSlide]?.product || slides[0]?.product || null;
  const activePrice = activeProduct ? getFormattedPrice(activeProduct) : "";
  const activeCategory = activeProduct ? getCategoryName(activeProduct) : "";

  const barPath = `M0 4 Q500 ${4 + 2 * curveDepth} 1000 4`;
  const barShinePath = `M0 2.5 Q500 ${2.5 + 2 * curveDepth} 1000 2.5`;

  return (
    <section ref={sectionRef} className="rail" aria-labelledby="rail-title">
      <h2 id="rail-title" className="rail__heading">
        <span>New Collection</span>
        <i aria-hidden="true" />
        <span>{SECTION_TAGLINE}</span>
      </h2>

      {loading ? (
        <div className="rail__state" role="status" aria-live="polite">
          <span className="rail__loader" aria-hidden="true" />
          <span>Loading the latest arrivals...</span>
        </div>
      ) : error ? (
        <div className="rail__state rail__state--error">
          <p role="alert">{error}</p>
          <button
            className="rail__retry"
            type="button"
            onClick={() => fetchProducts()}
          >
            Try again
          </button>
        </div>
      ) : products.length === 0 ? (
        <p className="rail__state">
          There are no clothing arrivals to show right now.
        </p>
      ) : (
        <>
          <div className="rail__stage" style={{ "--curve": `${curveDepth}px` }}>
            {/* Jhooli hui (curved) rail */}
            <svg
              className="rail__bar"
              aria-hidden="true"
              viewBox={`0 0 1000 ${curveDepth + 8}`}
              preserveAspectRatio="none"
              style={{ height: curveDepth + 8 }}
            >
              <path d={barPath} className="rail__bar-shadow" />
              <path d={barPath} className="rail__bar-main" />
              <path d={barShinePath} className="rail__bar-shine" />
            </svg>

            <Swiper
              key={`${visibleCount}-${slides.length}`}
              className="rail__viewport"
              modules={[Autoplay]}
              centeredSlides
              slidesPerView={visibleCount}
              spaceBetween={0}
              speed={900}
              loop={canLoop}
              rewind={!canLoop}
              watchSlidesProgress
              autoplay={
                products.length > 1 && !prefersReducedMotion
                  ? {
                      delay: AUTOPLAY_DELAY,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }
                  : false
              }
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
                setActiveSlide(swiper.realIndex);
                requestAnimationFrame(() => applyProgress(swiper, curveDepth));
              }}
              onSetTranslate={(swiper) => applyProgress(swiper, curveDepth)}
              onResize={(swiper) => applyProgress(swiper, curveDepth)}
              onSlideChange={handleSlideChange}
              aria-label="New arrivals clothing rail"
            >
              {slides.map(({ product, key }, slideIndex) => (
                <SwiperSlide className="rail__slide" key={key}>
                  <div
                    className="rail__item"
                    role="button"
                    tabIndex={0}
                    aria-label={
                      slideIndex === activeSlide
                        ? `Open quick view for ${product.title}`
                        : `Show ${product.title}`
                    }
                    onClick={() => handleItemClick(product, slideIndex)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleItemClick(product, slideIndex);
                      }
                    }}
                  >
                    <RailCard
                      src={getProductImage(product)}
                      alt={product.title}
                      tag={getTag(product)}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          {activeProduct && (
            <div className="rail__meta" aria-live="polite">
              <div className="rail__info" key={activeProduct._id}>
                {activeCategory && (
                  <span className="rail__category">{activeCategory}</span>
                )}
                <h3 className="rail__name">{activeProduct.title}</h3>
                {activePrice && (
                  <span className="rail__price">{activePrice}</span>
                )}
              </div>

              <div className="rail__actions">
                <button
                  className="rail__arrow"
                  type="button"
                  aria-label="Previous arrival"
                  onClick={() => swiperRef.current?.slidePrev()}
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                </button>
                <Link
                  className="rail__cta"
                  to={isClothingCatalog ? "/clothing-shop" : "/shop"}
                >
                  Shop the Collection
                </Link>
                <button
                  className="rail__arrow"
                  type="button"
                  aria-label="Next arrival"
                  onClick={() => swiperRef.current?.slideNext()}
                >
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {quickViewProduct && (
        <ProductQuickView
          catalog={isClothingCatalog ? "clothing" : "main"}
          product={quickViewProduct}
          onClose={closeQuickView}
        />
      )}
    </section>
  );
};

export default HangingNewArrivals;