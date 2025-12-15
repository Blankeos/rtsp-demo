import ffmpeg from "fluent-ffmpeg"
import { WebSocketServer } from "ws"
import { privateEnv } from "@/env.private"

const WS_PORT = 9999

export function startStreamProxy() {
  console.log(`Starting RTSP proxy on ws://localhost:${WS_PORT}`)
  const wss = new WebSocketServer({ port: WS_PORT })

  // Start FFmpeg
  // We want to stream continuously and broadcast to all connected clients.
  // Note: If no clients are connected, we are still processing ffmpeg.
  // For a simple demo, this is fine. For production, we might want to start/stop on demand.

  const command = ffmpeg(privateEnv.RTSP_URL)
    .inputOptions(["-rtsp_transport tcp", "-re"])
    .outputOptions([
      "-f mpegts",
      "-codec:v mpeg1video",
      "-b:v 1000k",
      "-r 30",
      "-bf 0",
      "-codec:a mp2", // JSMpeg supports MP2 audio
      "-ar 44100",
      "-ac 1",
      "-b:a 128k",
    ])
    .on("start", (commandLine) => {
      console.log(`Spawned Ffmpeg with command: ${commandLine}`)
    })
    .on("error", (err) => {
      console.error(`Ffmpeg error: ${err.message}`)
      // Optional: Restart on error?
    })
    .on("end", () => {
      console.log("Ffmpeg process finished")
    })

  const ffstream = command.pipe()

  ffstream.on("data", (data) => {
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        // WebSocket.OPEN
        client.send(data)
      }
    })
  })

  console.log("Stream proxy setup complete.")
}
