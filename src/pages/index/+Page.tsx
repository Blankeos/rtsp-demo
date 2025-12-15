import { createResource, createSignal, onMount } from "solid-js"
import { useMetadata } from "vike-metadata-solid"
import { honoClient } from "@/lib/hono-client"
import getTitle from "@/utils/get-title"

export default function Page() {
  useMetadata({
    title: getTitle("Home"),
  })

  let canvasRef: HTMLCanvasElement | undefined

  onMount(async () => {
    if (typeof window !== "undefined" && canvasRef) {
      try {
        const { default: JSMpeg } = await import("../../lib/jsmpeg.min.js")

        const url = "ws://localhost:9999"
        // @ts-expect-error
        new JSMpeg.Player(url, {
          canvas: canvasRef,
          autoplay: true,
          audio: true,
        })
      } catch (e) {
        console.error("Failed to load JSMpeg", e)
      }
    }
  })

  const [data] = createResource(async () => {
    const res = await honoClient.todos.$get()
    return res.json()
  })

  return (
    <>
      <div>
        <h1>RTSP Video Stream</h1>
        <div style={{ "margin-bottom": "20px" }}>
          <canvas
            ref={canvasRef}
            width="640"
            height="480"
            style={{ "background-color": "#000", width: "100%", "max-width": "640px" }}
          ></canvas>
        </div>
        <h2>App Info</h2>
        This page is:
        <ul>
          <li>Rendered to HTML.</li>
          <li>
            Interactive. <Counter />
          </li>
          <li>
            Working fetch:{" "}
            {data.loading
              ? "Loading..."
              : data.error
                ? `Error: ${data.error.message}`
                : JSON.stringify(data())}
          </li>
        </ul>
      </div>
    </>
  )
}

function Counter() {
  const [count, setCount] = createSignal(0)

  return (
    <button type="button" onClick={() => setCount((count) => count + 1)}>
      Counter {count()}
    </button>
  )
}
