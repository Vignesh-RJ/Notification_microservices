// emailConsumer.js
const amqp = require('amqplib');
const logger = require('../logger');
const db = require('../config/db');
const emailHandler = require('../handlers/emailHandler');
require('dotenv').config();

const { RABBITMQ_URL } = process.env;
const EMAIL_QUEUE = process.env.EMAIL_QUEUE || 'email_queue';
const MAX_RETRIES = 3;
const RETRY_TIMEOUTS = [5000, 10000, 20000]; 

async function emailConsumer() {
  try {
    const conn = await amqp.connect(RABBITMQ_URL);
    const channel = await conn.createChannel();

    await channel.assertQueue(EMAIL_QUEUE, { durable: true });
    channel.prefetch(1);

    logger.info(`[Email Consumer] Waiting for messages in ${EMAIL_QUEUE}`);

    channel.consume(
      EMAIL_QUEUE,
      async (msg) => {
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
          // Parse message payload

          const { jobId, recipient } = data;

          // Send email
          const result = await emailHandler(data);
          logger.info(`[Email] To: ${recipient}, Subject: ${result?.subject || '(no subject)'}`);
          logger.info(`[Job ${jobId}] Completed`);

          // Update job status in DB
          await connection.query(
            'UPDATE job_statuses SET status = ? WHERE job_id = ?',
            ['completed', jobId]
          );

          channel.ack(msg);
        } catch (err) {
          const retryCount = msg.properties.headers?.['x-retry'] || 0;
          const jobId = data?.jobId || 'unknown';

          if (data && retryCount < MAX_RETRIES) {
            const delay = RETRY_TIMEOUTS[retryCount];

            setTimeout(() => {
              channel.sendToQueue(
                EMAIL_QUEUE,
                Buffer.from(JSON.stringify(data)),
                {
                  headers: { 'x-retry': retryCount + 1 },
                  persistent: true
                }
              );
            }, delay);

            logger.warn(`[Retry] Job ${jobId} retry ${retryCount + 1}/${MAX_RETRIES} after ${delay}ms`);
          } else {
            console.warn("ELSE CATCH",connection ? true : false,jobId)
            if (connection && jobId !== 'unknown') {
              logger.log(`DB update for jobID: ${jobId}`);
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

          channel.ack(msg); // Always ack to prevent stuck messages
        }
      },
      { noAck: false }
    );
  } catch (err) {
    logger.error(`Email Worker Failed to Start: ${err.message}`);
    setTimeout(emailConsumer, 5000); // Retry starting after 5s
  }
}

module.exports = emailConsumer;
