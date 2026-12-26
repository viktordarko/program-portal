import type { ValidProgram } from "@/components/Reused/handlers/programProcessing";
import type { Program } from "@/interfaces";

/** What a shelf needs to know about the titles on it, besides the titles. */
export interface ShelfContext {
  /** The whole catalogue, to count what a director or a series leads to. */
  catalogue: Record<string, Program>;
  /** How long a title stays open, where that is not as long as the member's pass. */
  terms: Record<string, string>;
}

export interface ProgramComponentProps extends ShelfContext {
  program: Program;
}

export interface CardGridProps extends ShelfContext {
  programs: readonly Program[];
  /** One card to a row on a phone, instead of two. */
  large?: boolean;
}

export interface ProgramsGridProps extends ShelfContext {
  programs: readonly Program[];
}

export interface ProgramsSearchBarProps {
  programs: Record<string, ValidProgram>;
  catalogue: Record<string, Program>;
  /** The search the page is showing the results of. */
  search: string;
}
