import type { ApiMessageResponse } from "@/interfaces";

export interface ModulesStatus {
  [key: string]: boolean;
}

// Base interfaces for common props patterns
export interface BaseUserProps {
  programId: string;
}

export interface BaseVideoStateProps {
  videoToPlay: string;
  setUserSelectedContent: React.Dispatch<React.SetStateAction<UserSelectedContent>>;
}

/**
 * One input type per note mutation. The single permissive shape these replace had every
 * field but `selectedModule` optional, so `editNote({ selectedModule })` type-checked
 * and issued a PATCH with no note id — the compiler could not tell the three mutations
 * apart, because to it they had the same signature.
 */
export interface AddNoteInput {
  selectedModule: string;
  content: string;
  videoTimeStamp: string;
  videoUrl: string;
}

export interface EditNoteInput {
  selectedModule: string;
  noteId: number;
  content: string;
}

export interface DeleteNoteInput {
  selectedModule: string;
  noteId: number;
}

export interface Note {
  date: string;
  time: string;
  timestamp: number;
  content: string;
  videoUrl: string;
}

export interface AddNoteResponse extends ApiMessageResponse {
  note: Note;
}

export interface EditNoteResponse extends ApiMessageResponse {
  data: string;
}

export interface NotesObject {
  [key: string]: Note[];
}

export interface UserModulesAndNotes {
  modulesStatus: ModulesStatus | Record<string, never>;
  notes: NotesObject | Record<string, never>;
}

interface ProgramVideoItem {
  url: string;
  videoName: string;
  /** Said instead of the module's own summary while this video is the one chosen. */
  summary?: string | null;
}

export interface ProgramModule {
  moduleName: string;
  videos: ProgramVideoItem[];
  summary: string | null;
}
export interface ProgramVideos {
  [key: string]: ProgramModule;
}

interface DataVideosFetchedObject extends UserModulesAndNotes {
  data: ProgramVideos;
  sortedVideos?: never;
}

interface SortedVideosFetchedObject extends UserModulesAndNotes {
  sortedVideos: ProgramVideos;
  data?: never;
}

export type VideosFetchedObject = DataVideosFetchedObject | SortedVideosFetchedObject;

/**
 * The exact shape `useGetVideos` writes into the `["videos", programId, sub]` cache entry.
 * Deliberately NOT `VideosFetchedObject` — that is the *server payload*, which arrives
 * keyed `data` and unsorted, whereas the cache holds the sorted result under `sortedVideos`.
 * Every mutation updater must be typed against this, or it will silently drop `sortedVideos`
 * and blank the video list.
 */
export interface VideosQueryData {
  sortedVideos: ProgramVideos;
  modulesStatus: ModulesStatus;
  notes: NotesObject;
}

// Extra Options Interfaces

export interface NewNoteProps extends BaseUserProps {
  selectedModule: string;
  canAddNote: boolean;
  videoToPlay: string;
}

type NoteHeaderBaseProps = {
  time: string;
  charactersLeft: number;
  showCharCounter?: boolean;
};

export interface NewNoteHeaderProps extends NoteHeaderBaseProps {}

export interface ExistingNoteHeaderProps extends NoteHeaderBaseProps {
  date: string;
  onTimeClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isEditing: boolean;
  /** Where the focus goes back to when an edit ends. */
  editButtonId: string;
}

export type NoteHeaderProps = ExistingNoteHeaderProps | NewNoteHeaderProps;

export interface NoteEditorBodyProps {
  name: string | number;
  /** What the note is, for whoever cannot see the line above it. */
  label: string;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  placeholder?: string;
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  showActions?: boolean;
  onSave?: () => void;
  onCancel?: () => void;
  isPending?: boolean;
}

export interface UserNotesProps extends BaseUserProps {
  notes: NotesObject;
  selectedModule: string;
  videoToPlay: string;
}

export interface ExistingNoteProps extends BaseUserProps {
  selectedModule: string;
  note: Note;
  /** Called when the note has gone, and the button that was in focus with it. */
  onDeleted: () => void;
}

export interface OptionsTitlesProps {
  optionSelected: string;
  setUserSelectedContent: React.Dispatch<React.SetStateAction<UserSelectedContent>>;
  isSummaryValid: boolean;
  /** The parts are the first tab, for want of room beside the film. */
  partsInTabs: boolean;
  isTrailerPlaying: boolean;
}

export interface CompletedButtonProps extends BaseUserProps {
  modulesStatus: ModulesStatus;
  module: string;
}

export interface VideoProps extends CompletedButtonProps {
  programVideo: string;
  title: string;
  isTrailerPlaying: boolean;
  shouldModuleBeUpdatedOnEnd: boolean;
}

export interface ModuleButtonsProps extends BaseUserProps, BaseVideoStateProps {
  programVideos: ProgramVideos;
  selectedModule: string;
  modulesStatus: ModulesStatus;
  isTrailerPlaying: boolean;
}

export interface ExtraOptionsProps extends ModuleButtonsProps {
  optionSelected: string;
  notes: NotesObject;
  /** The parts are the first tab, for want of room beside the film. */
  partsInTabs: boolean;
}

export interface OptionsSelectorProps extends BaseVideoStateProps {
  programVideos: ProgramVideos;
  module: string;
}

export interface VideoPageProps extends BaseUserProps {
  programName: string;
  programVideoTrailer: string;
}

export interface UserSelectedContent {
  module: string | undefined;
  video: string | undefined;
  option: string | undefined;
}
