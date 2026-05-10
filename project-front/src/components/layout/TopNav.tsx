import pawLogo from "../../assets/paw_nukki.png";

type TopNavProps = {
  active: "home" | "breeds";
  hidden: boolean;
};

const navItems = [
  { href: "#/", label: "유기동물 찾기", key: "home" },
  { href: "#/breeds", label: "품종 도감", key: "breeds" },
] as const;

export function TopNav({ active, hidden }: TopNavProps) {
  return (
    <header className={`top-nav${hidden ? " is-hidden" : ""}`}>
      <a className="brand" href="#/" aria-label="홈으로 이동">
        <img className="brand-mark" src={pawLogo} alt="Pet Match" />
      </a>

      <nav aria-label="주요 메뉴">
        {navItems.map((item) => (
          <a
            aria-current={active === item.key ? "page" : undefined}
            href={item.href}
            key={item.key}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
