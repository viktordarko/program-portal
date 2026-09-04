import { useQuery } from "@tanstack/react-query";
import type { CardsElement } from "@viktordarko/fullmode-renderer";
import { Swiper } from "@viktordarko/fullmode-renderer/feature-components";
import { useParams } from "react-router-dom";

import Loader from "@/components/Reused/Loader";
import { cssVars } from "@/utilities/cssVars";

import { isTestimonialsSlug, loadTestimonials } from "./data";
import LandingNotFound from "./LandingNotFound";
import ProgramMeta from "./ProgramMeta";
import styles from "./styles/Testimonials.module.css";
import type { TestimonialsData } from "./types";

/**
 * A gallery built from one renderer component rather than a whole page document: the same
 * Swiper the landing pages use, handed an element it never had to come from JSON.
 */
const Testimonials = () => {
  const { slug } = useParams<{ slug: string }>();
  const isKnown = isTestimonialsSlug(slug);

  const { data, isLoading } = useQuery<TestimonialsData>({
    queryKey: ["testimonials", slug],
    queryFn: () => loadTestimonials(isKnown ? slug : "program-a"),
    enabled: isKnown,
    staleTime: Infinity,
  });

  if (!isKnown) return <LandingNotFound />;
  if (isLoading || !data) return <Loader />;

  const swiperData: CardsElement = {
    type: "cards",
    section: "testimonials",
    partNumber: 1,
    fullLength: true,
    title: "Double click to enlarge",
    titleMobile: "Pinch or double tap to zoom",
    additionalStyle: { "--margin": "0 0 3%", marginBottom: "2%" },
    array: data.testimonials.map((testimonial, index) => ({
      name: `${data.programName} testimonial ${index + 1}`,
      source: testimonial.source,
    })),
  };

  return (
    <div
      className={styles.swiperWrapper}
      style={cssVars({ "--background-image": `url(${data.bannerImg})` })}
    >
      <ProgramMeta programName={`${data.programName} testimonials`} programImage={data.bannerImg} />
      <Swiper data={swiperData} />
    </div>
  );
};

export default Testimonials;
