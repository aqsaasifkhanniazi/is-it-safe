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
  },
};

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

  const changeLang = (l) => { setLang(l); localStorage.setItem('lang', l); };

  const loadReports = async () => {
    const { data } = await axios.get(API + '/reports');
    setReports(data);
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
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}