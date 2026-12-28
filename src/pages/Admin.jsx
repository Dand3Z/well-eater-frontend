import {loadToDeleteProducts} from "./Admin.api.js";
import AdminView from "../components/admin_panel/AdminView.jsx";

import {useLoaderData} from "react-router-dom";

function AdminPage() {
    const loaderData = useLoaderData();
    return <AdminView initData={loaderData} loadPageFunc={loadToDeleteProducts}/>
}

export default AdminPage;
