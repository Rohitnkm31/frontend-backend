import { Button } from "@/components/ui/button";
import React from "react";
import { Link, useParams } from "react-router-dom";
import CourseTab from "./CourseTab";

const EditCourse = () => {
  const { courseId } = useParams();
  
  return (
    <div className="flex-1">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-bold text-xl">
          Add detail information regarding course
        </h1>
        <div className="flex gap-2">
          <Link to="lecture">
            <Button className="hover:text-blue-600" variant="link">Go to lectures page</Button>
          </Link>
          <Link to={`/admin/course/${courseId}/students`}>
            <Button variant="outline">Manage Students</Button>
          </Link>
        </div>
      </div>
      <CourseTab/>
    </div>
  );
};

export default EditCourse;
