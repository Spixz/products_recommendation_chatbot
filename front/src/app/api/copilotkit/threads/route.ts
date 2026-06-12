import { NextRequest, NextResponse } from "next/server";

export const GET = (_req: NextRequest) => {
  return NextResponse.json({
    threads: [],
    nextCursor: null,
  });
};
