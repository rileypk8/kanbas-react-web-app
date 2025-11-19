import { configureStore } from "@reduxjs/toolkit";
import modulesReducer from "./Courses/Modules/reducer";
import accountReducer from "./Account/reducer";
import bbl from "./Courses/Assignments/reducer";
import quizzesReducer from "./Courses/Quizzes/reducer";
import questionsReducer from "./Courses/Quizzes/Questions/reducer";
const store = configureStore({
  reducer: {
    modulesReducer,
    accountReducer,
    bbl,
    quizzesReducer,
    questionsReducer,
  },
});
export default store;
