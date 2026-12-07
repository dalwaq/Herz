import { useLang } from "../i18n";
import { ButtonLink } from "../components/ui";

export function NotFound() {
  const { t } = useLang();
  return (
    <div className="flex flex-col items-center gap-5 p-12 text-center">
      <p className="text-lg">404</p>
      <ButtonLink to="/feed">{t.feed}</ButtonLink>
    </div>
  );
}
