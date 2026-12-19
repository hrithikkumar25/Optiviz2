import { NextResponse } from "next/server";
import { SPRING_BOOT_URL } from "@/lib/spring-api";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const res = await fetch(`${SPRING_BOOT_URL}/api/interview/parse-cv`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("Spring Boot CV parse proxy error:", error);
    return NextResponse.json(
      { error: "Spring Boot backend is unavailable on port 8080." },
      { status: 502 }
    );
  }
}
