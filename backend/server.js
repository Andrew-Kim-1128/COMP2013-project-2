//initializing server
const express = require ("express");
const server = express();
const port = 3000;
const mongoose = require("mongoose");
require("dotenv").config();
const {DB_URI} = process.env;
const cors = require("cors");
const Product = require("./models/product");

//Middleware
server.use(express.json());
server.use(express.urlencoded({extended: true}));
server.use(cors());

//DB connection && server listening
mongoose.connect(DB_URI).then(() => {
    server.listen(port, () => {
        console.log(`Database is connected\nServer is listening on ${port}`);
    });
}).catch((error) => console.log(error.message));

// -----------------------------------------------------------------------------------
//  Routes
// -----------------------------------------------------------------------------------
//(code nearly identical to in class)

//root route
server.get("/", (request, response) => {
    response.send("Server is alive!");
});

//getting all data from products collection
server.get("/products", async (request, response) => {
    try {
        const products = await Product.find();
        response.send(products);
    } catch(error) {
        response.status(500).send({message: error.message});
    }
});

//------------------------- Adding new Product-----------------------------------
//to POST data to mongoDB
server.post("/products", async (request, response) => {
    const {productName, brand, image, price} = request.body;
    const newProduct = new Product({
        productName,
        brand,
        image,
        price
    });

    try {
        await newProduct.save();
        response.status(200).send({message: `Product added successfully on: ${new Date(Date.now())}`});
    } catch(error) {
        response.status(400).send({message: error.message});
    }
});

//------------------------- Deleting existing Product-----------------------------------
//to DELETE an existing product from DB by its id
server.delete("/products/:id", async (request, response) => {
    const {id} = request.params;
    try{
        await Product.findByIdAndDelete(id);
        response.send({message: `Product deleted with id: ${id}`})
    } catch(error) {
        response.status(400).send({message: error.message});
    }
});

//------------------------- Editing existing Product-----------------------------------
//to GET one product by id
server.get("/products/:id", async (request, response) => {
    const {id} = request.params;
    try {
        const productToEdit = await Product.findById(id);
        response.send(productToEdit);
    } catch(error) {
        response.status(500).send({message: error.message});
    }
})

//to PATCH a product by id
server.patch("/products/:id", async (request, response) => {
    const {id} = request.params;
    const {productName, brand, image, price} = request.body;
    try {
        await Product.findByIdAndUpdate(id, {
            productName,
            brand,
            image,
            price,
        });
        response.send({
            message: `Product has been updated with id ${id}`, 
            date: new Date(Date.now()),
        })
    } catch(error) {
        response.status(500).send({message: error.message});
    };
});