import { useMemo, useReducer } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import Loader from "@/components/Reused/Loader";

import styles from "./PDFViewer.module.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// Deliberately un-annotated: the only public path to react-pdf's `Options` type is a
// deep import into dist/shared/, which the package does not commit to across versions.
// The `options` prop on <Document> checks this object structurally anyway.
const baseOptions = {
  wasmUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/wasm/`,
};

/**
 * Workbooks are hosted either on Google Drive or on Cloudinary (see Workbook.tsx).
 * pdf.js decides whether to send `httpHeaders` from the URL *scheme* alone —
 * `this.isHttp = /^https?:/i.test(source.url)` — not its origin, so a single
 * unconditional options object sent our Google API key to Cloudinary on every
 * Cloudinary-hosted workbook view, handing a live credential to an unrelated third
 * party's request logs. Only attach it when the request is actually going to Google.
 */
const GOOGLE_API_ORIGIN = "https://www.googleapis.com/";

// Local to this component: `Action` is far too generic a name to sit in a shared barrel.
type PDFState = {
  pageNumber: number;
  totalPages: number | null;
  status: "loading-document" | "loading-page" | "ready";
};

type Action =
  | { type: "URL_CHANGED" }
  | { type: "DOCUMENT_LOADED"; totalPages: number }
  | { type: "PAGE_LOADED" }
  | { type: "NEXT_PAGE" }
  | { type: "PREV_PAGE" };

const initialState: PDFState = {
  pageNumber: 1,
  totalPages: null,
  status: "loading-document",
};

const reducer = (state: PDFState, action: Action): PDFState => {
  switch (action.type) {
    case "URL_CHANGED":
      return {
        pageNumber: 1,
        totalPages: null,
        status: "loading-document",
      };
    case "DOCUMENT_LOADED":
      return {
        ...state,
        totalPages: action.totalPages,
        pageNumber: 1,
        status: "loading-page",
      };
    case "PAGE_LOADED":
      return {
        ...state,
        status: "ready",
      };
    case "NEXT_PAGE":
      return {
        ...state,
        pageNumber: Math.min(state.pageNumber + 1, state.totalPages ?? 1),
        status: "loading-page",
      };
    case "PREV_PAGE":
      return {
        ...state,
        pageNumber: Math.max(state.pageNumber - 1, 1),
        status: "loading-page",
      };
    default:
      return state;
  }
};

const PDFViewer = ({ url }: { url: string }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Memoized: react-pdf reloads the document whenever `options` changes identity.
  const options = useMemo(
    () =>
      url.startsWith(GOOGLE_API_ORIGIN)
        ? {
            ...baseOptions,
            httpHeaders: { "x-goog-api-key": import.meta.env.VITE_GDRIVE_API_KEY },
          }
        : baseOptions,
    [url],
  );

  const { pageNumber, totalPages, status } = state;
  const loading = status !== "ready";

  return (
    <div className={styles.pdfViewer}>
      <div className={styles.navigationContainer}>
        <button
          className={styles.button}
          onClick={() => dispatch({ type: "PREV_PAGE" })}
          disabled={pageNumber <= 1 || loading}
        >
          PREVIOUS
        </button>
        <span>{loading ? "Loading..." : `PAGE ${pageNumber} OF ${totalPages}`}</span>
        <button
          className={styles.button}
          onClick={() => dispatch({ type: "NEXT_PAGE" })}
          disabled={pageNumber >= (totalPages ?? 1) || loading}
        >
          NEXT
        </button>
      </div>
      <Document
        file={url}
        options={options}
        className={styles.document}
        loading={<Loader />}
        onLoadSuccess={({ numPages }) =>
          dispatch({ type: "DOCUMENT_LOADED", totalPages: numPages })
        }
        onSourceError={() => dispatch({ type: "URL_CHANGED" })}
      >
        <Page
          className={styles.page}
          pageNumber={pageNumber}
          renderAnnotationLayer={false}
          renderTextLayer={false}
          loading={<div className={styles.loadingPage}>Loading page...</div>}
          onLoadSuccess={() => dispatch({ type: "PAGE_LOADED" })}
        />
      </Document>
    </div>
  );
};

export default PDFViewer;
