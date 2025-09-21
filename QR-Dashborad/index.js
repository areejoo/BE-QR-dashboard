const express=require('express')
const app=express();
const userRoutes = require('./routes/userRoutes'); 
const permissionRoutes = require('./routes/permissionRoutes'); 
const roleRoutes = require('./routes/roleRoutes'); 
const restaurantRoutes = require('./routes/restaurantRoutes'); 
const categoryRoutes = require('./routes/categoryRoutes'); 
const kitchenRoutes = require('./routes/kitchenRoutes'); 
const productRoutes = require('./routes/productRoutes');
const offerRoutes = require('./routes/offerRoutes');

const cors = require("cors");
require('dotenv').config();

const mongoose=require('mongoose')


app.use(express.json())
app.use(cors())


//mongoose.set("bufferCommands", false);
 mongoose.connect("mongodb+srv://admin:admin@cluster0ter.shofr9n.mongodb.net/Test?retryWrites=true&w=majority").then(
 ()=>{
    console.log("connect");
 }   
).catch((error)=>{console.log(error);})

app.use(express.json())
app.use(express.urlencoded({extended:false}))

app.use('/api/users', userRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/kitchens', kitchenRoutes);
app.use('/api/products', productRoutes);
app.use('/api/offers', offerRoutes);
app.listen(3000,'localhost')
