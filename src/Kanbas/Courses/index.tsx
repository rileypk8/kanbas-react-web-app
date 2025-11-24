import Assignments from "./Assignments";
import AssignmentEditor from "./Assignments/Editor";
import PeopleTable from "./People/Table";
import Home from "./Home";
import Modules from "./Modules";
import Grades from "./Grades";
import Quizzes from "./Quizzes";
import QuizDetails from "./Quizzes/Details";
import QuizEditor from "./Quizzes/Editor";
import QuizTake from "./Quizzes/Take";
import QuizResults from "./Quizzes/Results";
import CoursesNavigation from "./Navigation";
import { FaAlignJustify } from "react-icons/fa6";
import { Route, Routes, useParams, useLocation } from "react-router";
export default function Courses({ courses }: { courses: any[]; }) {
    const { cid } = useParams();
    const course = courses.find((course) => course._id === cid);
    const { pathname } = useLocation();

    return (
        <div id="wd-courses">
            <h2 className="text-danger">
                <FaAlignJustify className="me-4 fs-4 mb-1" />
                {course && course.name} &gt; {pathname.split("/")[4]}
            </h2>
            <hr />
            <div className="d-flex">
                <CoursesNavigation />
                <div className="w-50">
                    <Routes>
                        <Route path="Home" element={<Home />} />
                        <Route path="Modules" element={<Modules />} />
                        <Route path="Assignments" element={<Assignments />} />
                        <Route path="Assignments/:aid" element={<AssignmentEditor course={cid}/>} />
                        <Route path="Quizzes" element={<Quizzes />} />
                        <Route path="Quizzes/:qid" element={<QuizDetails />} />
                        <Route path="Quizzes/:qid/edit" element={<QuizEditor />} />
                        <Route path="Quizzes/:qid/preview" element={<QuizTake />} />
                        <Route path="Quizzes/:qid/preview/results" element={<QuizResults />} />
                        <Route path="Quizzes/:qid/take" element={<QuizTake />} />
                        <Route path="Quizzes/:qid/results" element={<QuizResults />} />
                        <Route path="People" element={<PeopleTable />} />
                        <Route path="People/:uid" element={<PeopleTable />} />
                        <Route path="Grades" element={<Grades />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
}
