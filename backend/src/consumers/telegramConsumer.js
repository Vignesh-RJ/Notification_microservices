const amqp = require('amqplib');
const logger = require('../logger');
const telegramHandler = require('../handlers/telegramHandler');
const db = require('../config/db');
require('dotenv').config();

const { RABBITMQ_URL } = process.env;
const queue = 'telegram_queue';
const MAX_RETRIES = 3;
const RETRY_TIMEOUTS = [1000, 2000, 5000]; 

async function telegramConsumer() {
  try {
    const conn = await amqp.connect(RABBITMQ_URL);
    const channel = await conn.createChannel();

    await channel.assertQueue(queue, { durable: true });
    channel.prefetch(1);

    logger.info(`Telegram worker is listening on queue: ${queue}`);

    channel.consume(queue, async (msg) => {
      let data;
      const connection = await db.connectDB();

      try {
        data = JSON.parse(msg.content.toString());
      } catch (parseErr) {
        logger.error(`[Parse Error] Invalid message: ${msg.content.toString()}`);
        channel.ack(msg);
        return;
      }

      try {
        const { jobId, recipient, message } = data;

        const result = await telegramHandler(recipient, message);
        logger.info(`[Telegram] To: ${recipient}, Message: ${result?.text || message}`);
        logger.info(`[Job ${jobId}] Completed`);

        await connection.query(
          'UPDATE job_statuses SET status = ? WHERE job_id = ?',
          ['completed', jobId]
        );

        channel.ack(msg);
      } catch (err) {
        const retryCount = msg.properties.headers?.['x-retry'] || 0;
        const jobId = data?.jobId;

        if (retryCount < MAX_RETRIES) {
          const delay = RETRY_TIMEOUTS[retryCount];

          setTimeout(() => {
            channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)), {
              headers: { 'x-retry': retryCount + 1 },
              persistent: true
            });
          }, delay);

          logger.warn(`[Retry] Job ${jobId} retry ${retryCount + 1}/${MAX_RETRIES} after ${delay}ms`);
        } else {
          console.warn("ELSE CATCH",connection ? true : false,jobId)
          if (connection && jobId !== 'unknown') {
            try {
              await connection.query(
                'UPDATE job_statuses SET status = ? WHERE job_id = ?',
                ['failed', jobId]
              );
            } catch (dbErr) {
              logger.error(`DB update error: ${dbErr.message}`);
            }
          }

          logger.error(`[Job ${jobId}] Failed after ${MAX_RETRIES} retries: ${err.message}`);
        }

        channel.ack(msg);
      }
    }, { noAck: false });

  } catch (err) {
    logger.error(`Telegram Worker Failed to Start: ${err.message}`);
    setTimeout(telegramConsumer, 5000); 
  }
}

module.exports = telegramConsumer;
