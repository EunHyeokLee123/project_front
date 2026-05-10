import { useEffect, useRef, useState } from "react";
import type { BannerCardItem } from "./BannerRail";

type SideCarouselProps = {
  actionLabel?: string;
  items: BannerCardItem[];
  onReachEnd?: () => void;
  status: "idle" | "loading" | "success" | "error";
  title: string;
};

export function SideCarousel({
  actionLabel = "보기",
  items,
  onReachEnd,
  status,
  title,
}: SideCarouselProps) {
  const [index, setIndex] = useState(0);
  const activeIndex = items.length ? index % items.length : 0;
  const active = items[activeIndex];
  const hasReachedLast = useRef(false);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((current) => current + 1);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [items.length]);

  useEffect(() => {
    if (!onReachEnd || items.length === 0) return;
    if (activeIndex === items.length - 1) {
      if (!hasReachedLast.current) {
        hasReachedLast.current = true;
        onReachEnd();
      }
    } else {
      hasReachedLast.current = false;
    }
  }, [activeIndex, items.length, onReachEnd]);

  return (
    <aside className="side-carousel" aria-label={title}>
      <div className="side-heading">
        <h2>{title}</h2>
      </div>

      {status === "loading" ? <div className="side-slide skeleton" /> : null}

      {status === "error" ? (
        <p className="state-note">이미지를 불러오지 못했습니다.</p>
      ) : null}

      {status === "success" && !active ? (
        <p className="state-note">표시할 항목이 없습니다.</p>
      ) : null}

      {active ? (
        <SlideCard actionLabel={actionLabel} item={active} key={active.id} />
      ) : null}
    </aside>
  );
}

function SlideCard({
  actionLabel,
  item,
}: {
  actionLabel: string;
  item: BannerCardItem;
}) {
  const content = (
    <>
      {item.imageUrl ? (
        <img alt={item.title} src={item.imageUrl} />
      ) : (
        <span className="image-placeholder">No image</span>
      )}
      <span className="side-copy">
        {item.badge ? <small>{item.badge}</small> : null}
        <strong>{item.title}</strong>
        {item.subtitle ? <em>{item.subtitle}</em> : null}
        <span>{actionLabel}</span>
      </span>
    </>
  );

  if (item.href) {
    return (
      <a
        className="side-slide"
        href={item.href}
        rel={item.target === "_blank" ? "noreferrer" : undefined}
        target={item.target}
      >
        {content}
      </a>
    );
  }

  return (
    <button className="side-slide" onClick={item.onClick} type="button">
      {content}
    </button>
  );
}
