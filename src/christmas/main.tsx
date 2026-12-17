import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@fontsource/im-fell-english/400.css"
import "@fontsource/courier-prime/400.css"
import "@fontsource/courier-prime/700.css"
import "@fontsource-variable/caveat"
import "@fontsource-variable/eb-garamond"
import "@fontsource-variable/eb-garamond/wght-italic.css"
import "./ledger.css"

import { LedgerApp } from "./ledger-app"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LedgerApp />
  </StrictMode>
)
