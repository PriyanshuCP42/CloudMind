import {Queue} from 'bullmq';
import IORedis from 'ioredis';
import 'dotenv/config.js';

const connection = new IORedis(process.env.REDIS_URL,{      // new IORedis(...)-> actually connect to Redis running on my computer
    maxRetriesPerRequest:null      //-> tell ioredis not to crash if Redis is temporaily busy.

})

export const aiQueue=new Queue('aiQueue',{connection});

