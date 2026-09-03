import { toast } from "react-toastify";

export const handleGDriveDownload = (
  downloadUrl: string,
  isCooldown: boolean,
  setIsCooldown: (value: boolean) => void,
) => {
  if (!downloadUrl || isCooldown) return;

  setIsCooldown(true);

  try {
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.setAttribute("download", "");
    link.style.display = "none";
    document.body.append(link);
    link.click();
    link.remove();
  } catch (err) {
    console.error("Download failed:", err);
  } finally {
    toast.success("Your Download will start Soon. Please wait...", {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: true,
      theme: "dark",
    });
    setTimeout(() => {
      setIsCooldown(false);
    }, 4000);
  }
};
