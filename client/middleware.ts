import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const isRecruiterPage =
    pathname.startsWith("/recruiter") &&
    pathname !== "/recruiter/login" &&
    pathname !== "/recruiter/register";

  if (!isRecruiterPage) {
    return NextResponse.next();
  }

  const recruiterToken = request.cookies.get("recruiterToken")?.value;

  if (!recruiterToken) {
    return NextResponse.redirect(new URL("/recruiter/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/recruiter/:path*"],
};
