import { useSite } from '@rspress/core/runtime';

export default function SiteLogo() {
  const { site } = useSite();
  return (
    <span className="rx-site-logo">
      <img src={site.logo} alt={site.title} width="1160" height="316" />
    </span>
  );
}
