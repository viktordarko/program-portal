import { lazy, Suspense, useMemo, useState } from "react";

import { Button } from "@/components/Reused/atoms";
import { handleGDriveDownload } from "@/components/Reused/handlers";
import { orDefault } from "@/utilities/orDefault";

import styles from "./Workbook.module.css";
const PDFViewer = lazy(() => import("./PDFViewer"));

const Workbook = ({
  workBook,
  workBookFr,
}: {
  workBook: string | null;
  workBookFr: string | null;
}) => {
  const [isCooldown, setIsCooldown] = useState(false);
  const initialLanguage = workBook ? "en" : "fr";
  const [selectedLanguage, setSelectedLanguage] = useState<"en" | "fr">(initialLanguage);
  const selectedWorkbook = useMemo(() => {
    if (selectedLanguage === "en" && workBook) return workBook;
    if (selectedLanguage === "fr" && workBookFr) return workBookFr;
    return orDefault(workBook, orDefault(workBookFr, null));
  }, [selectedLanguage, workBook, workBookFr]);

  const pdfUrl = useMemo(() => {
    if (!selectedWorkbook) return null;
    if (selectedWorkbook.includes("cloudinary")) {
      return selectedWorkbook;
    }
    return `https://www.googleapis.com/drive/v3/files/${selectedWorkbook}?alt=media`;
  }, [selectedWorkbook]);

  const downloadFile = async () => {
    if (!selectedWorkbook) return;

    if (selectedWorkbook.includes("cloudinary")) {
      const fileName = selectedWorkbook
        .slice(selectedWorkbook.lastIndexOf("/") + 1)
        .split(/[?#]/u)[0];
      const response = await fetch(selectedWorkbook);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName ?? "download";
      document.body.append(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } else {
      const downloadUrl = `https://drive.google.com/uc?export=download&id=${selectedWorkbook}`;
      handleGDriveDownload(downloadUrl, isCooldown, setIsCooldown);
    }
  };

  const isEnglishWorkbook = selectedLanguage === "en";

  return (
    <div className={styles.pdfContainer}>
      <div className="g-buttons-container">
        <select
          name="workbook"
          id="workbook"
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value === "fr" ? "fr" : "en")}
          className={styles.languageSelect}
        >
          {workBook && <option value="en">English</option>}
          {workBookFr && <option value="fr">French</option>}
        </select>
        <Button
          className={styles.downloadButton}
          onClick={() => void downloadFile()}
          disabled={isCooldown}
          type="button"
        >
          {isEnglishWorkbook ? "DOWNLOAD PDF" : "TÉLÉCHARGER LE PDF"}
        </Button>
      </div>
      {pdfUrl && (
        <Suspense fallback={<div>Loading PDF viewer...</div>}>
          <PDFViewer key={pdfUrl} url={pdfUrl} />
        </Suspense>
      )}
    </div>
  );
};

export default Workbook;
