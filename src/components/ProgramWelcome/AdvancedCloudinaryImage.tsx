import { AdvancedImage, responsive } from "@cloudinary/react";

import { createCloudinaryImage } from "./helpers/createCloudinaryImage";

const AdvancedCloudinaryImage = ({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) => {
  const cldImage = createCloudinaryImage(src);
  return (
    <AdvancedImage
      className={className}
      alt={alt}
      cldImg={cldImage}
      plugins={[responsive({ steps: [400, 700, 1200, 1800] })]}
    />
  );
};

export default AdvancedCloudinaryImage;
