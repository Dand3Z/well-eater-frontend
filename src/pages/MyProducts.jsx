import {loadMyProducts} from "./MyProducts.api.js";

import {useLoaderData} from "react-router-dom";
import MyProductsContent from "../components/my_products/MyProductsContent.jsx";

function MyProductsPage() {
    const loaderData = useLoaderData();

    return <MyProductsContent initData={loaderData} loadPageFunc={loadMyProducts}/>
}

export default MyProductsPage;
