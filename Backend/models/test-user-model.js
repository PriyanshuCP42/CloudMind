import pool from "./db.js";
import * as userModel from './userModel.js'

const checkUserModel=async()=>{
    try{
        console.log('🧪 Testing createUser & findUserByEmail...');
        
        const email=`check_${Date.now()}@gmail.com`
        const password_hash='hashed-password-example'

        // create a new user
        const newUser=await userModel.createUser(email,password_hash)
        console.log('✅ Created user:', newUser);

        // finding the same user by email
        const foundUser = await userModel.findUserByEmail(email);
        console.log('🔍 Found user:', foundUser);

    }catch(err){
        console.error('❌ Test failed:', err.message);
    }finally{
        await pool.end() 
    }
}
checkUserModel()