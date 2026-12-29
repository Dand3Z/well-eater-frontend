import {getReportedProducts} from "../api/products.js";
import AdminView from "../components/admin_panel/AdminView.jsx";

import {useLoaderData} from "react-router-dom";

function AdminPage() {
    const loaderData = useLoaderData();
    return <AdminView initData={loaderData} loadPageFunc={getReportedProducts}/>
}

export default AdminPage;
