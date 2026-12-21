// Do not import a database client or process request bodies while signups
// are paused. Requests from older pages must also be prevented from writing.
export async function POST() {
  return Response.json(
    { error: 'Newsletter signups are temporarily paused.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
