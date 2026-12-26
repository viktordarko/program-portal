import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

import MuiThemed from "@/styles/MuiThemed";

import { Button } from "./atoms";

const AlertComponent = ({
  openAlert,
  setOpenAlert,
  onConfirm,
  title,
  content,
  confirmation,
}: {
  openAlert: boolean;
  setOpenAlert: React.Dispatch<React.SetStateAction<boolean>>;
  onConfirm: () => void;
  title: string;
  content: string;
  confirmation: string;
}) => {
  const handleClose = () => {
    setOpenAlert(false);
  };

  const handleConfirm = () => {
    setOpenAlert(false);
    onConfirm();
  };

  return (
    <MuiThemed>
      <Dialog
        open={openAlert}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{title}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">{content}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={handleConfirm}>
            {confirmation}
          </Button>
          <Button type="button" onClick={handleClose} autoFocus>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </MuiThemed>
  );
};

export default AlertComponent;
