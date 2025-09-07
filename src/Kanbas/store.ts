import { configureStore } from "@reduxjs/toolkit";
import modulesReducer from "./Courses/Modules/reducer";
import accountReducer from "./Courses/Account/reducer";
import bbl from "./Courses/Assignments/reducer"
const store = configureStore({
  reducer: {
    modulesReducer,
    accountReducer,
    bbl,
  },
});
export default store;
