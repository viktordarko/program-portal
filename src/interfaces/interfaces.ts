import { Control, FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";

import { ProgramModule } from "@/components/ProgramVideos/interfaces";
import type { AuthUser } from "@/utilities/auth";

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

  picture?: string;
  imageFile?: File | null;
  email?: string;
}

export interface LoggedInUser extends AuthUser {
  _id: string;
  email: string;
  picture: string;
  given_name: string;
  family_name: string;
  nickname: string;
  programs: Record<string, ProgramsOfUser>;
  customExpiryDates: CustomAvailability;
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

export type Availabilites = "Now Playing" | "Coming Soon" | "Available" | "Pending" | "Unavailable";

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

/** One line of a film's billing block: `{ role: "Music by", names: "Jan Morgenstern" }`. */
export interface FilmCredit {
  role: string;
  names: string;
}

/**
 * What makes a program a film. The licence fields are not decoration: every film here is openly
 * licensed on the condition that its makers are credited wherever it is shown, so
 * `tests/catalogue/films.test.ts` fails when a film lacks them.
 */
export interface FilmDetails {
  directors: string[];
  year: number;
  /** Running time in seconds. */
  runtime: number;
  synopsis: string;
  credits: FilmCredit[];
  licence: { name: string; url: string };
  /** The credit line the rights holder asks for. */
  attribution: string;
  /** The film's own page, where the licence and the credit line can be checked. */
  source: string;
  /** Shown when a film is not for every viewer. */
  advisory?: string;
}

export interface Program {
  _id: string;
  name: string;
  /**
   * These five are always present on a catalog document and may be `null`: the key never goes
   * missing, the value does.
   */
  details: string | null;
  videoTrailer: string | null;
  bannerImgSrc: string | null;
  squareImgSrc: string | null;
  posterImgSrc: string | null;
  availability: Availabilites;
  hideFromPrograms: boolean;

  modules?: Record<string, ProgramModule>;
  programs?: ProgramsOfCombo[];
  isMembership?: boolean;
  isBundle?: boolean;
  expiryDate?: Exclude<ExpiryDateType, "default" | "same">;

  /**
   * Per-program colour scheme, driving the `--theme-*` tokens in programVideos.css.
   * Optional on purpose: the backend does not send it yet, and the `?? "dark"` fallback
   * at the single read site means it can start doing so with no coordinated release.
   */
  theme?: "dark" | "light";

  /** Present on films, absent on passes, directors and series. */
  film?: FilmDetails;
  /** What a bundle gathers: one person's films, one run of them, or a season chosen by the house. */
  collection?: "director" | "series" | "season";
  /** What a pass, director or series is, in a sentence. Films carry a synopsis instead. */
  summary?: string;

  isIncludedOnCombo?: string[];
  isExpired?: boolean;
}
