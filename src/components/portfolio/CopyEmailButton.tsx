"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/app/page.module.css";

type CopyEmailButtonProps = {
  email: string;
  /** Element whose text gets selected when the clipboard is unavailable. */
  selectId: string;
};

export function CopyEmailButton({ email, selectId }: CopyEmailButtonProps) {
  const [status, setStatus] = useState("Copy");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      const target = document.getElementById(selectId);
      if (target) {
        window.getSelection()?.selectAllChildren(target);
        setStatus("Selected");
      } else {
        setStatus("Copy unavailable");
      }
    }

    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("Copy"), 2000);
  };

  return (
    <button aria-live="polite" className={styles.copy} onClick={copyEmail} type="button">
      {status}
    </button>
  );
}
