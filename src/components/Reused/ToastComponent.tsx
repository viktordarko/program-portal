import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

const ToastComponent = () => {
  return (
    <ToastContainer
      position="top-left"
      theme="dark"
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick={true}
      pauseOnHover
      pauseOnFocusLoss
    />
  );
};

export default ToastComponent;
