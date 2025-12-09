import React, { useEffect, useMemo, useState } from "react";
import Styles from "./HistoricalFiguresPage.module.css";
import { Timeline } from "../../shared/ui/Timeline/Timeline";
import { HistoricalFigureCard } from "./HistoricalFigureCard/HistoricalFigureCard";
import Breadcrumbs from "../../shared/ui/Breadcrumbs/Breadcrumbs";
import API, { HistoricalFiguresAPI } from "../../shared/const/api";
import { routes } from "../../shared/const";
import placeholderImage from "../../shared/assets/images/images.jpeg";

const formatYears = (birthYear, deathYear) => {
  if (birthYear && deathYear) return `${birthYear}-${deathYear}`;
  if (birthYear) return `${birthYear}-наст. время`;
  if (deathYear) return `?- ${deathYear}`;
  return "Даты неизвестны";
};

const parseYear = (dateString) => {
  if (!dateString) return null;
  const year = new Date(dateString).getFullYear();
  return Number.isNaN(year) ? null : year;
};

const buildName = (figure) =>
  figure.full_name ||
  [figure.last_name, figure.first_name, figure.middle_name]
    .filter(Boolean)
    .join(" ")
    .trim() ||
  "Без имени";

const makeAbsolute = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API.baseURL}/${url.replace(/^\/+/, "")}`;
};

const getImage = (figure) => {
  const raw =
    figure.image ||
    figure.images?.[0]?.image_url ||
    figure.images?.[0]?.image ||
    null;
  return makeAbsolute(raw) || placeholderImage;
};

const normalizeFigure = (figure) => {
  const birthYear = parseYear(figure.birth_date);
  const deathYear = parseYear(figure.death_date);
  const century = birthYear ? Math.floor(birthYear / 100) * 100 : "unknown";

  return {
    id: figure.id,
    name: buildName(figure),
    years: formatYears(birthYear, deathYear),
    description: figure.description || "",
    image: getImage(figure),
    century,
    birthYear,
  };
};

export function HistoricalFiguresPage() {
  const [figures, setFigures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCentury, setActiveCentury] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadFigures = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await HistoricalFiguresAPI.list();
        if (!isMounted) return;
        const figuresArray = Array.isArray(data) ? data : data?.results || [];
        setFigures(figuresArray);
      } catch (err) {
        console.error("Не удалось загрузить исторических личностей", err);
        if (isMounted) {
          setError("Не удалось загрузить исторических личностей. Попробуйте обновить страницу.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadFigures();
    return () => {
      isMounted = false;
    };
  }, []);

  const { figuresByCentury, sortedCenturies, centuriesForTimeline } = useMemo(() => {
    const grouped = {};
    figures
      .map(normalizeFigure)
      .forEach((figure) => {
        const key = figure.century ?? "unknown";
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(figure);
      });

    const sorted = Object.keys(grouped).sort((a, b) => {
      if (a === "unknown") return 1;
      if (b === "unknown") return -1;
      return parseInt(a, 10) - parseInt(b, 10);
    });

    const centuriesList = sorted
      .filter((c) => c !== "unknown")
      .map((c) => ({
        id: String(c),
        label: `${Math.floor(parseInt(c, 10) / 100) + 1} век`,
        startYear: parseInt(c, 10),
        endYear: parseInt(c, 10) + 99,
      }));

    if (grouped.unknown) {
      centuriesList.push({
        id: "unknown",
        label: "Без даты",
        startYear: null,
        endYear: null,
      });
    }

    return {
      figuresByCentury: grouped,
      sortedCenturies: sorted,
      centuriesForTimeline: centuriesList,
    };
  }, [figures]);

  useEffect(() => {
    if (!centuriesForTimeline.length) return;
    if (!activeCentury || !centuriesForTimeline.some((c) => c.id === activeCentury)) {
      setActiveCentury(centuriesForTimeline[0].id);
    }
  }, [centuriesForTimeline, activeCentury]);

  const breadcrumbsItems = [
    { label: "Главная", to: routes.home },
    { label: "Исторические личности" },
  ];

  const handleCenturyClick = (centuryId) => {
    setActiveCentury(centuryId);
    const section = document.getElementById(`century-${centuryId}`);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <>
        <Breadcrumbs items={breadcrumbsItems} />
        <div className={Styles.HistoricalFiguresPage}>
          <div className={Styles.StatusMessage}>Загрузка исторических личностей...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Breadcrumbs items={breadcrumbsItems} />
        <div className={Styles.HistoricalFiguresPage}>
          <div className={`${Styles.StatusMessage} ${Styles.Error}`}>{error}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Breadcrumbs items={breadcrumbsItems} />
      <div className={Styles.HistoricalFiguresPage}>
        <div className={Styles.ContentLayout}>
          {centuriesForTimeline.length > 0 && (
            <aside className={Styles.Sidebar}>
              <Timeline
                centuries={centuriesForTimeline}
                activeCentury={activeCentury}
                onCenturyClick={handleCenturyClick}
              />
            </aside>
          )}
          <div className={Styles.FiguresGrid}>
            {sortedCenturies.length === 0 ? (
              <div className={Styles.StatusMessage}>Пока нет исторических личностей для отображения.</div>
            ) : (
              sortedCenturies.map((century) => (
                <div key={century} id={`century-${century}`} className={Styles.CenturySection}>
                  <h2 className={Styles.CenturyTitle}>
                    {century === "unknown" ? "Без указания даты" : `${parseInt(century, 10) / 100 + 1} век`}
                  </h2>
                  <div className={Styles.FigureCards}>
                    {figuresByCentury[century].map((figure) => (
                      <HistoricalFigureCard key={figure.id} figure={figure} />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}