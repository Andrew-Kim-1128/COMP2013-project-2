import QuantityCounter from "./QuantityCounter";

export default function ProductCard({
  _id,                 //product id
  productName,        //ProductName  
  brand,
  image, 
  numPrice,           //numPrice is the price from database formatted to num
  productQuantity,                  
  handleAddQuantity,
  handleRemoveQuantity,
  handleAddToCart,
  handleOnDelete,
  handleOnEdit,
}) {
  return (
    <div className="ProductCard">
      <div>
        {/** Product Name */}
        <h3>{productName}</h3>
        {/** Product Image */}
        <img src={image}/>
        {/** Brand Name */}
        <p>{brand}</p>
        {/** Quantity Counter*/}
        <QuantityCounter
          productQuantity={productQuantity}  // number currently selected
          _id={_id}
          mode="product"                     // tells handler the mode so QuantityCounter component knows what to change
          handleAddQuantity={handleAddQuantity}
          handleRemoveQuantity={handleRemoveQuantity}
        />
      </div>
      <div>
        {/**Unit price */}
        <p>${numPrice.toFixed(2)}</p>
        {/** Add to Cart button (sends id to GroceriesAppContainer) */}
        <button onClick={() => handleAddToCart(_id)}>
          Add to Cart
        </button>
          <button id = "DelBtn" onClick = {()=> handleOnDelete(_id)}>Delete</button>
          <button id = "EditBtn" onClick = {()=> handleOnEdit(_id)}>Edit</button>
      </div>
    </div>
  );
}