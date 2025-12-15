export const privateEnv = {
  /** Development | Production */
  PORT: (process.env.PORT || 3000) as number,
  /** Development | Production */
  NODE_ENV: (process.env.NODE_ENV ?? "development") as "development" | "production" | "test",
  RTSP_URL: (process.env.RTSP_URL ||
    "rtsp://carlotapo:carlotapo123@192.168.86.114:554/stream1") as string,
}
