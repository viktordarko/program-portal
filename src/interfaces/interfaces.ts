import { User } from "@auth0/auth0-react";
import { Control, FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";

import { ProgramModule } from "@/components/ProgramVideos/interfaces";

/** Every API error/ack body carries a human-readable message. */
export interface ApiMessageResponse {
  message: string;
}

export type YYYYMMDD = `${number}-${number}-${number}`;
export type ExpiryDateType = "same" | "Lifetime Access" | "default" | YYYYMMDD | null;

export interface CustomAvailability {
  [key: string]: Exclude<ExpiryDateType, null>;
}

export interface DataForForm extends FieldValues {
  given_name: string;
  family_name: string;
  nickname: string;
  birthday: string;
  facebook: string;
  instagram: string;

  picture?: string;
  imageFile?: File | null;
  email?: string;
  emailConsent?: boolean;
}

export interface LoggedInUser extends User {
  _id: string;
  email: string;
  picture: string;
  given_name: string;
  family_name: string;
  nickname: string;
  birthday: string;
  facebook: string | null;
  instagram: string | null;
  programs: Record<string, ProgramsOfUser>;
  customExpiryDates: CustomAvailability;
  isActive: boolean;
  confirmed: boolean;
  userLevel: MembershipLevelProps;

  isAdmin?: boolean;
  deactivateReason?: string;
  isCached?: boolean;
}

export interface HeaderMenuProps {
  handleMenuClick: (isMenu: boolean) => void;
  isVisible?: boolean;
  isMobile?: boolean;
  menuRef?: React.RefObject<HTMLDivElement | null>;
  iconRef?: React.RefObject<HTMLButtonElement | null>;
}

export interface FormFields {
  id: string;
  label: string;
  validation?: { required?: boolean };
  helperText?: string;
  disabled?: boolean;
  defaultValue: string;
}

export interface InputPropsMainForm {
  formFields: FormFields[];
  register: UseFormRegister<DataForForm>;
  control: Control<DataForForm>;
  errors: FieldErrors<DataForForm>;
}

export interface SectionProps {
  id: string;
  label: string;
  authenticatedOnly?: boolean;
}

interface ProgramDataRequirements {
  _id: string;
  name: string;
  type: string;
  details: string;
  level: number;
}

interface ProgramDataImages {
  bannerImgSrc: string;
}

export type Availabilites = "Now Playing" | "Coming Soon" | "Available" | "Pending" | "Unavailable";

export interface ProgramData {
  images: ProgramDataImages;
  requirement: ProgramDataRequirements;
  gradientColor?: string;
}

export interface ContactPageInfo {
  id: string;
  label: string;
  contactInfo: string;
  icon: React.ComponentType;
  color: string;
  thickness: string;
}

export interface ProgramsOfUser {
  programId: string;
  expiryDate: Exclude<ExpiryDateType, "same" | null>;
  isMembership?: boolean;
  isBundle?: boolean;
}

export interface ProgramsOfCombo {
  programId: string;
  expiryDate: Exclude<ExpiryDateType, null>;
  availability: Availabilites;
  addedAt?: YYYYMMDD;
}

export interface ModifiedProgramWithExpiryDetails {
  _id: string;
  name: string;
  expiryDate: Exclude<ExpiryDateType, null>;
  expiryText: string;
  isExpired: boolean;
  programs?: ModifiedProgramWithExpiryDetails[];
}

export interface Program {
  _id: string;
  name: string;
  details: string | undefined;
  registration: string | undefined;
  videoTrailer: string | undefined;
  bannerImgSrc: string | undefined;
  squareImgSrc: string | undefined;
  posterImgSrc: string | undefined;
  availability: Availabilites;
  hideFromPrograms: boolean;

  modules?: Record<string, ProgramModule>;
  programs?: ProgramsOfCombo[];
  isMembership?: boolean;
  isBundle?: boolean;
  isFree?: boolean;
  expiryDate?: Exclude<ExpiryDateType, "default" | "same">;
  createdAt?: YYYYMMDD | null;

  newDesign?: boolean;

  /**
   * Per-program colour scheme, driving the `--theme-*` tokens in programVideos.css.
   * Optional on purpose: the backend does not send it yet, and the `?? "dark"` fallback
   * at the single read site means it can start doing so with no coordinated release.
   */
  theme?: "dark" | "light";

  isIncludedOnCombo?: string[];
  isExpired?: boolean;
}

export interface BufferPageProgramInfo {
  backgroundImgSrc?: string;
  imInImgSrc?: string;
  imInDownloadLink?: string;
  facebookGroupLink?: string;
}

export interface MembershipLevelProps {
  level: number;
  membershipText: string;
  color: string;
  isAuthorized: boolean;
}

export interface Product {
  _id: string;
  category: string;
  description: string;
  imageSource: string;
  name: string;
  price: number;
  source: string;
  stock: number;
}

//Coverflow

export interface CoverflowProgram {
  name: string;
  subtitle: string;
  link: string;
  source: string;
}
