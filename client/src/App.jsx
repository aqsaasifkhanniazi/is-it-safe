import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

const API = 'http://localhost:5000/api';
const COLORS = { safe: '#2e9d4f', moderate: '#f39c12', unsafe: '#d63031' };

const T = {
  en: {
    title: 'Is It Safe?', hello: 'Hello', logout: 'Logout', login: 'Login', register: 'Register',
    name: 'Name', email: 'Email', password: 'Password',
    noAcc: "Don't have an account? Register", haveAcc: 'Have an account? Login',
    registered: 'Registered! Now please login', report: 'Safety report',
    pick: 'Click on the map to choose a location', picked: 'Location selected: ',
    rTitle: 'Title', desc: 'Description', submit: 'Submit report', submitted: 'Report submitted',
    pickFirst: 'Please click a location on the map first', error: 'Something went wrong',
    safe: 'Safe', moderate: 'Moderate', unsafe: 'Unsafe', day: 'Day', night: 'Night',
    cat: { 'poor lighting': 'Poor lighting', 'road closure': 'Road closure', harassment: 'Harassment', theft: 'Theft', other: 'Other' },
    legend: 'Legend',
    dayScore: 'Day safety', nightScore: 'Night safety', noData: 'No data',
    reviews: 'Reviews', noReviews: 'No reviews yet', rating: 'Rating',
    comment: 'Comment', addReview: 'Add review', reviewed: 'Review added',
    loginToReview: 'Login to add a review',
  },
  ur: {
    title: 'کیا یہ محفوظ ہے؟', hello: 'سلام', logout: 'لاگ آؤٹ', login: 'لاگ اِن', register: 'رجسٹر',
    name: 'نام', email: 'ای میل', password: 'پاس ورڈ',
    noAcc: 'اکاؤنٹ نہیں ہے؟ رجسٹر کریں', haveAcc: 'اکاؤنٹ ہے؟ لاگ اِن کریں',
    registered: 'رجسٹر ہو گیا، اب لاگ اِن کریں', report: 'حفاظتی رپورٹ',
    pick: 'جگہ چننے کے لیے نقشے پر کلک کریں', picked: 'جگہ منتخب: ',
    rTitle: 'عنوان', desc: 'تفصیل', submit: 'رپورٹ جمع کریں', submitted: 'رپورٹ جمع ہو گئی',
    pickFirst: 'پہلے نقشے پر جگہ منتخب کریں', error: 'کچھ غلط ہو گیا',
    safe: 'محفوظ', moderate: 'درمیانہ', unsafe: 'غیر محفوظ', day: 'دن', night: 'رات',
    cat: { 'poor lighting': 'کم روشنی', 'road closure': 'سڑک بند', harassment: 'ہراسانی', theft: 'چوری', other: 'دیگر' },
    legend: 'رنگوں کی وضاحت',

    dayScore: 'دن کی حفاظت', nightScore: 'رات کی حفاظت', noData: 'ڈیٹا نہیں',
    reviews: 'جائزے', noReviews: 'ابھی کوئی جائزہ نہیں', rating: 'ریٹنگ',
    comment: 'تبصرہ', addReview: 'جائزہ شامل کریں', reviewed: 'جائزہ شامل ہو گیا',
    loginToReview: 'جائزہ دینے کے لیے لاگ اِن کریں',
  },
};
function ReviewBox({ report, user, token, t }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [note, setNote] = useState('');

  const load = async () => {
    const { data } = await axios.get(API + '/reviews/' + report._id);
    setReviews(data);
  };
  useEffect(() => { load(); }, []);

  const send = async () => {
    try {
      await axios.post(
        API + '/reviews',
        { report: report._id, rating: Number(rating), comment },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      setComment('');
      setNote(t.reviewed);
      load();
    } catch (err) {
      setNote(err.response?.data?.message || t.error);
    }
  };

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div style={{ marginTop: 8, maxWidth: 220 }}>
      <b>{t.reviews}</b> {avg && '(' + avg + ' / 5)'}
      {reviews.length === 0 && <div>{t.noReviews}</div>}
      {reviews.slice(0, 3).map((r) => (
        <div key={r._id} style={{ fontSize: 12 }}>
          {'★'.repeat(r.rating)} {r.userName}: {r.comment}
        </div>
      ))}
      {user ? (
        <div style={{ marginTop: 6 }}>
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{'★'.repeat(n)}</option>
            ))}
          </select>
          <input placeholder={t.comment} value={comment}
            onChange={(e) => setComment(e.target.value)} style={{ width: '100%' }} />
          <button onClick={send}>{t.addReview}</button>
          {note && <div style={{ color: 'green', fontSize: 12 }}>{note}</div>}
        </div>
      ) : (
        <div style={{ fontSize: 12 }}>{t.loginToReview}</div>
      )}
    </div>
  );
}

function ClickPicker({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng) });
  return null;
}

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');
  const t = T[lang];
  const [reports, setReports] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [picked, setPicked] = useState(null);
  const [rep, setRep] = useState({
    title: '', description: '', category: 'other', safetyLevel: 'safe', timeOfDay: 'day',
  });
  const [msg, setMsg] = useState('');
  const [stats, setStats] = useState({ day: null, night: null });

  const changeLang = (l) => { setLang(l); localStorage.setItem('lang', l); };

  const loadReports = async () => {
    const { data } = await axios.get(API + '/reports');
    setReports(data);
    const s = await axios.get(API + '/reports/stats/daynight');
    setStats(s.data);
  };
  useEffect(() => { loadReports(); }, []);

  const submitAuth = async (e) => {
    e.preventDefault();
    try {
      if (authMode === 'register') {
        await axios.post(API + '/auth/register', form);
        setMsg(t.registered);
        setAuthMode('login');
      } else {
        const { data } = await axios.post(API + '/auth/login', form);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        setMsg('');
      }
    } catch (err) {
      setMsg(err.response?.data?.message || t.error);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!picked) return setMsg(t.pickFirst);
    try {
      await axios.post(
        API + '/reports',
        { ...rep, lat: picked.lat, lng: picked.lng },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      setMsg(t.submitted);
      setPicked(null);
      setRep({ title: '', description: '', category: 'other', safetyLevel: 'safe', timeOfDay: 'day' });
      loadReports();
    } catch (err) {
      setMsg(err.response?.data?.message || t.error);
    }
  };

  const dir = lang === 'ur' ? 'rtl' : 'ltr';
  const box = { padding: 14, background: '#fff', width: 300, maxHeight: '100vh', overflow: 'auto', fontFamily: 'sans-serif', fontSize: 14 };
  const input = { width: '100%', padding: 6, marginBottom: 8, boxSizing: 'border-box' };
  const dot = (c) => ({ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: c, margin: '0 6px' });

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={box} dir={dir}>
        <div style={{ marginBottom: 8 }}>
          <button onClick={() => changeLang('en')} disabled={lang === 'en'}>English</button>{' '}
          <button onClick={() => changeLang('ur')} disabled={lang === 'ur'}>اردو</button>
        </div>
        <h2 style={{ marginTop: 0 }}>{t.title}</h2>

        <div style={{ marginBottom: 10 }}>
          <b>{t.legend}:</b><br />
          <span style={dot(COLORS.safe)}></span>{t.safe}
          <span style={dot(COLORS.moderate)}></span>{t.moderate}
          <span style={dot(COLORS.unsafe)}></span>{t.unsafe}
        </div>
        <div style={{ marginBottom: 10 }}>
          {t.dayScore}: <b>{stats.day === null ? t.noData : stats.day + '%'}</b><br />
          {t.nightScore}: <b>{stats.night === null ? t.noData : stats.night + '%'}</b>
        </div>

        {!user ? (
          <form onSubmit={submitAuth}>
            <h4>{authMode === 'login' ? t.login : t.register}</h4>
            {authMode === 'register' && (
              <input style={input} placeholder={t.name} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            )}
            <input style={input} placeholder={t.email} value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input style={input} type="password" placeholder={t.password} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="submit" style={{ width: '100%', padding: 8 }}>
              {authMode === 'login' ? t.login : t.register}
            </button>
            <p style={{ cursor: 'pointer', color: 'blue' }}
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              {authMode === 'login' ? t.noAcc : t.haveAcc}
            </p>
          </form>
        ) : (
          <div>
            <p>{t.hello}, <b>{user.name}</b> <button onClick={logout}>{t.logout}</button></p>
            <form onSubmit={submitReport}>
              <h4>{t.report}</h4>
              <p style={{ color: picked ? 'green' : 'gray' }}>
                {picked ? t.picked + picked.lat.toFixed(4) + ', ' + picked.lng.toFixed(4) : t.pick}
              </p>
              <input style={input} placeholder={t.rTitle} value={rep.title}
                onChange={(e) => setRep({ ...rep, title: e.target.value })} />
              <textarea style={input} placeholder={t.desc} value={rep.description}
                onChange={(e) => setRep({ ...rep, description: e.target.value })} />
              <select style={input} value={rep.category}
                onChange={(e) => setRep({ ...rep, category: e.target.value })}>
                {Object.keys(t.cat).map((k) => (
                  <option key={k} value={k}>{t.cat[k]}</option>
                ))}
              </select>
              <select style={input} value={rep.safetyLevel}
                onChange={(e) => setRep({ ...rep, safetyLevel: e.target.value })}>
                <option value="safe">{t.safe}</option>
                <option value="moderate">{t.moderate}</option>
                <option value="unsafe">{t.unsafe}</option>
              </select>
              <select style={input} value={rep.timeOfDay}
                onChange={(e) => setRep({ ...rep, timeOfDay: e.target.value })}>
                <option value="day">{t.day}</option>
                <option value="night">{t.night}</option>
              </select>
              <button type="submit" style={{ width: '100%', padding: 8 }}>{t.submit}</button>
            </form>
          </div>
        )}
        {msg && <p style={{ color: 'crimson' }}>{msg}</p>}
      </div>

      <div style={{ flex: 1 }}>
        <MapContainer center={[31.5204, 74.3587]} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickPicker onPick={setPicked} />
          {picked && <CircleMarker center={[picked.lat, picked.lng]} radius={8} pathOptions={{ color: '#0984e3' }} />}
          {reports.map((r) => (
            <CircleMarker key={r._id} center={[r.lat, r.lng]} radius={12}
              pathOptions={{ color: '#ffffff', weight: 2, fillColor: COLORS[r.safetyLevel], fillOpacity: 0.9 }}>
              <Popup>
                <b>{r.title}</b><br />
                {r.description}<br />
                {t.cat[r.category] || r.category} | {r.timeOfDay === 'day' ? t.day : t.night} | {t[r.safetyLevel]}
                <ReviewBox report={r} user={user} token={token} t={t} />
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}