import { useAllProducts } from "@/hooks/useAllProducts";
import { Product } from "@/interfaces";

import Loader from "../Reused/Loader";
import styles from "./index.module.css";
import ProductsGrid from "./ProductsGrid";

const Shop = () => {
  const { allProducts } = useAllProducts();
  const orderOfCategories = ["planner", "notebook", "poster", "mug", "sticker"];

  const sortedProductsByCategory = (products: Product[]) =>
    products.toSorted((a, b) => {
      const orderA = orderOfCategories.indexOf(a.category);
      const orderB = orderOfCategories.indexOf(b.category);
      return orderA - orderB || (orderB === -1 ? -1 : 1);
    });

  const sortedProducts = allProducts ? sortedProductsByCategory(allProducts) : undefined;

  return (
    <div className={styles.container}>
      <h1>Small things for your desk.</h1>{" "}
      {sortedProducts ? <ProductsGrid allProducts={sortedProducts} /> : <Loader />}
    </div>
  );
};

export default Shop;
