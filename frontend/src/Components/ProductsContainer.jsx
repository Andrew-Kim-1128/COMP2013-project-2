import ProductCard from "./ProductCard";

//ProductsContainer component: renders all products
export default function ProductsContainer({ 
    data,                       //array of merged product objects from container (newProducts from GroceriesAppContainer)
    handleAddQuantity,
    handleRemoveQuantity,
    handleAddToCart,
    handleOnDelete,
    handleOnEdit,
}) {
    return (
        <div className="ProductsContainer">
            {data.map((product) => (    //map out individual products
                <ProductCard 
                key = {product._id} 
                {...product} 
                handleAddQuantity = {handleAddQuantity}
                handleRemoveQuantity = {handleRemoveQuantity}
                handleAddToCart = {handleAddToCart}
                handleOnDelete = {handleOnDelete}
                handleOnEdit = {handleOnEdit}
                />
            ))}
        </div>
    );
}