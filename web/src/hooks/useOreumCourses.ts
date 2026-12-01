"use client";

// 난이도별 코스(GET /oreum-courses)와 지금 고른 단계
import { useState } from "react";
import { fetchOreumCourses } from "@/lib/api";
import type { CourseLevel, Difficulty } from "@/lib/oreum";
import { useLoad } from "./useOreums";

export function useOreumCourses() {
  const { state, retry } = useLoad<CourseLevel[]>(fetchOreumCourses);
  /** 처음엔 쉬움 단계부터 */
  const [level, setLevel] = useState<Difficulty>("easy");
  return { state, retry, level, setLevel };
}
