import {request} from "../util/http.js";

// Only reads can be cancelled; the backend could finish a cancelled change anyway.

export function getDays(startDate, endDate, signal) {
    return request("/api/user/diet-day/get/by-date", {query: {startDate, endDate}, signal});
}

export function getDay(id, signal) {
    return request(`/api/user/diet-day/get/${encodeURIComponent(id)}`, {signal});
}

export function createDay(dietDate) {
    return request("/api/user/diet-day/create", {method: "POST", body: {dietDate}});
}

export function getMeal(id, signal) {
    return request(`/api/user/meal/get/${encodeURIComponent(id)}`, {signal});
}

// Each change returns the whole meal.

export function addFoodToMeal(mealId, foodId, amount) {
    return request("/api/user/meal/add-food", {method: "POST", body: {mealId, foodId, amount}});
}

export function changeFoodAmount(mealFoodId, amount) {
    return request(`/api/user/meal/edit-food/${mealFoodId}`, {method: "PATCH", body: {amount}});
}

export function removeFoodFromMeal(mealFoodId) {
    return request(`/api/user/meal/delete-food/${mealFoodId}`, {method: "DELETE"});
}
