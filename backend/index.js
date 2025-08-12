const express = require('express');
const { v4: uuidv4 } = require('uuid');
const validateInputs = require('./src/utils/inputValidator');
const validateApiKey = require('./src/utils/apiKeyValidator');
const logger = require('./src/logger');
require('dotenv').config();
require('./src/utils/resetJobStatuses');
const db=require('./src/config/db');
const {createTables}=require('./src/models/createTables');
const notificationProducer = require('./src/producers/notificationProducer');
const emailConsumer = require('./src/consumers/emailConsumer');
const telegramConsumer = require('./src/consumers/telegramConsumer');
const port=process.env.PORT || 3000;
const cors = require('cors');

const app = express();   
app.use(express.json());
app.use(cors());

(async()=>{
    await createTables();
    emailConsumer();
    logger.info('Email consumer started');
    telegramConsumer();
    logger.info('Telegram consumer started');
})();



app.post('/notify',async (req, res) => {
  const { api_key, type, recipient, message, url, otp, username, template_id} = req.body;

  const inputError = validateInputs({ api_key, type, recipient, message, url, otp, username, template_id });
  if (inputError) {
    logger.error(`Validation failed: ${inputError}`);
    return res.status(400).json({ error: inputError });
  }


  const apiKeyError = await validateApiKey({ api_key, type, template_id });
  if (apiKeyError) {
    logger.error(`API key validation failed: ${apiKeyError}`);
    return res.status(401).json({ error: apiKeyError });
  }

  const jobId = uuidv4();
  const userId = uuidv4();

  try {
    const connection = await db.connectDB();

    await connection.query(
      'INSERT INTO notification_configs (api_key, user_id, channel_type, prefetch_count) VALUES (?, ?, ?, ?)',
      [api_key, userId, type, 1]
    );


    await connection.query(
      'INSERT INTO job_statuses (job_id, status, channel_type) VALUES (?, ?, ?)',
      [jobId, 'pending', type]
    );

    const messagePayload = {
      recipient,
      message,
      url,
      otp,
      username,
      templateId:Number(template_id),
      jobId,
      userId
    };

    const queue = `${type}_queue`;
    await notificationProducer(queue, messagePayload);

    return res.status(200).json({ message: 'Notification queued', jobId });

  } catch (err) {
    logger.error(`Failed to enqueue message: ${err.message}`);
    return res.status(500).json({ error: err.message });
  }
});

app.patch("/updateAccess",async(req,res)=>{
  const {api_key,type,access}=req.body;
  try{
    const connection = await db.connectDB();
    await connection.query(`UPDATE notification_configs SET ${type}_access = ? WHERE api_key = ?`,[access,api_key]);
    return res.status(200).json({message:"Access updated successfully"});
  }catch(err){
    logger.error(`Failed to update access: ${err.message}`);
    return res.status(500).json({error:"Internal server error"})
  }
})

app.listen(port, () => logger.info(`Server running on port ${port}`));
