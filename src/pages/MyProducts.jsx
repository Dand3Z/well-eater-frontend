import {getMyProducts} from "../api/products.js";

import {useLoaderData} from "react-router-dom";
import MyProductsContent from "../components/my_products/MyProductsContent.jsx";

function MyProductsPage() {
    const loaderData = useLoaderData();

    return <MyProductsContent initData={loaderData} loadPageFunc={getMyProducts}/>
}

export default MyProductsPage;
