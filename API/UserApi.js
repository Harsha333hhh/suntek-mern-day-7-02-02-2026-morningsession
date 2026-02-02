import exp from "express"
import { userModel } from '../models/userModel.js'
import { productModel } from '../models/productModel.js'
import {hash,compare} from 'bcrypt'
import jwt from 'jsonwebtoken'
import {verifyToken} from "../middlewares/verifyToken.js"

const userApp = exp.Router();
const productApp = exp.Router();

// ===== USER API ROUTES =====

// get all users
userApp.get("/users", async (req, res) => {
    try {
        const users = await userModel.find();
        res.status(200).json({ users });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// create user 
userApp.post('/users', async (req, res) => {
    try {
        let newUser = req.body
        // hash the password
        let hashedPassword = await hash(newUser.password, 12)
        newUser.password = hashedPassword
        // create new user document
        let newuserDoc = new userModel(newUser)
        await newuserDoc.save()
        res.status(201).json({message: "user created", payload: newuserDoc})
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

// read user by ID
userApp.get("/users/:id", async (req, res) => {
    try {
        // get obj id from url param
        let objId = req.params.id;
        //find user in db
        let userObj = await userModel.findById(objId)
        // send res
        res.status(200).json({message: "user", payload: userObj})
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

// update user 
userApp.put("/users/:id", async (req, res) => {
    try {
        // Get object id from params
        let objId = req.params.id;
        //get modified user from req
        let modifieduser = req.body;
        //make update
        let latestUser = await userModel.findByIdAndUpdate(objId, {$set: {...modifieduser}}, {new: true, runValidators: true})
        // send res
        res.status(200).json({message: "user modified", payload: latestUser})
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// delete user by id
userApp.delete("/users/:id", async (req, res) => {
    try {
        // get obj id
        let objId = req.params.id;
        //delete user by id 
        let deleteduser = await userModel.findByIdAndDelete(objId);
        res.status(200).json({message: "user removed", payload: deleteduser});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ===== PRODUCT API ROUTES =====

// get all products
productApp.get("/product", async (req, res) => {
    try {
        const products = await productModel.find();
        res.status(200).json({ products });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// create product
productApp.post("/product", async (req, res) => {
    try {
        let newProduct = req.body;
        let newProductsDoc = new productModel(newProduct);
        await newProductsDoc.save();
        res.status(201).json({message: "product added", payload: newProductsDoc});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

// find product by id 
productApp.get("/product/:id", async (req, res) => {
    try {
        let productId = req.params.id;
        let productObj = await productModel.findById(productId);
        res.status(200).json({message: "product found", payload: productObj});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// delete product by id
productApp.delete("/product/:id", async (req, res) => {
    try {
        let productId = req.params.id;
        let deletedProduct = await productModel.findByIdAndDelete(productId);
        res.status(200).json({message: "the product is deleted", payload: deletedProduct});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

export { userApp, productApp };

// user authentication(login) route
userApp.post("/auth", async (req, res) => {
//let{username,password}=req.body;
let userCred=req.body;
let userOfDB=await userModel.findOne({username:userCred.username})
if(userOfDB===null){
    return res.status(404).json({message:"invalid username"})
}
//compare passwords
let status=await compare(userCred.password,userOfDB.password)
// if passwords not matched 
if(status===false){
    return res.status(404).json({message:"invalid password"});
}
//create signed token
let signedToken=jwt.sign({username:userCred.username},'secretkey',{expiresIn:"10d"})

res.cookie("token",signedToken,{httpOnly:true,//it is http only cookie,
   secure:false,
sameSite:"lax"//l0ax is used for moderate level security with few restrictions
 })
// send token in res
res.status(200).json({message:"login success"})
})

// test route (protected)

userApp.get("/test",verifyToken,(req,res)=>{
    res.json({message:"test route"})
})
