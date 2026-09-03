import { TypeOptions } from "react-toastify";

interface ToastMessageOptions {
  message: string;
  autoClose?: number | false;
  closeButton?: boolean;
}

// Function to create success toast options
export const createSuccessToastOptions = ({ message, autoClose }: ToastMessageOptions) => {
  return {
    render: message,
    type: "success" as TypeOptions,
    isLoading: false,
    autoClose,
    closeOnClick: true,
  };
};

// Function to create error toast options
export const createErrorToastOptions = ({
  message,
  autoClose,
  closeButton = false,
}: ToastMessageOptions) => {
  return {
    render: message,
    type: "error" as TypeOptions,
    isLoading: false,
    autoClose,
    closeOnClick: true,
    closeButton,
  };
};
