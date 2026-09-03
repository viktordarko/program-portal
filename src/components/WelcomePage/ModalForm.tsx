import { useEffect, useRef } from "react";

import { withDefaultValues } from "@/components/Reused/FormRelated/withDefaultValues";
import { asset } from "@/config/cloudinary";
import { site } from "@/config/site";
import { useEditUserInfo } from "@/hooks/useEditUserInfo";
import { DataForForm, LoggedInUser } from "@/interfaces";
import { WELCOME_PAGE_FORM_FIELDS } from "@/utilities/data";

import { Button } from "../Reused/atoms";
import Form from "../Reused/FormRelated/Form";
import styles from "./ModalForm.module.css";

const ModalForm = ({
  closeModalFunc,
  user,
}: {
  closeModalFunc: () => void;
  user: LoggedInUser | null | undefined;
}) => {
  const { editUser, isPending } = useEditUserInfo({
    callBackFunc: closeModalFunc,
  });

  const dialogRef = useRef<HTMLDialogElement>(null);

  // `showModal()` rather than the `open` attribute. `open` renders a *non-modal* dialog:
  // Header, Footer and ChatBubble stay in the tab order behind the overlay, so tabbing
  // past the submit button landed on invisible but live links and let a member wander off
  // a mandatory step with no visible focus. showModal() adds the focus trap, Escape, and
  // a real ::backdrop.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog?.isConnected && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  const formFields = withDefaultValues(WELCOME_PAGE_FORM_FIELDS, user);

  const onSubmit = (data: DataForForm) => {
    editUser({
      formData: {
        ...data,
        confirmed: true,
      },
    });
  };

  return (
    <div className={styles.overlay}>
      <dialog className={styles.dialog} ref={dialogRef} onCancel={closeModalFunc}>
        <img src={asset(site.assets.logo, "logo")} alt={`${site.name} logo`} />
        <Form formFields={formFields} onSubmit={onSubmit}>
          <Button withTheme type="submit" disabled={isPending}>
            Confirm Account
          </Button>
        </Form>
      </dialog>
    </div>
  );
};

export default ModalForm;
