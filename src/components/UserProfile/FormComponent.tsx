import { toast } from "react-toastify";

import { withDefaultValues } from "@/components/Reused/FormRelated/withDefaultValues";
import { useEditUserInfo } from "@/hooks/useEditUserInfo";
import { DataForForm } from "@/interfaces";
import { PROFILE_MANAGEMENT_FIELDS } from "@/utilities/data";

import { Button } from "../Reused/atoms";
import Form from "../Reused/FormRelated/Form";
import { FormComponentProps } from "./interfaces";

const FormComponent = ({ loggedInUser, logOut }: FormComponentProps) => {
  const { editUser, isPending } = useEditUserInfo();

  const onSubmit = (data: DataForForm, dirtyFields: Record<string, boolean> | undefined) => {
    if (!dirtyFields || Object.keys(dirtyFields).length === 0) {
      toast.info("No changes found", {
        theme: "dark",
      });
      return;
    }
    editUser({
      formData: {
        email: loggedInUser.email,
        ...data,
        picture: loggedInUser.picture,
      },
    });
  };

  const formFields = withDefaultValues(PROFILE_MANAGEMENT_FIELDS, loggedInUser);

  return (
    <Form formFields={formFields} onSubmit={onSubmit}>
      <Button withTheme type="submit" disabled={isPending}>
        Update Information
      </Button>
      <Button withTheme onClick={logOut} type="button">
        Log out
      </Button>
    </Form>
  );
};

export default FormComponent;
