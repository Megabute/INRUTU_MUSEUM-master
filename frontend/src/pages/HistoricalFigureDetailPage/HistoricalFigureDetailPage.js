import React, { useEffect, useMemo, useState } from "react";
import Styles from "./HistoricalFigureDetailPage.module.css";
import { useParams } from "react-router-dom";
import Breadcrumbs from "../../shared/ui/Breadcrumbs/Breadcrumbs";
import API, { HistoricalFiguresAPI } from "../../shared/const/api";
import { routes } from "../../shared/const";
import placeholderImage from "../../shared/assets/images/images.jpeg";

const parseYear = (dateString) => {
  if (!dateString) return null;
  const year = new Date(dateString).getFullYear();
  return Number.isNaN(year) ? null : year;
};

const formatYears = (birthYear, deathYear) => {
  if (birthYear && deathYear) return `${birthYear}-${deathYear}`;
  if (birthYear) return `${birthYear}-наст. время`;
  if (deathYear) return `?- ${deathYear}`;
  return "Даты неизвестны";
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

export function HistoricalFigureDetailPage() {
  const { id } = useParams();
  const [figure, setFigure] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadFigure = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await HistoricalFiguresAPI.get(id);
        if (!isMounted) return;
        setFigure(data);
      } catch (err) {
        console.error("Не удалось загрузить историческую личность", err);
        if (isMounted) {
          setError("Не удалось загрузить данные. Попробуйте обновить страницу.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadFigure();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const normalized = useMemo(() => {
    if (!figure) return null;
    const birthYear = parseYear(figure.birth_date);
    const deathYear = parseYear(figure.death_date);
    return {
      name: buildName(figure),
      years: formatYears(birthYear, deathYear),
      biography: figure.biography || figure.description || "Описание отсутствует",
      images:
        figure.images
          ?.map((img) => makeAbsolute(img.image_url || img.image))
          .filter(Boolean) || [],
    };
  }, [figure]);

  useEffect(() => {
    if (!normalized) return;
    const firstImage = normalized.images[0] || placeholderImage;
    setActiveImage(firstImage);
  }, [normalized]);

  const breadcrumbsItems = [
    { label: "Главная", to: routes.home },
    { label: "Исторические личности", to: routes.historicalFigures },
    normalized ? { label: normalized.name } : null,
  ].filter(Boolean);

  if (loading) {
    return (
      <>
        <Breadcrumbs items={breadcrumbsItems} />
        <div className={Styles.HistoricalFigureDetailPage}>
          <div className={Styles.StatusMessage}>Загрузка данных...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Breadcrumbs items={breadcrumbsItems} />
        <div className={Styles.HistoricalFigureDetailPage}>
          <div className={`${Styles.StatusMessage} ${Styles.Error}`}>{error}</div>
        </div>
      </>
    );
  }

  if (!normalized) {
    return (
      <>
        <Breadcrumbs items={breadcrumbsItems} />
        <div className={Styles.HistoricalFigureDetailPage}>
          <div className={Styles.StatusMessage}>Историческая личность не найдена.</div>
        </div>
      </>
    );
  }

  const galleryImages = normalized.images.length ? normalized.images : [placeholderImage];

  return (
    <>
      <Breadcrumbs items={breadcrumbsItems} />
      <div className={Styles.HistoricalFigureDetailPage}>
        <div className={Styles.Content}>
          <div className={Styles.ImageGallery}>
            <div className={Styles.MainImage}>
              <img src={activeImage} alt={normalized.name} className={Styles.Image} />
            </div>
            <div className={Styles.Thumbnails}>
              {galleryImages.map((image, index) => (
                <button
                  key={index}
                  type="button"
                  className={Styles.Thumbnail}
                  onClick={() => setActiveImage(image)}
                >
                  <img src={image} alt={`${normalized.name} - фото ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>
          <div className={Styles.Info}>
            <h1 className={Styles.Name}>{normalized.name}</h1>
            <p className={Styles.Years}>{normalized.years}</p>
            <div className={Styles.Description}>
              <h2>Биография</h2>
              <p>{normalized.biography}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}