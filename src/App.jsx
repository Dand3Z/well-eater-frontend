import "./App.css";
import {createBrowserRouter, RouterProvider} from "react-router-dom";
import RootLayout from "./pages/Root.jsx";
import HomePage from "./pages/Home.jsx";
import DietWeekPage from "./pages/DietWeek.jsx";
import {loadDiet} from "./pages/DietWeek.api.js";
import AuthenticationPage from "./pages/Authentication.jsx";
import {action as authAction} from "./pages/Authentication.api.js";
import {action as logoutAction} from "./pages/Logout.jsx";
import {tokenLoader} from "./util/auth.js";
import {loader as dietDayLoader} from "./pages/DietDay.api.js";
import {loader as mealLoader} from "./pages/Meal.api.js";
import {loader as myProductsLoader} from "./pages/MyProducts.api.js";
import {loader as adminPageLoader} from "./pages/Admin.api.js";
import DietDays from "./components/diet/DietDays.jsx";
import DietDayPage from "./pages/DietDay.jsx";
import MealPage from "./pages/Meal.jsx";
import {initDietDayAction} from "./components/diet/DietDayGeneral.api.js";
import MyProductsPage from "./pages/MyProducts.jsx";
import ProductBase from "./pages/ProductBase.jsx";
import AdminPage from "./pages/Admin.jsx";
import Error from "./pages/Error.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <Error />,
    id: "root",
    loader: tokenLoader,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "auth",
        element: <AuthenticationPage />,
        action: authAction,
      },
      {
        path: "products",
        element: <ProductBase />
      },
      {
        path: "diet/:date?",
        element: <DietWeekPage />,
        loader: loadDiet,
        action: initDietDayAction,
        shouldRevalidate: () => true,
        children: [
          {
            index: true,
            element: <DietDays />
          },
          {
            path: "day/:dietDayId",
            element: <DietDayPage />,
            loader: dietDayLoader,
            shouldRevalidate: () => true,
            children: [
              {
                index: true,
              },
              {
                path: "meal/:mealId",
                element: <MealPage />,
                loader: mealLoader,
              }
            ]
          }
        ]
      },
      {
        path: "my-products",
        element: <MyProductsPage />,
        loader: myProductsLoader,
      },
      {
        path: "admin-panel",
        element: <AdminPage />,
        loader: adminPageLoader,
      },
      {
        path: "logout",
        action: logoutAction,
      },
    ],
  },
]);

function App() {
  return (
    <div className="main-container">
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
