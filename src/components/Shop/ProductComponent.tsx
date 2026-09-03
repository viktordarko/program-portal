import "react-lazy-load-image-component/src/effects/blur.css";
import { clsx } from "clsx";
import { LazyLoadImage } from "react-lazy-load-image-component";

import { Product } from "@/interfaces";

import styles from "./ProductComponent.module.css";

const ProductComponent = ({ product }: { product: Product }) => {
  const handleStoreClick = () => {
    if (product && product.source && product.stock > 0) {
      //this opens a new window
      window.open(product.source, "_blank", "noopener");
      //this opens on the same window
      // window.location.href = product.source;
    }
  };

  return (
    <div className={styles.container}>
      <LazyLoadImage
        className={styles.bigImage}
        onClick={handleStoreClick}
        alt={product.name}
        src={product.imageSource}
        effect="blur"
        wrapperClassName={styles.zoomImageWrapper}
        wrapperProps={{
          style: { cursor: product.stock > 0 ? "pointer" : "not-allowed" },
        }}
      />
      <div className={styles.nameContainer}>
        <p className={styles.bold}> {product.name}</p>
        <p className={styles.italic}>{product.description}</p>
        <p className={clsx(styles.bold, styles.price)}> ${product.price}</p>
        <button
          className={styles.shopButton}
          onClick={handleStoreClick}
          disabled={product.stock <= 0}
          type="button"
        >
          {product.stock > 0 ? "Purchase Now" : "Out of stock"}
        </button>
      </div>
    </div>
  );
};
export default ProductComponent;
