const express = require('express');
const cors = require('cors');
const bodyParser = require("body-parser");

const router = express.Router();
const pool = require('../config')

const _urlencoded = express.urlencoded({ extended: false });
router.use(cors());
router.use(bodyParser.json());
router.use(express.static("public"));


//----AllOW ACCESS -----//
router.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  if (req.method === "OPTIONS") {
    res.header("Access-Control-Allow-Methods", "PUT, POST , PATCH, DELETE, GET");
    return res.status(200).json({});
  }
  next();
});


///....Create a Users table......
router.get('/createUser', (req, res)=>{
    let sql =
     `CREATE TABLE Users (id  int AUTO_INCREMENT ,  id SERIAL PRIMARY KEY, username VARCHAR(255), email VARCHAR(255), password VARCHAR(255),
    wallet_address VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP timestamp DATE, PRIMARY KEY (id))`;
    pool.query(sql,(err,result)=>{
       if(err != null){
        res.status(404).send(err);
       }else{
console.log(result);
       res.send("Table was created successfully")
       console.log("Table was created successfully");
       }  
       
    })
   });
   
   ///....Insert Data into the table
   router.put('/registerUser', (req, res) => {

    const {
        webCode,
        subscriptionType,
        subscriptionAmount,
        record_last_update,
        payment_date,
        mpesaReceipt,
        username,
        shopName,
        uid,
        userCategory,
        deviceToken,
        county,
        phone,
        date,
        timestamp,
        lat,
        lng,
    } = req.body;

       let Users =
        {
            webCode,
            subscriptionType,
            subscriptionAmount,
            record_last_update,
            payment_date,
            mpesaReceipt,
            username,
            shopName,
            uid,
            userCategory,
            deviceToken,
            county,
            phone,
            date,
            timestamp,
            lat,
        lng,
         };

         console.log(req.body);
        
       let sql = 'iNSERT INTO Users SET?';
       let query = pool.query(sql, Users,(err, result)=>{
        if(err !=null){
            res.status(404).json(err);
        } else{
            console.log(result);
            res.status(200).json("User was added successfully")
           console.log("User was added successfully");
        } 
       
       });
   })
   
   ///....Fetch Users .........
   router.get('/', (req, res) => {
       let sql = 'SELECT * FROM Users';
       let query = pool.query(sql, (err, result)=>{
        if(err !=null){
           return res.status(404).json(err);
        }
       console.log(result);
       res.status(200).json(result);
       console.log("User fetched");
       });
   })
   
   ///....Select User .........
   router.get('/getUser/:uid/', (req, res) => {
    let uid = req.params.uid;
       let sql = `SELECT * FROM Users WHERE uid = ?`;
       let query = pool.query(sql, [uid], (err, result)=>{
           if(err != null){
            res.status(404).send(err)
           }else {
            console.log(result);
            res.status(200).json(result);
            console.log("User query fetched");
           } 
       
       });
   })


   ////......Search Users...../////
   router.get('/searchUsers', (req, res) => {
    const { query } = req.query; // Retrieve the search query from the client

    if (!query) {
        return res.status(400).send("Search query is required");
    }

    // Full-Text Search Query
    let sql = `
        SELECT id, title, body, description, image, timestamp
        FROM Users
        WHERE MATCH(title, body, description) AGAINST(? IN NATURAL LANGUAGE MODE)
    `;

    pool.query(sql, query, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error searching Users");
        }
        res.status(200).json(results);
    });
});
      
   ///....Update User .........
   router.post('/updateUser/:id/', (req, res) => {
    let User =
    {
    title: req.body.title, 
    body: req.body.body,
    description: req.body.description,
    image: req.body.image, 
    timestamp: new Date
     };
       let sql = `UPDATE  Users SET title = '${User.title}', body = '${User.body}' WHERE id = ${req.params.id}`;
       let query = pool.query(sql, User, (err, result)=>{
           if(err)  res.status(404).send(err);
       console.log(result);
       res.status(201).send("Updated");
       console.log(`User ${User.title} updated`);
       });
   })


   
   ///....CheckExisting User .........
   router.get('/existingUser/:wallet_address/', (req, res) => {
    const wallet_address = req.params.wallet_address;
    const query = "SELECT 1 FROM users WHERE wallet_address = ?";
    pool.query(query, [wallet_address], (err, results) => {
      if (err) {
        console.error("Error executing query:", err);
        return res.status(500).send("Internal Server Error");
      }
  
      if (results.length > 0) {
        res.send({ exists: true, message: `UID ${phone} exists.` });
      } else {
        res.send({ exists: false, message: `UID ${phone} does not exist.` });
      }
    });
     
   })

   


module.exports = router;
