"use client";

import { AnatomyArtwork, ShapePath, type FigureView } from "@/features/body-map/figure";
import type { BodyRegion } from "@/features/body-map/regions";
import { painAreaShapes, regionConfig } from "@/features/regions";
import type { PainLocationOption } from "@/shared/api/assessment-contract";
import { primaryButton, quietLink } from "@/shared/ui/styles";
import { usePreviewSelect } from "@/shared/ui/use-preview-select";
import { useDictionary } from "@/shared/i18n/dictionary-context";
import { format, formatNodes } from "@/shared/i18n/format";

// Closer view of one region (FR-BM-5, D-28, D-91): the same artwork, cropped
// around the region, front and back side by side. Clickable areas follow the
// drawing's own shapes from the region config. The user picks exactly one
// area (D-36). The picker only reports the area key; it makes no clinical decision.

const VIEWS: FigureView[] = ["front", "back"];

// An area that appears in both views gets one keyboard stop, in its first view.
function firstViewOf(entry: { byView: Record<FigureView, unknown[]> }) {
  return VIEWS.find((v) => entry.byView[v].length > 0);
}

interface Props {
  region: BodyRegion;
  /** Selectable locations from the backend (D-70). Keys map to drawing shapes in the region config. */
  locations: PainLocationOption[];
  onBack: () => void;
  onContinue: (location: PainLocationOption) => void;
}

export function PainLocationPicker({ region, locations, onBack, onContinue }: Props) {
  const t = useDictionary();
  const { active, selected, setSelected, handlersFor } = usePreviewSelect<string>();
  const activeArea = locations.find((l) => l.key === active);
  const selectedArea = locations.find((l) => l.key === selected);
  const config = regionConfig(region.key);
  // Only locations the backend offers, labeled with the backend's text, that the config can draw.
  const available = config
    ? locations
        .map((location) => ({
          area: location,
          byView: Object.fromEntries(
            VIEWS.map((view) => [view, painAreaShapes(config, location.key, view)]),
          ) as Record<FigureView, ReturnType<typeof painAreaShapes>>,
        }))
        .filter((entry) => VIEWS.some((view) => entry.byView[view].length > 0))
    : [];

  function areaClass(key: string) {
    if (selected === key) return "fill-accent stroke-on-stage";
    if (active === key) return "fill-accent/75 stroke-on-stage";
    return "fill-figure-fill-selectable stroke-on-stage";
  }

  function renderView(view: FigureView, title: string) {
    if (!config) return null;
    const crop = config.closerView.crops[view];
    return (
      <figure className="flex flex-col items-center gap-2">
        <svg
          viewBox={`${crop.x} ${crop.y} ${crop.width} ${crop.height}`}
          role="group"
          aria-label={format(t.painLocation.viewLabel, { region: region.label, view: title.toLowerCase() })}
          className="w-full max-w-[300px] select-none"
        >
          {/* Only this region's pain areas show detail; the rest is outline. */}
          <AnatomyArtwork
            views={[view]}
            only={new Set(available.flatMap((entry) => entry.byView[view]))}
          />
          {available.filter((entry) => entry.byView[view].length > 0).map((entry) => {
            const { area } = entry;
            const isPrimary = firstViewOf(entry) === view;
            return (
              <g
                key={area.key}
                role="button"
                tabIndex={isPrimary ? 0 : -1}
                aria-hidden={isPrimary ? undefined : true}
                aria-label={area.label}
                aria-pressed={selected === area.key}
                className="cursor-pointer outline-none [&:focus-visible_path]:stroke-accent"
                {...handlersFor(area.key)}
              >
                {entry.byView[view].map((shape, i) => (
                  <g key={i}>
                    <ShapePath shape={shape} pointerEvents="all" className={areaClass(area.key)} />
                    {/* A wide transparent stroke enlarges the tap target (FR-BM-5). */}
                    <ShapePath
                      shape={shape}
                      pointerEvents="stroke"
                      strokeWidth={12}
                      className="fill-none stroke-transparent"
                    />
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
        <figcaption className="text-sm text-on-stage">{title}</figcaption>
      </figure>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="grid w-full max-w-[680px] grid-cols-2 gap-4 rounded-xl bg-stage p-3 sm:p-5">
        {renderView("front", t.common.front)}
        {renderView("back", t.common.back)}
      </div>

      <p className="max-w-md text-center text-sm text-ink-muted">
        {t.painLocation.pendingReview}
      </p>

      <div className="flex min-h-[88px] w-full max-w-md flex-col items-center gap-3 text-center">
        {selectedArea ? (
          <>
            <p>
              {formatNodes(t.bodyMap.selected, {
                region: <span className="font-medium">{selectedArea.label}</span>,
              })}
            </p>
            <button
              type="button"
              onClick={() => onContinue(selectedArea)}
              className={primaryButton}
            >
              {t.common.continue}
            </button>
          </>
        ) : activeArea ? (
          <>
            <p>{activeArea.label}</p>
            <button
              type="button"
              onClick={() => setSelected(activeArea.key)}
              className={primaryButton}
            >
              {t.painLocation.selectArea}
            </button>
          </>
        ) : (
          <p className="text-ink-muted">{t.painLocation.tapArea}</p>
        )}
        <button
          type="button"
          onClick={onBack}
          className={quietLink}
        >
          {t.painLocation.backToMap}
        </button>
      </div>
    </div>
  );
}
