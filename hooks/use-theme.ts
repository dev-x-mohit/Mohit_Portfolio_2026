"use client"

import { useEffect, useState } from "react"

type Theme = "dark" | "light" | "system"

export function useTheme() {
    const [theme, setTheme] = useState<Theme>("dark")

    useEffect(() => {
        // Load saved theme on mount or default to dark
        const savedTheme = localStorage.getItem("theme") as Theme
        if (savedTheme) {
            setTheme(savedTheme)
        } else {
            setTheme("dark")
        }
    }, [])

    useEffect(() => {
        const root = window.document.documentElement

        let effectiveTheme: "dark" | "light" = "dark"
        if (theme === "system") {
            effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
            localStorage.removeItem("theme")
        } else {
            effectiveTheme = theme
            localStorage.setItem("theme", theme)
        }

        root.dataset.theme = effectiveTheme
        if (effectiveTheme === "dark") {
            root.classList.add("dark")
            root.classList.remove("light")
        } else {
            root.classList.add("light")
            root.classList.remove("dark")
        }
    }, [theme])

    return { theme, setTheme }
}
