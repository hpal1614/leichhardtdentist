import { LaunchIcon } from "@sanity/icons";

export function VisitWebsiteAction() {
  return {
    label: "Visit website",
    icon: LaunchIcon,
    onHandle: () => {
      window.open("https://leichhardtdentist.com", "_blank", "noopener,noreferrer");
    },
  };
}
