const mysql=require('mysql2/promise');
const {DB_HOST, DB_USER, DB_PASSWORD, DB_NAME}=process.env;

async function connectDB(){
    try{
        const connection=await mysql.createConnection({
            host:DB_HOST,
            user:DB_USER,
            password:DB_PASSWORD,
            database:DB_NAME
        });
        return connection;
    }catch(error){
        console.log(error);
    }
}
module.exports={connectDB};
