import QuantityCounter from "./QuantityCounter";

//CardCard component. renders 1 item in cart array
export default function CartCard({
    _id,                     //product id
    product,                //product name
    quantity,               //num items in cart
    currentPrice,           //unit price
    image,
    handleRemoveFromCart,
    handleAddQuantity,
    handleRemoveQuantity,
}){

    return (
        <div className = "CartCard">
            <div className = "CartCardInfo">
                <img src={image}/>
                <p>{product}</p>
                <p>${currentPrice.toFixed(2)}</p>
                <QuantityCounter
                    productQuantity = {quantity}
                    _id = {_id}
                    mode = "cart"
                    handleAddQuantity = {handleAddQuantity}
                    handleRemoveQuantity = {handleRemoveQuantity}
                />
            </div>
            <div className = "CartCardInfo">
                <p>Total: ${(quantity * currentPrice).toFixed(2)}</p>
                <button
                    className = "RemoveButton"
                    onClick = {() => handleRemoveFromCart({_id})}
                >
                Remove 
                </button>
            </div>
        </div>
    );
}