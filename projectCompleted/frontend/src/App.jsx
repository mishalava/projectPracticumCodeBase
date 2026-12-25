import React from 'react';
import { useEffect, useState } from 'react';
import { request } from './api';
import WizardLayout from './components/WizardLayout';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import SuccessPage from './pages/SuccessPage';
import ThemeStep from './pages/steps/ThemeStep';
import PlaceStep from './pages/steps/PlaceStep';
import HallStep from './pages/steps/HallStep';
import DateStep from './pages/steps/DateStep';
import HostStep from './pages/steps/HostStep';
import SeatingTypeStep from './pages/steps/SeatingTypeStep';
import GuestsStep from './pages/steps/GuestsStep';
import SnacksStep from './pages/steps/SnacksStep';
import MusicStep from './pages/steps/MusicStep';
import ConfirmStep from './pages/steps/ConfirmStep';

// Общий черновик доступен всем шагам мастера.
const emptyEvent = {
  theme_id: null, place_id: null, hall_id: null, event_date: '', time_start: '', time_end: '',
  guests_count: 1, host_id: null, seating_id: null, playlist_id: null, guests: [], snacks: {},
  name: '', phone: '', email: '',
};

export default function App() {
  const [page, setPage] = useState('home');
  const [step, setStep] = useState(1);
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem('ep_auth') || 'null'));
  const [data, setData] = useState(() => JSON.parse(localStorage.getItem('ep_draft') || 'null') || emptyEvent);
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState('');
  const [activeGuest, setActiveGuest] = useState(0);

  useEffect(() => {
    request('/catalog').then(setCatalog).catch(() => setError('Не удалось загрузить данные. Проверьте запуск сервера.'));
  }, []);
  useEffect(() => { localStorage.setItem('ep_draft', JSON.stringify(data)); }, [data]);
  useEffect(() => { window.scrollTo(0, 0); }, [page, step]);

  function update(changes) { setData(current => ({ ...current, ...changes })); }
  function get(table, id) { return catalog?.[table]?.find(item => item.id === id); }
  const total = Object.entries(data.snacks).reduce((sum, [id, quantity]) => sum + (get('snacks', Number(id))?.price || 0) * quantity, 0);

  async function signIn({ login, email, password, repeat }) {
    setError('');
    if (!login && password !== repeat) { setError('Пароли не совпадают'); return; }
    try {
      const result = await request(login ? '/login' : '/register', { method: 'POST', body: JSON.stringify({ email, password }) }, auth?.token);
      setAuth(result);
      localStorage.setItem('ep_auth', JSON.stringify(result));
      update({ email: result.email });
      setPage('wizard');
    } catch (error) { setError(error.message); }
  }

  async function openProfile() {
    try {
      setEvents(await request('/events', {}, auth?.token));
      setPage('profile');
      setError('');
    } catch (error) { setError(error.message); }
  }

  function select(key, id) {
    update({ [key]: id, ...(key === 'place_id' ? { hall_id: null } : {}), ...(key === 'seating_id' && id !== data.seating_id ? { guests: [] } : {}) });
    setQuery('');
    setStep(current => current + 1);
  }

  function next() {
    setError('');
    setStep(current => current + 1);
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('/events', { method: 'POST', body: JSON.stringify(data) }, auth?.token);
      setData({ ...emptyEvent, email: auth?.email || '' });
      setStep(1);
      setActiveGuest(0);
      localStorage.removeItem('ep_draft');
      setPage('success');
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  if (page === 'home') return <HomePage auth={auth} onStart={() => setPage(auth ? 'wizard' : 'auth')} onProfile={openProfile} onLogout={() => { setAuth(null); localStorage.removeItem('ep_auth'); setPage('home'); }} />;
  if (page === 'auth') return <AuthPage error={error} onBack={() => setPage('home')} onSubmit={signIn} />;
  if (page === 'success') return <SuccessPage onProfile={openProfile} onHome={() => setPage('home')} />;
  if (page === 'profile') return <ProfilePage auth={auth} events={events} onBack={() => setPage('home')} onLogout={() => { setAuth(null); localStorage.removeItem('ep_auth'); setPage('home'); }} />;

  const props = { catalog, data, update, select, get, query, setQuery, next, setError, activeGuest, setActiveGuest };
  const screens = [ThemeStep, PlaceStep, HallStep, DateStep, HostStep, SeatingTypeStep, GuestsStep, SnacksStep, MusicStep, ConfirmStep];
  const Step = screens[step - 1];
  function back() { setError(''); setQuery(''); step === 1 ? setPage('home') : setStep(step - 1); }

  return <WizardLayout step={step} error={error} onBack={back}>
    {!catalog ? <p>Загрузка...</p> : <Step {...props} total={total} busy={busy} onSubmit={submit} onCancel={() => { setStep(1); setError(''); setPage('home'); }} />}
  </WizardLayout>;
}
