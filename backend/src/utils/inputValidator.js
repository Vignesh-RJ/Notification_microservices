const { z } = require('zod');

const baseSchema = z.object({
  api_key: z.string().optional(),
  type: z.enum(['telegram', 'email']).optional(),
  recipient: z.string().optional(),
  message: z.string().optional(),
  url: z.string().optional(),
  otp: z.union([z.number(), z.string().transform(val => parseInt(val))]).optional(),
  username: z.string().optional(),
  template_id: z.union([z.number(), z.string().transform(val => parseInt(val))]).pipe(z.number().int().min(1).max(4)).optional()
});

const validateInputs = (data) => {
  const parseResult = baseSchema.safeParse(data);
  console.log("parseResult",parseResult)

  if (!parseResult.success) {
    // More robust error handling
    if (parseResult.error?.errors && parseResult.error.errors.length > 0) {
      const firstError = parseResult.error.errors[0];
      const fieldName = firstError?.path?.[0] || 'unknown field';
      const errorMessage = firstError?.message || 'validation failed';
      return `Validation error: ${fieldName} - ${errorMessage}`;
    } else {
      return 'Validation error: Invalid input data';
    }
  }

  const { type, recipient, template_id } = data;

  // Validate email format
  if (type === 'email' && recipient && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return 'Invalid email format';
  }

  // Validate telegram recipient (should be non-empty string)
  if (type === 'telegram' && recipient && (typeof recipient !== 'string' || recipient.trim().length === 0)) {
    return 'Invalid telegram recipient';
  }

  const requiredFieldsByTemplate = {
    1: ['api_key', 'type', 'recipient', 'message'],
    2: ['api_key', 'type', 'recipient', 'message', 'url'],
    3: ['api_key', 'type', 'recipient', 'message', 'url', 'otp'],
    4: ['api_key', 'type', 'recipient', 'message', 'url', 'otp', 'username']
  };

  if (!template_id || !requiredFieldsByTemplate[template_id]) {
    return 'Invalid or missing template_id';
  }

  const missingFields = requiredFieldsByTemplate[template_id].filter((field) => !data[field]);

  if (missingFields.length > 0) {
    return `Missing required field(s): ${missingFields.join(', ')}`;
  }

  return null;
};

module.exports = validateInputs;
