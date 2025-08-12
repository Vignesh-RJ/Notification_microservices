const { z } = require('zod');
require('dotenv').config();
const db = require('../config/db');

const validateApiKey = async (data) => {

  const schema = z.object({
    api_key: z.string(),
    type: z.enum(['telegram', 'email'], {
      errorMap: () => ({ message: 'Invalid channel type' }),
    }),
    template_id: z.number().or(z.string()), 
  });

  const result = schema.safeParse(data);
  if (!result.success) {
    return result.error.errors[0].message;
  }

  const { api_key, type, template_id } = result.data;


  try {
    const connection = await db.connectDB();
    const [rows] = await connection.query(
      `SELECT email_access, telegram_access, template_accesses 
       FROM notification_configs 
       WHERE api_key = ?`,
      [api_key]
    );

    if (rows.length === 0) {
      return 'Invalid API key';
    }

    const { email_access, telegram_access, template_accesses } = rows[0];

    if(email_access === 'false' && telegram_access === 'false'){
      return 'access denied';
    }

    if (type === 'email') {
      if (email_access === 'false') return 'You have no access to email';
    } else if (type === 'telegram') {
      if (telegram_access === 'false') return 'You have no access to telegram';
    }

    let templates = [];
    templates = template_accesses

    if (!templates.includes(Number(template_id))) {
      return `You have no access to template ${template_id}`;
    }

    return null; 
  } catch (err) {
    console.error('Validation DB error:', err);
    return 'Internal server error';
  }
};

module.exports = validateApiKey;
