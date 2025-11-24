import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import * as enrollmentClient from "../Enrollments/client";

export default function Dashboard(
  { courses, course, setCourse, addNewCourse, deleteCourse, updateCourse }: {
    courses: any[]; course: any; setCourse: (course: any) => void;
    addNewCourse: () => void; deleteCourse: (course: any) => void;
    updateCourse: () => void;
  }) {

  const { currentUser } = useSelector((state: any) => state.accountReducer);
  const isFaculty = currentUser?.role === "FACULTY";
  const isAdmin = currentUser?.role === "ADMIN";
  const hasFacultyPermissions = isFaculty || isAdmin;
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [showEnrollModal, setShowEnrollModal] = useState(false);

  const loadEnrollments = useCallback(async () => {
    if (currentUser && !isAdmin) {
      const courseIds = await enrollmentClient.getUserCourses(currentUser._id);
      setEnrolledCourseIds(courseIds);
    }
  }, [currentUser, isAdmin]);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const displayCourses = isAdmin
    ? courses
    : courses.filter((c) => enrolledCourseIds.includes(c._id));

  const unenrolledCourses = courses.filter((c) => !enrolledCourseIds.includes(c._id));

  const handleEnroll = async (courseId: string) => {
    if (!currentUser) return;
    await enrollmentClient.enrollInCourse(currentUser._id, courseId);
    setShowEnrollModal(false);
    loadEnrollments();
  };

  const handleUnenroll = async (courseId: string) => {
    if (!currentUser) return;
    const message = isFaculty
      ? "Are you sure you want to stop teaching this course?"
      : "Are you sure you want to drop this course?";
    if (window.confirm(message)) {
      await enrollmentClient.unenrollFromCourse(currentUser._id, courseId);
      loadEnrollments();
    }
  };

  return (

    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1> <hr />
      {hasFacultyPermissions && (
        <>
          <h5>New Course
            <button className="btn btn-primary float-end"
              id="wd-add-new-course-click"
              onClick={addNewCourse} > Add </button>
            <button className="btn btn-warning float-end me-2"
              onClick={updateCourse} > Update </button>

          </h5><br />

          <input value={course.name} className="form-control mb-2"
            onChange={(e) => setCourse({ ...course, name: e.target.value })} />
          <textarea value={course.description} className="form-control"
            onChange={(e) => setCourse({ ...course, description: e.target.value })} />
          <hr />
        </>
      )}

      <h2 id="wd-dashboard-published">
        {isAdmin ? "All Courses" : isFaculty ? "Teaching" : "Enrolled Courses"} ({displayCourses.length})
      </h2> <hr />
      <div id="wd-dashboard-courses" className="row">
        <div className="row row-cols-1 row-cols-md-5 g-4">
          {displayCourses.map((course) => (
            <div key={course._id} className="wd-dashboard-course col" style={{ width: "300px" }}>
              <Link to={`/Kanbas/Courses/${course._id}/Home`} className="text-decoration-none" >
                <div className="card rounded-3 overflow-hidden">
                  <img src={`/images/${course.image}`} height="{160}" />
                  <div className="card-body">
                    <span className="wd-dashboard-course-link"
                      style={{ textDecoration: "none", color: "navy", fontWeight: "bold" }} >
                      {course.name}
                    </span>
                    <p className="wd-dashboard-course-title card-text" style={{ maxHeight: 53, overflow: "hidden" }}>
                      {course.description}
                    </p>
                    <button className="btn btn-primary">Go</button>
                    {isAdmin && (
                      <>
                        <button onClick={(event) => {
                          event.preventDefault();
                          deleteCourse(course._id);
                        }} className="btn btn-danger float-end"
                          id="wd-delete-course-click">
                          Delete
                        </button>
                        <button id="wd-edit-course-click"
                          onClick={(event) => {
                            event.preventDefault();
                            setCourse(course);
                          }}
                          className="btn btn-warning me-2 float-end" >
                          Edit
                        </button>
                      </>
                    )}
                    {!isAdmin && (
                      <button onClick={(event) => {
                        event.preventDefault();
                        handleUnenroll(course._id);
                      }} className="btn btn-danger float-end">
                        {isFaculty ? "Drop" : "Unenroll"}
                      </button>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          ))}

          {!isAdmin && (
            <div className="wd-dashboard-course col" style={{ width: "300px" }}>
              <div className="card rounded-3 overflow-hidden">
                <div className="card-body d-flex flex-column align-items-center justify-content-center"
                     style={{ minHeight: "200px" }}>
                  <button
                    className="btn btn-lg btn-primary w-100"
                    onClick={() => setShowEnrollModal(true)}
                    disabled={unenrolledCourses.length === 0}
                  >
                    {isFaculty ? "+ Teach a course" : "+ Enroll in a course"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enrollment Modal */}
      {showEnrollModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{isFaculty ? "Teach a Course" : "Enroll in a Course"}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowEnrollModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="list-group">
                  {unenrolledCourses.map((c) => (
                    <button
                      key={c._id}
                      className="list-group-item list-group-item-action"
                      onClick={() => handleEnroll(c._id)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

