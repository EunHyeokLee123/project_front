export type BannerCardItem = {
  badge?: string;
  href?: string;
  id: string;
  imageUrl?: string;
  subtitle?: string;
  target?: "_blank" | "_self";
  title: string;
  onClick?: () => void;
};

type BannerRailProps = {
  actionLabel?: string;
  items: BannerCardItem[];
  status: "idle" | "loading" | "success" | "error";
  title: string;
};

const skeletonItems = ["a", "b", "c", "d"];

export function BannerRail({
  actionLabel = "열기",
  items,
  status,
  title,
}: BannerRailProps) {
  return (
    <section className="banner-rail" aria-labelledby={`${title}-title`}>
      <div className="rail-heading">
        <h2 id={`${title}-title`}>{title}</h2>
        <span>{items.length ? `${items.length}개` : ""}</span>
      </div>

      {status === "loading" ? (
        <div className="rail-scroll">
          {skeletonItems.map((item) => (
            <div className="banner-card skeleton" key={item} />
          ))}
        </div>
      ) : null}

      {status === "error" ? (
        <p className="state-note">배너를 불러오지 못했습니다.</p>
      ) : null}

      {status === "success" && !items.length ? (
        <p className="state-note">표시할 항목이 없습니다.</p>
      ) : null}

      {items.length ? (
        <div className="rail-scroll">
          {items.map((item) => {
            const content = (
              <>
                {item.imageUrl ? (
                  <img alt="" loading="lazy" src={item.imageUrl} />
                ) : (
                  <span className="image-placeholder">No image</span>
                )}
                <span className="banner-copy">
                  {item.badge ? <small>{item.badge}</small> : null}
                  <strong>{item.title}</strong>
                  {item.subtitle ? <em>{item.subtitle}</em> : null}
                </span>
                <span className="banner-action">{actionLabel}</span>
              </>
            );

            return item.href ? (
              <a
                className="banner-card"
                href={item.href}
                key={item.id}
                rel={item.target === "_blank" ? "noreferrer" : undefined}
                target={item.target}
              >
                {content}
              </a>
            ) : (
              <button
                className="banner-card"
                key={item.id}
                onClick={item.onClick}
                type="button"
              >
                {content}
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
