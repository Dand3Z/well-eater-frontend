import {getMyProducts} from "../api/products.js";
import {checkAuthLoader} from "../util/auth.js";

export async function loader({ request }) {
    return checkAuthLoader() ?? getMyProducts(undefined, undefined, request.signal);
}
