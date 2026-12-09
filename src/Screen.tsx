import { type ReactNode, useContext } from "react";
import { HomeLink } from "./router";
import { Spark } from "./Spark";

type Props = {
  title: readonly [string, string];
  progress?: ReactNode;
  back?: { label: string; onClick: () => void };
  action?: { label: string; onClick: () => void; disabled?: boolean; busy?: boolean };
  children: ReactNode;
};

function BarStart({ back, home }: { back: Props["back"]; home: (() => void) | undefined }) {
  if (back) {
    return (
      <button type="button" className="bare" onClick={back.onClick} aria-label={back.label}>
        &larr;
      </button>
    );
  }
  const brand = (
    <>
      <Spark />
      Lichtpuntje
    </>
  );
  if (home) {
    return (
      <button type="button" className="brand" onClick={home}>
        {brand}
      </button>
    );
  }
  return <span className="brand">{brand}</span>;
}

export function Screen({ title, progress, back, action, children }: Props) {
  const home = useContext(HomeLink);
  return (
    <main className="screen">
      <div className="bar">
        <BarStart back={back} home={home} />
        {progress && <span>{progress}</span>}
      </div>
      <h1 className="title">
        <span>{title[0]}</span>
        <span>{title[1]}</span>
      </h1>
      {children}
      {action && (
        <div className="actions">
          <button
            type="button"
            className="pill fill"
            onClick={action.onClick}
            disabled={action.disabled || action.busy}
            aria-busy={action.busy}
          >
            {action.busy && <Spark size={14} className="twinkle" />}
            {action.label}
          </button>
        </div>
      )}
    </main>
  );
}
