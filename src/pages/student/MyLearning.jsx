import React from "react";
import { useLoadUserQuery } from "@/features/api/authApi";
import { useGetStudentProgressSummaryQuery } from "@/features/api/courseProgressApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { BookOpen, Clock, CheckCircle, PlayCircle, TrendingUp } from "lucide-react";

const MyLearning = () => {
  const { data: userData, isLoading: userLoading } = useLoadUserQuery();
  const { data: progressData, isLoading: progressLoading } = useGetStudentProgressSummaryQuery();
  const navigate = useNavigate();

  const isLoading = userLoading || progressLoading;
  const myLearning = userData?.user?.enrolledCourses || [];
  const progressSummary = progressData?.data || [];

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getProgressForCourse = (courseId) => {
    return progressSummary.find(p => p.courseId === courseId);
  };

  const handleContinueCourse = (courseId) => {
    navigate(`/course-progress/${courseId}`);
  };

  const handleViewDetails = (courseId) => {
    navigate(`/course-detail/${courseId}`);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto my-10 px-4">
        <h1 className="font-bold text-3xl mb-8">MY LEARNING</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-32 bg-gray-200 rounded mb-4"></div>
                <div className="h-2 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Calculate overall statistics
  const totalCourses = progressSummary.length;
  const completedCourses = progressSummary.filter(p => p.completed).length;
  const totalWatchTime = progressSummary.reduce((acc, p) => acc + (p.totalWatchTime || 0), 0);
  const averageProgress = totalCourses > 0 
    ? progressSummary.reduce((acc, p) => acc + p.progressPercentage, 0) / totalCourses 
    : 0;

  return (
    <div className="max-w-6xl mx-auto my-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-bold text-3xl">MY LEARNING</h1>
        <Button variant="outline" onClick={() => navigate("/")}>
          Browse More Courses
        </Button>
      </div>

      {/* Statistics Overview */}
      {totalCourses > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="flex items-center p-4">
              <BookOpen className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <p className="text-2xl font-bold">{totalCourses}</p>
                <p className="text-sm text-gray-600">Total Courses</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center p-4">
              <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <p className="text-2xl font-bold">{completedCourses}</p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center p-4">
              <Clock className="h-8 w-8 text-purple-600 mr-3" />
              <div>
                <p className="text-2xl font-bold">{formatTime(totalWatchTime)}</p>
                <p className="text-sm text-gray-600">Total Watch Time</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center p-4">
              <TrendingUp className="h-8 w-8 text-orange-600 mr-3" />
              <div>
                <p className="text-2xl font-bold">{averageProgress.toFixed(1)}%</p>
                <p className="text-sm text-gray-600">Average Progress</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="my-8">
        {isLoading ? (
          <p className="text-center text-gray-600">Loading your courses...</p>
        ) : myLearning.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">No courses enrolled yet</h2>
              <p className="text-gray-600 mb-6">Start your learning journey by enrolling in a course</p>
              <Button onClick={() => navigate("/")}>
                Browse Courses
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myLearning.map((course) => {
              const progress = getProgressForCourse(course._id);
              const progressPercentage = progress?.progressPercentage || 0;
              const isCompleted = progress?.completed || false;
              const lastAccessed = progress?.lastAccessedAt;
              const watchTime = progress?.totalWatchTime || 0;

              return (
                <Card key={course._id} className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg font-semibold line-clamp-2">
                        {course.courseTitle}
                      </CardTitle>
                      <Badge variant={isCompleted ? "default" : progressPercentage > 0 ? "secondary" : "outline"}>
                        {isCompleted ? "Completed" : progressPercentage > 0 ? "In Progress" : "Not Started"}
                      </Badge>
                    </div>
                    {lastAccessed && (
                      <p className="text-sm text-gray-500">
                        Last accessed: {new Date(lastAccessed).toLocaleDateString()}
                      </p>
                    )}
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Course Thumbnail */}
                    <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                      {course.courseThumbnail ? (
                        <img 
                          src={course.courseThumbnail} 
                          alt={course.courseTitle}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <BookOpen className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Progress Information */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-medium">Progress</span>
                        <span className="text-gray-600">{progressPercentage.toFixed(1)}%</span>
                      </div>
                      <Progress value={progressPercentage} className="w-full" />
                      
                      {watchTime > 0 && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>{formatTime(watchTime)} watched</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleContinueCourse(course._id)}
                        className="flex-1"
                        variant={progressPercentage > 0 ? "default" : "outline"}
                      >
                        {progressPercentage > 0 ? (
                          <>
                            <PlayCircle className="h-4 w-4 mr-2" />
                            Continue
                          </>
                        ) : (
                          <>
                            <PlayCircle className="h-4 w-4 mr-2" />
                            Start Course
                          </>
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => handleViewDetails(course._id)}
                      >
                        Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyLearning;