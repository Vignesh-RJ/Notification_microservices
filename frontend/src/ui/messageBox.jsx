import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import ErrorIcon from '@mui/icons-material/Error';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Box } from '@mui/material';

export default function MessageDialog({ 
  open, 
  onClose, 
  title = "Error", 
  message = "An error occurred", 
  type = "error" 
}) {
  const isError = type === "error";
  const isSuccess = type === "success";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="message-dialog-title"
      aria-describedby="message-dialog-description"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="message-dialog-title">
        <Box display="flex" alignItems="center" gap={1}>
          {isError && <ErrorIcon color="error" />}
          {isSuccess && <CheckCircleIcon color="success" />}
          {title}
        </Box>
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="message-dialog-description">
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" autoFocus>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
}