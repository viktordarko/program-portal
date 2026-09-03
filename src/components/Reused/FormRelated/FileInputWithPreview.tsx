import { clsx } from "clsx";
import { useRef, useState } from "react";
import { Control, Controller } from "react-hook-form";

import { DataForForm } from "@/interfaces";
import { PersonOutlineIcon } from "@/utilities/icons";

import { Button } from "../atoms";
import styles from "./FileInputWithPreview.module.css";

const FileInputWithPreview = ({
  id,
  control,
  defaultValue,
}: {
  id: string;
  control: Control<DataForForm>;
  defaultValue: string;
}) => {
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(defaultValue || null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pickImageHandler = () => {
    imageInputRef.current?.click();
  };

  const handleImageChange = (file: File | string | null) => {
    if (file instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // readAsDataURL always produces a string, but `result` is typed for every read mode
        setImagePreviewUrl(typeof reader.result === "string" ? reader.result : null);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreviewUrl(file);
    }
  };

  return (
    <div className={styles.container}>
      <div className="g-flex-row-centered">
        <label className={styles.label} htmlFor={id}>
          Profile Picture :
        </label>
        {defaultValue ? (
          <img src={defaultValue} alt="User's current profile picture" style={{ height: "50px" }} />
        ) : (
          <PersonOutlineIcon style={{ fontSize: "2em" }} />
        )}
      </div>
      <Controller
        name="imageFile"
        control={control}
        defaultValue={null}
        render={({ field: { onChange } }) => (
          <input
            style={{ display: "none" }}
            type="file"
            ref={imageInputRef}
            id={id}
            name="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onChange(file);
                handleImageChange(file);
              }
            }}
          />
        )}
      />
      <div className={clsx("g-flex-row-centered", styles.responsive)}>
        <Button type="button" onClick={pickImageHandler} withTheme theme="light">
          Choose New Image
        </Button>
        {imagePreviewUrl && defaultValue !== imagePreviewUrl && (
          <div className="g-flex-row-centered">
            <label className={styles.label}>Preview:</label>
            <img
              src={imagePreviewUrl}
              alt="Preview of uploaded image"
              style={{ height: "50px", width: "auto", objectFit: "contain" }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default FileInputWithPreview;
