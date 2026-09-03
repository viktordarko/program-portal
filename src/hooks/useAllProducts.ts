import { useQuery } from "@tanstack/react-query";

import { fetchWithETag } from "@/components/Reused/handlers/apiHandlers";
import { Product } from "@/interfaces";

interface ProductsDataInterface {
  allProducts: Product[] | undefined;
}

const fallbackData: ProductsDataInterface = {
  allProducts: undefined,
};

// Create a function to fetch all products
const fetchProducts = async (): Promise<ProductsDataInterface> => {
  try {
    const endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/get-products`;
    const data = await fetchWithETag<ProductsDataInterface>(
      endpoint,
      "allProducts",
      "productsETag",
    );
    return {
      allProducts: data.allProducts,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `Error fetching products: ${error.message}`
        : "Unknown error fetching products";
    throw new Error(errorMessage, { cause: error });
  }
};

export const useAllProducts = (): ProductsDataInterface => {
  const { data = fallbackData } = useQuery({
    queryKey: ["allProducts"],
    queryFn: fetchProducts,
  });

  return {
    allProducts: data.allProducts,
  };
};
