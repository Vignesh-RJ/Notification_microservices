const amqp = require('amqplib');
const logger = require('../logger');
require('dotenv').config();

const RABBITMQ_URL = process.env.RABBITMQ_URL;

async function notificationProducer(queue, message) {
  let connection;
  try {
    connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();

    await channel.assertQueue(queue, { durable: true });
    const headers = {
      'x-retry': 0,
    };

    channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), {
      persistent: true,
      headers,
    });

    logger.info(`Message sent to ${queue}: ${JSON.stringify(message)} with headers: ${JSON.stringify(headers)}`);

    setTimeout(() => {
      channel.close().catch((err) => logger.error('Failed to close channel:', err));
      connection.close().catch((err) => logger.error('Failed to close connection:', err));
    }, 500);
  } catch (error) {
    logger.error(`Failed to send message to queue ${queue}: ${error.message}`);
  }
}

module.exports = notificationProducer;
