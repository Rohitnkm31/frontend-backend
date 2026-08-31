import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const COURSE_PROGRESS_API = "http://localhost:8080/api/v1/progress";

export const courseProgressApi = createApi({
  reducerPath: "courseProgressApi",
  baseQuery: fetchBaseQuery({
    baseUrl: COURSE_PROGRESS_API,
    credentials: "include",
  }),
  tagTypes: ["CourseProgress"],
  endpoints: (builder) => ({
    getCourseProgress: builder.query({
      query: (courseId) => ({
        url: `/${courseId}`,
        method: "GET",
      }),
      providesTags: ["CourseProgress"],
    }),
    updateLectureProgress: builder.mutation({
      query: ({ courseId, lectureId, watchTime, lastPosition, completed }) => ({
        url: `/${courseId}/lecture/${lectureId}/view`,
        method: "POST",
        body: { watchTime, lastPosition, completed }
      }),
      invalidatesTags: ["CourseProgress"],
    }),
    completeCourse: builder.mutation({
      query: (courseId) => ({
        url: `/${courseId}/complete`,
        method: "POST"
      }),
      invalidatesTags: ["CourseProgress"],
    }),
    inCompleteCourse: builder.mutation({
      query: (courseId) => ({
        url: `/${courseId}/incomplete`,
        method: "POST"
      }),
      invalidatesTags: ["CourseProgress"],
    }),
    getStudentProgressSummary: builder.query({
      query: () => ({
        url: "/summary",
        method: "GET"
      }),
      providesTags: ["CourseProgress"],
    }),
    resumeCourse: builder.query({
      query: (courseId) => ({
        url: `/${courseId}/resume`,
        method: "GET"
      }),
    }),
  }),
});

export const {
  useGetCourseProgressQuery,
  useUpdateLectureProgressMutation,
  useCompleteCourseMutation,
  useInCompleteCourseMutation,
  useGetStudentProgressSummaryQuery,
  useResumeCourseQuery
} = courseProgressApi;