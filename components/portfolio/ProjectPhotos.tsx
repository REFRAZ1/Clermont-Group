"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./portfolio.module.css";

export default function ProjectPhotos({ photos, title }: { photos: string[]; title: string }) {
  const [selected, setSelected] = useState(0);
  if (!photos.length) return null;

  return (
    <div className={styles.gallery}>
      <a className={styles.mainPhoto} href={photos[selected]} target="_blank" rel="noreferrer"
        aria-label={`Відкрити фото ${selected + 1} у повному розмірі в новій вкладці`}>
        <Image src={photos[selected]} alt={`${title} — фото ${selected + 1}`} fill
          loading="eager" sizes="(min-width: 1660px) 700px, (min-width: 760px) 45vw, 95vw"/>
      </a>
      {photos.length > 1 && (
        <div className={styles.thumbnails} role="group" aria-label="Фото роботи">
          {photos.map((src, index) => (
            <button key={src} type="button" aria-label={`Показати фото ${index + 1}`}
              aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <Image src={src} alt="" fill sizes="80px"/>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
