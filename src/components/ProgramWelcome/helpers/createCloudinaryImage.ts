import { Cloudinary, CloudinaryImage, Transformation } from "@cloudinary/url-gen";
import { name } from "@cloudinary/url-gen/actions/namedTransformation";

import { CLOUD_NAME } from "@/config/cloudinary";

export const createCloudinaryImage = (imgSrc: string): CloudinaryImage => {
  const cld = new Cloudinary({
    cloud: {
      cloudName: CLOUD_NAME,
    },
  });

  const publicId = imgSrc.split("/").slice(-2).join("/");
  const version = imgSrc.match(/\/v(\d+)/u)?.[1];

  return cld
    .image(publicId)
    .addTransformation(new Transformation().namedTransformation(name("landingPage")))
    .setVersion(version ?? "1");
};
