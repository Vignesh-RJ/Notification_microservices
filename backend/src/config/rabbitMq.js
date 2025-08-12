const amqp = require('amqplib');
const logger = require('../logger');

let connection, channel;

async function connectRabbitMQ() {
    if (connection && channel) return { connection, channel };

    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();
        logger.info("Connected to RabbitMQ");
        return { connection, channel };
    } catch (error) {
        logger.error(`RabbitMQ connection error: ${error.message}`);
        throw error;
    }
}

module.exports = { connectRabbitMQ };
