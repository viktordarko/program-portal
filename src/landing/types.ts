import type { ProgramContent } from "@viktordarko/fullmode-renderer";
import type { CSSProperties } from "react";
import type {
  Control,
  FieldErrors,
  FieldValues,
  RegisterOptions,
  UseFormRegister,
} from "react-hook-form";

/**
 * Types for the landing side of the app: the renderer's page documents, the signup form
 * that sits in front of them, and the testimonial gallery.
 *
 * `ProgramContent` is the renderer's own published contract, so a page document is typed by
 * the package that renders it rather than by a copy that can drift.
 */
export type LandingPageData = ProgramContent;

export type ThemeVariant = "light" | "dark";

export type CssVariableStyles = CSSProperties & {
  [key: `--${string}`]: string | number | undefined;
};

export interface ImageAsset {
  alt: string;
  url: string;
}

interface BackgroundImageAsset {
  desktop?: string;
  filtered?: boolean;
  filterOnSubmit?: boolean;
  mobile?: string;
  submittedDesktop?: string;
  submittedMobile?: string;
}

interface SignUpImages {
  backgroundImage?: BackgroundImageAsset;
  formImage?: ImageAsset;
  sharableGraphic?: ImageAsset;
}

export interface SignUpPageData {
  backgroundColor?: string;
  buttonText?: string;
  images: SignUpImages;
  introClasses?: readonly string[];
  introParagraphs?: readonly string[];
  name: string;
  successParagraphs?: readonly string[];
  /** Marketing-list tags. The mock records them and sends nothing. */
  tagsToApply?: readonly string[];
  themeVariant?: ThemeVariant;
}

export interface SignUpFormValues extends FieldValues {
  email: string;
  emailConsent: boolean;
  family_name: string;
  given_name: string;
}

type SignUpFormFieldId = Extract<keyof SignUpFormValues, string>;

interface FormFieldValidation {
  pattern?: RegisterOptions<SignUpFormValues, SignUpFormFieldId>["pattern"];
  required?: RegisterOptions<SignUpFormValues, SignUpFormFieldId>["required"];
}

export interface FormFieldConfig {
  defaultValue?: string | boolean;
  disabled?: boolean;
  helperText?: string;
  id: SignUpFormFieldId;
  label: string;
  type?: "checkbox" | "date" | "email" | "text";
  validation?: FormFieldValidation;
}

export interface FormRenderProps {
  control: Control<SignUpFormValues>;
  errors: FieldErrors<SignUpFormValues>;
  formFields: readonly FormFieldConfig[];
  register: UseFormRegister<SignUpFormValues>;
  themeVariant?: ThemeVariant;
}

export interface SignUpSubmissionData extends SignUpFormValues {
  tags?: readonly string[];
}

interface TestimonialAsset {
  source: string;
}

export interface TestimonialsData {
  _id: string;
  bannerImg: string;
  programName: string;
  testimonials: readonly TestimonialAsset[];
}
