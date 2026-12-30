import "./App.css";
import {createBrowserRouter, RouterProvider} from "react-router-dom";
import RootLayout from "./pages/Root.jsx";
import HomePage from "./pages/Home.jsx";
import {initDietDayAction, loadDiet} from "./pages/DietWeek.api.js";
import {action as authAction} from "./pages/Authentication.api.js";
import {action as logoutAction} from "./pages/Logout.jsx";
import {lazyPage} from "./util/lazyPage.js";
import {checkAuthLoader, tokenLoader} from "./util/auth.js";
import {loader as dietDayLoader} from "./pages/DietDay.api.js";
import {loader as mealLoader} from "./pages/Meal.api.js";
import {loader as myProductsLoader} from "./pages/MyProducts.api.js";
import {loader as adminPageLoader} from "./pages/Admin.api.js";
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
        lazy: lazyPage(() => import("./pages/Authentication.jsx")),
        action: authAction,
      },
      {
        path: "products",
        lazy: lazyPage(() => import("./pages/ProductBase.jsx"))
      },
      {
        path: "diet/:date?",
        lazy: lazyPage(() => import("./pages/DietWeek.jsx")),
        loader: loadDiet,
        action: initDietDayAction,
        shouldRevalidate: () => true,
        children: [
          {
            index: true,
            lazy: lazyPage(() => import("./components/diet/DietDays.jsx"))
          },
          {
            path: "day/:dietDayId",
            lazy: lazyPage(() => import("./pages/DietDay.jsx")),
            loader: dietDayLoader,
            shouldRevalidate: () => true,
            children: [
              {
                index: true,
              },
              {
                path: "meal/:mealId",
                lazy: lazyPage(() => import("./pages/Meal.jsx")),
                loader: mealLoader,
              }
            ]
          }
        ]
      },
      {
        path: "my-products",
        lazy: lazyPage(() => import("./pages/MyProducts.jsx")),
        loader: myProductsLoader,
      },
      {
        path: "admin-panel",
        lazy: lazyPage(() => import("./pages/Admin.jsx")),
        loader: adminPageLoader,
      },
      {
        path: "account",
        lazy: lazyPage(() => import("./pages/Account.jsx")),
        loader: checkAuthLoader,
      },
      {
        path: "privacy",
        lazy: lazyPage(() => import("./pages/Privacy.jsx")),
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
