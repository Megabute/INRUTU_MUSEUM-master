import Styles from "./HistoricalFigureCard.module.css";
import { Link } from "react-router-dom";
import { routes } from "../../../shared/const";

export function HistoricalFigureCard({ figure }) {
  const shortDescription =
    figure.description && figure.description.length > 180
      ? `${figure.description.slice(0, 177)}...`
      : figure.description;

  return (
    <Link to={`${routes.historicalFigures}/${figure.id}`} className={Styles.Card}>
      <div className={Styles.ImageContainer}>
        <img src={figure.image} alt={figure.name} className={Styles.Image} />
      </div>
      <div className={Styles.Content}>
        <h3 className={Styles.Name}>{figure.name}</h3>
        <p className={Styles.Years}>{figure.years}</p>
        <p className={Styles.Description}>{shortDescription}</p>
      </div>
    </Link>
  );
}