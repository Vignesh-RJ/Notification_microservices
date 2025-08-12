const db = require('../config/db');
const logger = require('../logger');

const createTables = async () => {
  try {
    const connection = await db.connectDB();

    // Create notification_configs table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notification_configs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        api_key VARCHAR(255) NOT NULL,
        user_id VARCHAR(255) NOT NULL,
        channel_type ENUM('telegram','email') NOT NULL,
        prefetch_count INT DEFAULT 1,
        telegram_access ENUM('true','false') NOT NULL DEFAULT 'false',
        email_access ENUM('true','false') NOT NULL DEFAULT 'false',
        template_accesses JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // Create job_statuses table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS job_statuses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_id VARCHAR(255) NOT NULL,
        status ENUM('pending','completed','failed') NOT NULL,
        channel_type ENUM('telegram','email') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP  
      )
    `);

    logger.info('Tables created successfully');
    connection.end();
  } catch (error) {
    logger.error(`Failed to create tables: ${error.message}`);
  }
};

module.exports = { createTables };
