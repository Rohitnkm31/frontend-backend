import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  useCompleteCourseMutation,
  useGetCourseProgressQuery,
  useInCompleteCourseMutation,
  useUpdateLectureProgressMutation,
} from "@/features/api/courseProgressApi";
import { CheckCircle, CheckCircle2, CirclePlay, Clock, BookOpen } from "lucide-react";
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const CourseProgress = () => {
  const params = useParams();
  const courseId = params.courseId;
  const navigate = useNavigate();
  const videoRef = useRef(null);
  
  const { data, isLoading, isError, refetch } = useGetCourseProgressQuery(courseId);
  const [updateLectureProgress] = useUpdateLectureProgressMutation();
  const [completeCourse, { data: markCompleteData, isSuccess: completedSuccess }] = useCompleteCourseMutation();
  const [inCompleteCourse, { data: markInCompleteData, isSuccess: inCompletedSuccess }] = useInCompleteCourseMutation();

  const [currentLecture, setCurrentLecture] = useState(null);
  const [watchTime, setWatchTime] = useState(0);
  const [lastPosition, setLastPosition] = useState(0);

  useEffect(() => {
    if (completedSuccess) {
      refetch();
      toast.success(markCompleteData?.message || "Course completed!");
    }
    if (inCompletedSuccess) {
      refetch();
      toast.success(markInCompleteData?.message || "Course marked as incomplete");
    }
  }, [completedSuccess, inCompletedSuccess]);

  useEffect(() => {
    if (data?.data?.courseDetails?.lectures && !currentLecture) {
      // Set current lecture based on progress or first lecture
      const currentLectureId = data.data.currentLecture;
      const lectures = data.data.courseDetails.lectures;
      
      if (currentLectureId) {
        const lecture = lectures.find(l => l._id === currentLectureId);
        if (lecture) {
          setCurrentLecture(lecture);
          setLastPosition(lecture.progress?.lastPosition || 0);
        }
      } else if (lectures.length > 0) {
        setCurrentLecture(lectures[0]);
      }
    }
  }, [data, currentLecture]);

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
    </div>
  );
  
  if (isError) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-red-500">Failed to load course details</p>
    </div>
  );

  const { courseDetails, progress, completed, progressPercentage, totalWatchTime } = data.data;
  const { courseTitle } = courseDetails;

  const isLectureCompleted = (lectureId) => {
    return progress.some((prog) => prog.lectureId === lectureId && prog.viewed);
  };

  const getLectureProgress = (lectureId) => {
    return progress.find((prog) => prog.lectureId === lectureId);
  };

  const handleVideoTimeUpdate = () => {
    if (videoRef.current && currentLecture) {
      const currentTime = videoRef.current.currentTime;
      const duration = videoRef.current.duration;
      
      setWatchTime(currentTime);
      setLastPosition(currentTime);

      // Auto-save progress every 10 seconds
      if (Math.floor(currentTime) % 10 === 0) {
        updateLectureProgress({
          courseId,
          lectureId: currentLecture._id,
          watchTime: currentTime,
          lastPosition: currentTime,
          completed: false
        });
      }

      // Mark as completed if watched 90% or more
      if (duration && currentTime / duration >= 0.9) {
        const lectureProgress = getLectureProgress(currentLecture._id);
        if (!lectureProgress?.viewed) {
          handleLectureProgress(currentLecture._id, true);
        }
      }
    }
  };

  const handleVideoEnded = () => {
    if (currentLecture) {
      handleLectureProgress(currentLecture._id, true);
    }
  };

  const handleLectureProgress = async (lectureId, completed = false) => {
    try {
      await updateLectureProgress({
        courseId,
        lectureId,
        watchTime: watchTime,
        lastPosition: lastPosition,
        completed
      });
      refetch();
    } catch (error) {
      console.error("Failed to update progress:", error);
    }
  };

  const handleSelectLecture = (lecture) => {
    // Save current lecture progress before switching
    if (currentLecture && videoRef.current) {
      handleLectureProgress(currentLecture._id, false);
    }

    setCurrentLecture(lecture);
    const lectureProgress = getLectureProgress(lecture._id);
    setLastPosition(lectureProgress?.lastPosition || 0);
    
    // Set video position when it loads
    setTimeout(() => {
      if (videoRef.current && lectureProgress?.lastPosition) {
        videoRef.current.currentTime = lectureProgress.lastPosition;
      }
    }, 500);
  };

  const handleCompleteCourse = async () => {
    await completeCourse(courseId);
  };

  const handleInCompleteCourse = async () => {
    await inCompleteCourse(courseId);
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const initialLecture = currentLecture || (courseDetails.lectures && courseDetails.lectures[0]);

  return (
    <div className="max-w-7xl mx-auto p-4">
      {/* Course Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{courseTitle}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              <span>{courseDetails.lectures?.length || 0} lectures</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{formatTime(totalWatchTime || 0)} watched</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4" />
              <span>{progressPercentage?.toFixed(1) || 0}% complete</span>
            </div>
          </div>
        </div>
        <Button
          onClick={completed ? handleInCompleteCourse : handleCompleteCourse}
          variant={completed ? "outline" : "default"}
          className="min-w-[150px]"
        >
          {completed ? (
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 mr-2" />
              <span>Completed</span>
            </div>
          ) : (
            "Mark as completed"
          )}
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">Course Progress</span>
          <span className="text-sm text-gray-600">{progressPercentage?.toFixed(1) || 0}%</span>
        </div>
        <Progress value={progressPercentage || 0} className="w-full h-2" />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Video Section */}
        <div className="flex-1 lg:w-3/5">
          <Card className="shadow-lg">
            <CardContent className="p-0">
              <div className="aspect-video bg-black rounded-t-lg overflow-hidden">
                {initialLecture?.videoUrl ? (
                  <video
                    ref={videoRef}
                    src={initialLecture.videoUrl}
                    controls
                    className="w-full h-full"
                    onTimeUpdate={handleVideoTimeUpdate}
                    onEnded={handleVideoEnded}
                    onLoadedData={() => {
                      if (videoRef.current && lastPosition > 0) {
                        videoRef.current.currentTime = lastPosition;
                      }
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-white">
                    <p>No video available for this lecture</p>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">
                  {`Lecture ${
                    courseDetails.lectures?.findIndex(
                      (lec) => lec._id === (currentLecture?._id || initialLecture?._id)
                    ) + 1 || 1
                  }: ${currentLecture?.lectureTitle || initialLecture?.lectureTitle || "Loading..."}`}
                </h3>
                {currentLecture?.progress && (
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>Watch time: {formatTime(currentLecture.progress.watchTime || 0)}</span>
                    {currentLecture.progress.lastPosition > 0 && (
                      <span>Last position: {formatTime(currentLecture.progress.lastPosition)}</span>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lecture Sidebar */}
        <div className="flex flex-col w-full lg:w-2/5 border-t lg:border-t-0 lg:border-l border-gray-200 lg:pl-6 pt-6 lg:pt-0">
          <h2 className="font-semibold text-xl mb-4">Course Lectures</h2>
          <div className="flex-1 overflow-y-auto max-h-[600px] space-y-3">
            {courseDetails?.lectures?.map((lecture, index) => {
              const lectureProgress = getLectureProgress(lecture._id);
              const isCompleted = isLectureCompleted(lecture._id);
              const isCurrent = lecture._id === currentLecture?._id;
              
              return (
                <Card
                  key={lecture._id}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    isCurrent ? "ring-2 ring-blue-500 bg-blue-50" : ""
                  }`}
                  onClick={() => handleSelectLecture(lecture)}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3 flex-1">
                      {isCompleted ? (
                        <CheckCircle2 size={20} className="text-green-500 flex-shrink-0" />
                      ) : (
                        <CirclePlay size={20} className="text-gray-500 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm font-medium truncate">
                          Lecture {index + 1}: {lecture.lectureTitle}
                        </CardTitle>
                        {lectureProgress && (
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            {lectureProgress.watchTime > 0 && (
                              <span>{formatTime(lectureProgress.watchTime)} watched</span>
                            )}
                            {lectureProgress.viewed && lectureProgress.viewedAt && (
                              <span>• Completed {new Date(lectureProgress.viewedAt).toLocaleDateString()}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {isCompleted && (
                        <Badge variant="outline" className="bg-green-100 text-green-700 text-xs">
                          Completed
                        </Badge>
                      )}
                      {lectureProgress?.lastPosition > 0 && !isCompleted && (
                        <Badge variant="outline" className="bg-blue-100 text-blue-700 text-xs">
                          {((lectureProgress.lastPosition / (lectureProgress.watchTime || lectureProgress.lastPosition)) * 100).toFixed(0)}%
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseProgress;