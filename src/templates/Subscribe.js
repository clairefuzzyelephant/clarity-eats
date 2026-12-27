import addToMailchimp from "gatsby-plugin-mailchimp"
import React, { useState } from "react"
import "../styling/subscribe.css"

export default function Subscribe({ onSuccess }) {
  const [status, setStatus] = useState("idle")

  async function signUpNewsletter(event) {
    event.preventDefault()
    if (status === "pending") return
    const form = event.currentTarget
    setStatus("pending")
    try {
      const response = await addToMailchimp(form.elements.email.value.trim())
      if (response.result === "success") {
        form.reset()
        setStatus("success")
        if (onSuccess) onSuccess()
      } else {
        setStatus("error")
      }
    } catch {
      setStatus("error")
    }
  }

  return (
    <form className="newsletter" onSubmit={signUpNewsletter}>
      <input
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="email address"
        aria-label="Email address"
        readOnly={status === "pending"}
        onChange={() => setStatus("idle")}
      />
      <button
        className="subscribeButton"
        type="submit"
        disabled={status === "pending"}
      >
        {status === "pending" ? "subscribing..." : "subscribe"}
      </button>
      <div role="status">
        {status === "success" && "thanks for subscribing!"}
        {status === "error" && "couldn’t subscribe. please try again."}
      </div>
    </form>
  )
}
