import { Product } from "@/interfaces";

import ProductComponent from "./ProductComponent";
import styles from "./ProductsGrid.module.css";

const ProductsGrid = ({ allProducts }: { allProducts: Product[] }) => {
  return (
    <div className={styles.container}>
      {allProducts.map((product) => (
        <ProductComponent product={product} key={product._id} />
      ))}
    </div>
  );
};

export default ProductsGrid;
