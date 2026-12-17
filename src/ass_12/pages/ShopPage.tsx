import React, { useState } from "react";
import { Title } from "../../components/Title";
import { Notice } from "../components/Notice";
import { ProductCard } from "../components/ProductCard";
import { Segmented } from "../components/Segmented";
import { formatCategory } from "../pricing";
import { itemAdded } from "../store/cartSlice";
import { categoryChanged, filtersReset, minRatingChanged, searchChanged, sortChanged } from "../store/preferencesSlice";
import { fetchProducts } from "../store/productsSlice";
import { selectCartItems, selectCategories, selectFilteredProducts } from "../store/selectors";
import { useAppDispatch, useAppSelector } from "../store/typed";
import type { MinRating, SortKey } from "../types";
import { block, field } from "../ui";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low" },
  { value: "price-desc", label: "Price: high" },
  { value: "rating", label: "Top rated" },
];

const ratingOptions: { value: MinRating; label: string }[] = [
  { value: 0, label: "Any" },
  { value: 3, label: "3+" },
  { value: 4, label: "4+" },
];

export const ShopPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.products.status);
  const error = useAppSelector((state) => state.products.error);
  const loadedCount = useAppSelector((state) => state.products.ids.length);
  const products = useAppSelector(selectFilteredProducts);
  const categories = useAppSelector(selectCategories);
  const preferences = useAppSelector((state) => state.preferences);
  const cartItems = useAppSelector(selectCartItems);
  const [focused, setFocused] = useState(false);

  const categoryOptions = [
    { value: "all", label: "All" },
    ...categories.map((category) => ({ value: category, label: formatCategory(category) })),
  ];

  const renderProducts = () => {
    if (loadedCount === 0 && (status === "idle" || status === "loading")) {
      return <Notice message="Loading products…" />;
    }
    if (loadedCount === 0 && status === "failed") {
      return (
        <Notice
          message="Couldn't load products"
          detail={error ?? undefined}
          actionLabel="Retry"
          onAction={() => void dispatch(fetchProducts())}
        />
      );
    }
    if (products.length === 0) {
      return <Notice message="No products match these filters" actionLabel="Clear filters" onAction={() => dispatch(filtersReset())} />;
    }
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            id={product.id}
            title={product.title}
            category={product.category}
            price={product.price}
            image={product.image}
            rating={product.rating.rate}
            reviews={product.rating.count}
            inCart={cartItems.find((item) => item.id === product.id)?.quantity ?? 0}
            index={index}
            total={products.length}
            onAdd={() => dispatch(itemAdded({ product, quantity: 1 }))}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <div style={block}>
        <Title>Products — {products.length}</Title>
        <style>{".shop-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
        <input
          className="shop-input"
          type="search"
          aria-label="Search products"
          placeholder="Search by name or description"
          value={preferences.search}
          onChange={(e) => dispatch(searchChanged(e.target.value))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={field(focused, "20px")}
        />
        <Segmented label="Category" options={categoryOptions} value={preferences.category} onChange={(value) => dispatch(categoryChanged(value))} />
        <Segmented label="Sort" options={sortOptions} value={preferences.sort} onChange={(value) => dispatch(sortChanged(value))} />
        <Segmented label="Rating" options={ratingOptions} value={preferences.minRating} onChange={(value) => dispatch(minRatingChanged(value))} />
      </div>
      {renderProducts()}
    </>
  );
};