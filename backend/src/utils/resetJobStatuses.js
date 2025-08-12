const db=require('../config/db');
const cron=require('node-cron');
const logger=require('../logger');
require('dotenv').config();

module.exports=cron.schedule('0 0 * * *', async () => {
    try {
      const [result] = await db.execute(`
        DELETE FROM job_statuses
        WHERE created_at < NOW() - INTERVAL ${process.env.JOB_STATUS_RESET_DAYS} DAY`);
      logger.info(`Deleted ${result.affectedRows} old rows`);
    } catch (err) {
      logger.error('Error deleting old rows:', err);
    }
  });
