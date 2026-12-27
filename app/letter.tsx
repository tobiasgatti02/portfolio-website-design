"use client"

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import type { Locale } from "./locale"
import styles from "./portfolio.module.css"

const EMAIL = "tobiasgatti02@gmail.com"
const copy = {
  es: { title: "Escribime", from: "Tu mail", subject: "Asunto", message: "Tu mensaje", send: "Enviar", sending: "Enviando…", close: "Cerrar", sent: "Me llegó. Gracias por escribir.", failed: "No se pudo enviar.", instead: "Mandalo desde tu mail" },
  en: { title: "Write to me", from: "Your email", subject: "Subject", message: "Your message", send: "Send", sending: "Sending…", close: "Close", sent: "Got it. Thank you for writing.", failed: "It couldn’t be sent.", instead: "Send it from your own email" },
}
/** Matches the closing transition of .sheet. */
const CLOSING = 380
const stroke = (delay: number, time: number) => ({ "--delay": `${delay}s`, "--time": `${time}s` }) as CSSProperties

/** The email address. It opens a small sheet of paper to write a message on; without JavaScript it is a plain mailto link. */
export function Letter({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const link = useRef<HTMLAnchorElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const timer = useRef<number>(undefined)
  const [page, setPage] = useState<Element | null>(null)
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<"writing" | "sending" | "sent" | "failed">("writing")
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => setPage(link.current?.closest(`.${styles.page}`) ?? null), [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const show = () => {
    if (!dialog.current) return
    window.clearTimeout(timer.current)
    if (!dialog.current.open) dialog.current.showModal()
    // Settle the closed position first, so opening has somewhere to move from.
    dialog.current.getBoundingClientRect()
    setOpen(true)
  }
  const hide = () => {
    setOpen(false)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => dialog.current?.close(), CLOSING)
  }
  const onClose = () => {
    setOpen(false)
    link.current?.focus({ preventScroll: true })
    if (state === "sent") { setState("writing"); setSubject(""); setMessage("") }
  }

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state === "sending") return
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setState("sending")
    try {
      const response = await fetch("/api/message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields), signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw new Error(String(response.status))
      setState("sent")
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(hide, 3600)
    } catch {
      setState("failed")
    }
  }

  return <>
    <a ref={link} href={`mailto:${EMAIL}`} aria-haspopup="dialog" onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      show()
    }}>{EMAIL}</a>
    {page && createPortal(
      <dialog ref={dialog} className={styles.sheet} aria-label={t.title} data-open={open || undefined} onClose={onClose}
        onCancel={(event) => { event.preventDefault(); hide() }}
        onPointerDown={(event) => { if (event.target === event.currentTarget) hide() }}>
        <div className={styles.paper} data-sent={state === "sent" || undefined}>
          <form onSubmit={send} inert={state === "sent"}>
            <h2>{t.title}</h2>
            <label><span>{t.from}</span><span className={styles.field}><input name="email" type="email" autoComplete="email" required maxLength={200} /></span></label>
            <label><span>{t.subject}</span><span className={styles.field}><input name="subject" autoComplete="off" required maxLength={150} value={subject} onChange={(event) => setSubject(event.target.value)} /></span></label>
            <label><span>{t.message}</span><span className={styles.field}><textarea name="message" required maxLength={5000} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} /></span></label>
            <input className={styles.heard} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className={styles.send}>
              <button type="submit" disabled={state === "sending"}><span>{state === "sending" ? t.sending : t.send}</span></button>
              <p role="alert">{state === "failed" && <>{t.failed} <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`}>{t.instead}</a>.</>}</p>
            </div>
          </form>
          <div className={styles.sent} role="status">
            {state === "sent" && <>
              <svg viewBox="0 0 100 80" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-state="play">
                <g filter="url(#brush)">
                  {/* Gives the filter room for the round ends of the brush. */}
                  <rect x="-5" y="-5" width="110" height="90" />
                  <path className={styles.stroke} style={stroke(0.35, 0.75)} pathLength={1} stroke="#4c7d3a" strokeWidth="11" d="M12 43C21 49 29 58 35 68 47 45 64 24 89 10" />
                  <path className={styles.stroke} style={stroke(0.5, 0.7)} pathLength={1} stroke="#86ab57" strokeWidth="2.6" d="M14 40C22 46 30 54 35 62 47 41 64 21 86 9" />
                  <path className={styles.stroke} style={stroke(0.6, 0.7)} pathLength={1} stroke="#2f5a2c" strokeWidth="2" d="M17 48C24 54 30 62 35 71 48 48 66 27 88 14" />
                </g>
              </svg>
              <p>{t.sent}</p>
            </>}
          </div>
          <button type="button" className={styles.close} aria-label={t.close} onClick={hide}>
            <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true"><g filter="url(#brush)"><path strokeWidth="3.4" d="M11 11C17 17 23 23 29 30" /><path strokeWidth="2.6" d="M29.5 10.5C23 17 17 23 10.5 29.5" /></g></svg>
          </button>
        </div>
      </dialog>, page)}
  </>
}
