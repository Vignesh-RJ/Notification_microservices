import * as React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import MessageDialog from './messageBox';

export default function NotificationForm() {
  const [formData, setFormData] = React.useState({
    api_key: '',
    type: 'email',
    recipient: '',
    message: '',
    url: '',
    otp: '',
    username: '',
    template_id: 1
  });

  const [dialog, setDialog] = React.useState({
    open: false,
    title: '',
    message: '',
    type: 'error'
  });

  const notificationTypes = [
    { value: 'email', label: 'Email' },
    { value: 'telegram', label: 'Telegram' },
  ];

  const templateIds = [
    { value: 1, label: 'Template 1' },
    { value: 2, label: 'Template 2' },
    { value: 3, label: 'Template 3' },
    { value: 4, label: 'Template 4' },
  ];

  const handleChange = (field) => (event) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault(); 
    try {
      const url='http://localhost:3000/notify'
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const result = await response.json();
      console.log(result.error)

      if (!response.ok) {
        setDialog({
          open: true,
          title: 'Error',
          message: result.error || `HTTP error! status: ${response.status}`,
          type: 'error'
        });
        return;
      }else{
        setDialog({
          open: true,
          title: 'Success',
          message: result.message || 'Notification sent successfully!',
          type: 'success'
        });
      }
      
   
      
    } catch (error) {
      console.error('Error sending notification:', error);
      
      // Show error message
      setDialog({
        open: true,
        title: 'Error',
        message: error.message || 'Failed to send notification. Please try again.',
        type: 'error'
      });
    }
  };

  const handleCloseDialog = () => {
    setDialog({
      ...dialog,
      open: false
    });
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ 
        '& .MuiTextField-root': { m: 1, width: '300px' },
        maxWidth: '800px',
        margin: '0 auto',
        padding: '20px'
      }}
      noValidate
      autoComplete="off"
    >
      <div>
        <TextField
          id="api-key"
          label="API Key"
          value={formData.api_key}
          onChange={handleChange('api_key')}
          required
          helperText="Your API key for authentication"
        />
        <TextField
          id="notification-type"
          select
          label="Notification Type"
          value={formData.type}
          onChange={handleChange('type')}
          required
          helperText="Select the type of notification"
        >
          {notificationTypes.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      </div>
      
      <div>
        <TextField
          id="recipient"
          label="Recipient"
          type="email"
          value={formData.recipient}
          onChange={handleChange('recipient')}
          required
          helperText="Email address of the recipient"
        />
        <TextField
          id="username"
          label="Username"
          value={formData.username}
          onChange={handleChange('username')}
          required
          helperText="Recipient's username"
        />
      </div>

      <div>
        <TextField
          id="message"
          label="Message"
          multiline
          rows={3}
          value={formData.message}
          onChange={handleChange('message')}
          required
          helperText="Notification message content"
          sx={{ width: '620px' }}
        />
      </div>

      <div>
        <TextField
          id="url"
          label="URL"
          type="url"
          value={formData.url}
          onChange={handleChange('url')}
          helperText="Optional URL to include"
        />
        <TextField
          id="otp"
          label="OTP"
          type="number"
          value={formData.otp}
          onChange={handleChange('otp')}
          helperText="One-time password (if applicable)"
        />
      </div>

      <div>
        <TextField
          id="template-id"
          select
          label="Template ID"
          value={formData.template_id}
          onChange={handleChange('template_id')}
          required
          helperText="Select notification template"
        >
          {templateIds.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <Button 
          type="submit" 
          variant="contained" 
          color="primary"
          size="large"
        >
          Send Notification
        </Button>
      </div>

      <MessageDialog
        open={dialog.open}
        onClose={handleCloseDialog}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
      />
    </Box>
  );
}
