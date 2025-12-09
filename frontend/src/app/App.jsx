import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import BaseLayout from '../shared/ui/BaseLayout/BaseLayout';
import { routes } from '../shared/const';
import { HomePage, ContactsPage, NotFoundPage, Excursions, HallPage, ArtifactPage, HistoricalFiguresPage, HistoricalFigureDetailPage, FeedbackPage } from '../pages';

function App() {
  return (
    <BaseLayout>
      <Routes>
        <Route path="/" element={<Navigate to={routes.home} replace />} />
        <Route path={routes.home} element={<HomePage />} />
        <Route path={routes.excursions} element={<Excursions />} />
        <Route path={routes.halls} element={<HallPage />} />
        <Route path={routes.contacts} element={<ContactsPage />} />
        <Route path={routes.survey} element={<FeedbackPage />} />
        <Route path="/artifacts/*" element={<ArtifactPage />} />
        <Route path={routes.historicalFigures} element={<HistoricalFiguresPage />} />
        <Route path={`${routes.historicalFigures}/:id`} element={<HistoricalFigureDetailPage />} />
        <Route path="/historical-figures/*" element={<Navigate to={routes.historicalFigures} replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BaseLayout>
  );
}

export default App;
