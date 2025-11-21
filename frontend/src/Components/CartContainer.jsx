import CartCard from "./CartCard";

//CartContainer component: displays entire cart area
export default function CartContainer({
    cart,                       //array of {id, product, currentPrice, quantity, image}
    handleRemoveFromCart,       
    handleAddQuantity,
    handleRemoveQuantity,
    handleEmptyCart,
    cartTotal,                  //pre-processed total string 
}) {
    return (
        <div className = "CartContainer">
            <h1>Cart items: {cart.length}</h1>
            <p>{cart.length === 0 && "No items in cart"}</p>  {/**if cart is empty, display cart is empty */}
            {cart.map((item) => 
            <CartCard 
                key={item._id}   
                {...item}   //id, product, quantity, image, currentPrice
                handleRemoveFromCart = {handleRemoveFromCart}
                handleAddQuantity = {handleAddQuantity}
                handleRemoveQuantity = {handleRemoveQuantity}
            />)}
            {cart.length > 0 && <div className = "CartListBtns">    {/**if there are items in the cart, display buttons div*/}
                <button onClick = {handleEmptyCart} className = "RemoveButton">Empty Cart</button>
                <button id = "BuyButton">CheckOut: ${cartTotal}</button>
            </div>}
        </div>
    );
}