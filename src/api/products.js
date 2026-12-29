import {request} from "../util/http.js";

export function searchProducts(text, page, size, signal) {
    return request("/api/user/food/search/by-text", {query: {text, page, size}, auth: false, signal});
}

export function getMyProducts(page = 0, size = 14, signal) {
    return request("/api/user/food/search/created-by-me", {query: {page, size}, signal});
}

/** Creates a product, or changes the one with the given id. */
export function saveProduct(product, id) {
    return id
        ? request(`/api/user/food/update/${id}`, {method: "PUT", body: product})
        : request("/api/user/food/create", {method: "POST", body: product});
}

/** Users cannot delete products; an administrator decides about reported ones. */
export function reportProduct(id) {
    return request(`/api/user/food/to-delete/mark/${id}`, {method: "PATCH"});
}

export function getReportedProducts(page = 0, size = 9, signal) {
    return request("/api/admin/food/get-all-to-delete", {query: {page, size}, signal});
}

export function keepReportedProduct(product, id) {
    return request(`/api/admin/food/to-delete/unmark/${id}`, {method: "PUT", body: product});
}

export function archiveProduct(id) {
    return request(`/api/admin/food/delete/${id}`, {method: "DELETE"});
}
