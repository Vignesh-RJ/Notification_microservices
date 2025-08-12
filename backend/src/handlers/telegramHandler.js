const axios = require('axios');
require('dotenv').config();

const TELEGRAM_API_KEY = process.env.TELEGRAM_BOT_TOKEN;

const telegramHandler = async (chatId, message) => {
  const url = `https://api.telegram.org/bot${TELEGRAM_API_KEY}/sendMessage?chat_id=${chatId}&text=${message}`;

  try {
    const response = await axios.get(url);
    return response.data.result;
  } catch (err) {
    console.error('Telegram send failed:', err.response?.data || err.message);
    throw new Error(`Telegram send failed: ${err.response?.data?.description || err.message}`);
  }
};

module.exports = telegramHandler;
