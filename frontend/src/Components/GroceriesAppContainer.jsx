import { useState, useEffect } from 'react';
import axios from "axios";
import ProductsContainer from './ProductsContainer.jsx';
import CartContainer from './CartContainer.jsx';
import NavBar from './NavBar.jsx';

//impoting assets
import cartEmpty from "../assets/cart-empty.png";
import cartFilled from "../assets/cart-full.png";
import ProductForm from './ProductForm.jsx';

//GroceriesAppContainer component: handles all the logic
export default function GroceriesAppContainer() {
    //States
    //----------------Product Logic(s) setState--------------------------------------------------------------------------
    const [productsData, setProductsData] = useState([]);
    const [productQuantity, setProductQuantity] = useState([]); 

    //Project 1 code (deprecated), does not work because products is empty on first render when retrieving from server 
    //setting state (for products)... tracks per-product quantity starting from 0
    // const [productQuantity, setProductQuantity] = useState(products.map((prod) => {
    //     return {
    //         id: prod.id,
    //         quantity: 0,    //throw away quantity data in database and replace with item count (db contained "junk" quantity... not the quantity i want)
    //     }
    // }));

    //----------------Cart Logic(s) setState==--------------------------------------------------------------------------
    //new state for the cart which starts as an empty array
    //holds items added using handleAddToCart
    const [cart, setCart] = useState([]);
    
    //Project-2 setStates
    const [formData, setFormData] = useState({
        productName: "",
        brand: "",
        image: "",
        price: "",
    });
    const [postResponse, setPostResponse] = useState("");
    const [isEditing, setIsEditing] = useState(false);

    //useEffects
    //useEffect to get data from mongoDB
    useEffect(() => {
        handleProductsDB();
    }, [postResponse]);
    
    //useEffect to rebuild productQuantity state to start at 0, need to useEffect to setProductQuantity now because
    //retrieving products from the server asynchronously
    useEffect(()=> {
        setProductQuantity(
            productsData.map((prod) => {
                return {
                    _id: prod._id,
                    quantity: 0,    //throw away quantity data in database and replace with item count (db contained "junk" quantity... not the quantity i want)
                }
            })
        );
    }, [productsData]); //this effect runs when productsData changes (when DB is modified via form) & at first render
    
    //Importing/GET data from DB
    const handleProductsDB = async() => {
        try{
            const response = await axios.get("http://localhost:3000/products");
            console.log(response);
            setProductsData(response.data);
        }catch(error){
            console.log(error.message);
        }
    };

    //helper function to reset the form
    const resetForm = () => {
        setFormData({
            productName: "",
            brand: "",
            image: "",
            price: "",
        })
    }
    
    //----------------Product Logic(s)----------------------------------------------------------------------------------
    //Project 2 changes: 
    // - updated all code to use mongoDB generated _id instead of id provided in json file
    // - removed data imported from app.jsx and instead uses productsData loaded from mongoDB in handleProductsDB handler
    //parsing data to remove $ from price, parses prices into numbers
    const products = productsData.map((prod) => ({
        ...prod,
        numPrice: parseFloat(prod.price.replace("$", "")),
    }));

    //Merge price + quantity to computer per item total... productQuantity is state array, prodQty is local var
    const newProducts = products.map((prod) => { 
        //find matching product quantity record by Id
        const found = productQuantity.find((prodQuantity)=> prodQuantity._id === prod._id)
        //set quantity to found product's quantity   
        const prodQty = found ? found.quantity : 0;    
        //calc total price
        const total = (prodQty * prod.numPrice).toFixed(2); 
        return {
            ...prod, 
            productQuantity: prodQty, 
            total   //formatted subtotal
        };  //return products, quantity, and total
    });

    //----------------Event handlers ----------------------------------------------------------------------------------
    //productForm handlers---------------------------------------------------------------------------------------------
    //(identical to code from class, except uses message: response.data.message instead of 
    // message: response.data to get around {message: date: } issue)
    //handle the submission of data
    const handleOnSubmit = async(e) => {
        e.preventDefault();
        try{
            if (isEditing) {
                handleOnUpdate(formData._id);
                resetForm();
                setIsEditing(false);
            } else {
                await axios.post("http://localhost:3000/products", formData)
                .then((response) => setPostResponse({message: response.data.message}))
                .then(()=> resetForm());
            }
        } catch(error){
            console.log(error.message);
        }
    }

    //handle the onChange event for the form
    const handleOnChange = (e) => {
        setFormData((prevData) => {
            return {...prevData, [e.target.name]: e.target.value};
        });
    };

    //handle to delete a contact by id
    const handleOnDelete = async(id) => {
        try {
            const response = await axios.delete(`http://localhost:3000/products/${id}`);
            await setPostResponse({message: response.data.message});
        } catch(error) {
            console.log(error.message);
        };
    };

    //handle to edit a contact by id
    const handleOnEdit = async(id) => {
        try {
            const productToEdit = await axios.get(`http://localhost:3000/products/${id}`);
            setFormData({
                productName: productToEdit.data.productName,
                brand: productToEdit.data.brand,
                image: productToEdit.data.image,
                price: productToEdit.data.price,
                _id: productToEdit.data._id,
            });
            setIsEditing(true);
        } catch(error) {
            console.log(error.message);
        };
    };

    //handle updateing the api patch route
    const handleOnUpdate = async (id) => {
        try {
            const result = await axios.patch(`http://localhost:3000/products/${id}`, formData);
            setPostResponse({message: result.data.message, date: result.data.date});
            //rough bug fix: deleted edited item from the cart when it is updated
            //before: could continue adding quantity of item inside cart at pre-updated price if item was in cart
            //sets cartState to previous state, but use filter to remove item with id passed into update handler
            setCart((prev)=> prev.filter((item)=>item._id !== id)); //similar logic to handleRemoveFromCart handler
        } catch(error) {
            console.log(error.message);
        };
    };

    //handlers (both cart and cards)----------------------------------------------------------------------------------
    //handler to add to quantity
    const handleAddQuantity = (productId, mode = "product") => { //set default mode to product to avoid repetition
        if (mode === "product") {   //if handling product
            //add one to the productQuantity state
            setProductQuantity((prev) => prev.map((prod) => {   //set directly to avoid running unnecessary code, takes prev state instead of assigning new var
                if (prod._id === productId) {
                    return {...prod, quantity: prod.quantity + 1};  //return prod, and quantity + 1 if matching Id
                }
                return prod;    //else just return prod with no changes
            }))
        }
        else if (mode === "cart") { //if handling cart (same but cart)
            //add one to the quantity inside cart
            setCart((prev) => prev.map((item) => {
                if (item._id === productId) {
                    return {...item, quantity: item.quantity + 1};
                }
                return item;
            })) 
        }
    };

    //handler to remove quantity
    const handleRemoveQuantity = (productId, mode = "product") => {
        if (mode === "product") {
            //decrease product ctr, prevent going < 0
            setProductQuantity((prev) => prev.map((prod) => {
                if (prod._id === productId && prod.quantity > 0) {
                    return {...prod, quantity: prod.quantity - 1};  //only return decremented if > 0 and matching id
                }
                return prod;
            }))
        }
        else if (mode === "cart") {
            //decrease cart ctr, prevent going < 0
            setCart((prev) => {
                const cartUpdate = prev.map((item) => { 
                if (item._id === productId && item.quantity > 0) {
                    return {...item, quantity: item.quantity - 1};
                }
                return item; 
                });
                return cartUpdate.filter((item) => item.quantity > 0);    //use filter function on cart array to remove if quantity reaches 0
            })
        }
    }

    //function for adding a product to a cart
    const handleAddToCart = (productId) => {
        //find the product data and its chosen quantity
        const currentProduct = newProducts.find((prod) => prod._id === productId);

        //Prevent adding without selecting quantity
        if (currentProduct.productQuantity === 0) {
            alert("Please add quantity before adding to cart!");
            return;
        }
        
        //check if item exists in the cart already
        setCart((prevCart) => { //set the cart accordingly from previous state
            const productInCart = prevCart.find((cartItem) => cartItem._id === currentProduct._id)    //check if product is in the cart already
            
            //if product doesn't already exist in the cart
            if (!productInCart) {
                //add the new item to the cart
                return [...prevCart, 
                    {
                        _id: currentProduct._id,
                        product: currentProduct.productName,
                        currentPrice: currentProduct.numPrice,
                        quantity: currentProduct.productQuantity,
                        image: currentProduct.image,
                    },
                ];
            }

            //if already exists in the cart, merge quantities
            return prevCart.map((cartItem) => {
                if (cartItem._id === currentProduct._id) {    //if id matches
                    return {...cartItem, quantity: cartItem.quantity + currentProduct.productQuantity};
                }
                return cartItem;    //(same logic as quantity handler)
            })
        })
    };

    //Function for removing product from cart 
    const handleRemoveFromCart = (cartItem) => {
        setCart((prev) => prev.filter((item) => item._id !== cartItem._id));  
    };

    //function to empty cart
    const handleEmptyCart = () => setCart([]);  //empties cart by setting cart state back to empty array

    //accumulates sum, for each item in cart: sum + item's price * item's quantity, starting from sum = 0
    //calculate cart total (accumulator, currentVal)                                    //sum = 0
    const cartTotal = cart.reduce((sum, item) => sum + item.currentPrice * item.quantity, 0).toFixed(2);
    
    //--------------NavBar-----------------------------------------------------------------------------------
    const username = "username";
    const navImage = cart.length === 0 ? cartEmpty : cartFilled; //changes cart image on navbar depending on whether cart is empty or not

    //return
    return (
        <div>
            {/**NavBar */}
            <NavBar
                username = {username}
                navImage = {navImage}
            />
            <div className = "GroceriesApp-Container">
                {/**product form (for CRUD operations) */}
                <ProductForm
                    productName = {formData.productName}
                    brand = {formData.brand}
                    image = {formData.image}
                    price = {formData.price}
                    handleOnSubmit={handleOnSubmit}
                    handleOnChange={handleOnChange}
                    isEditing={isEditing}
                    postResponse = {postResponse}   //pass postResponse to display within Form component
                />
                {/**product cards */}
                <ProductsContainer 
                    data={newProducts} 
                    handleAddQuantity = {handleAddQuantity}
                    handleRemoveQuantity = {handleRemoveQuantity}
                    handleAddToCart = {handleAddToCart}
                    //new additions
                    handleOnDelete = {handleOnDelete}
                    handleOnEdit = {handleOnEdit}
                />
                {/**cart */}
                <CartContainer
                    cart = {cart}
                    handleRemoveFromCart = {handleRemoveFromCart}
                    handleAddQuantity = {handleAddQuantity}
                    handleRemoveQuantity = {handleRemoveQuantity}
                    handleEmptyCart= {handleEmptyCart}
                    cartTotal = {cartTotal}
                />
            </div>
        </div>
    );
}