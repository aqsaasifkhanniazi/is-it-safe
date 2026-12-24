import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline, useMapEvents } from 'react-leaflet';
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
    confirmDelete: 'Delete this report?', deleted: 'Report deleted', verifiedMsg: 'Report verified',
    verifyBtn: 'Verify',verified: 'Verified', unverified: 'Not verified', deleteBtn: 'Delete',
    sos: 'Emergency SOS', sosPhone: 'Emergency contact number (e.g. 923001234567)',
    sosSend: 'Send location by WhatsApp', sosSms: 'Send location by SMS (needs balance)',
    sosNoGps: 'Could not get your location',
    callNote: 'No internet or balance? Free emergency calls:',
    call15: 'Police 15', call1122: 'Ambulance 1122', call16: 'Fire 16',
    nearby: 'Nearby services', findNearby: 'Find near me', police: 'Police', hospital: 'Hospital', pharmacy: 'Pharmacy',
    none: 'Nothing found nearby (no map data in this area). Use emergency numbers.',
    offline: 'Offline: showing last saved results',
    route: 'Safe route', routeStart: 'Start', routeEnd: 'End', pickStart: 'Click map to set Start', pickEnd: 'Click map to set End',
    findRoute: 'Find route', routeInfo: 'Distance (km)', unsafeNear: 'Unsafe reports near route', clearRoute: 'Clear',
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
    confirmDelete: 'رپورٹ حذف کر دوں؟', deleted: 'رپورٹ حذف ہو گئی', verifiedMsg: 'رپورٹ کی تصدیق ہو گئی',
    verifyBtn: 'تصدیق کریں',verified: 'تصدیق شدہ', unverified: 'غیر تصدیق شدہ', deleteBtn: 'حذف کریں',
    sos: 'ایمرجنسی ایس او ایس', sosPhone: 'ایمرجنسی رابطہ نمبر (مثلاً 923001234567)',
    sosSend: 'واٹس ایپ پر لوکیشن بھیجیں', sosSms: 'ایس ایم ایس پر لوکیشن بھیجیں (بیلنس چاہیے)',
    sosNoGps: 'آپ کی لوکیشن نہیں مل سکی',
    callNote: 'انٹرنیٹ یا بیلنس نہیں؟ مفت ایمرجنسی کال:',
    call15: 'پولیس 15', call1122: 'ایمبولینس 1122', call16: 'فائر 16',
    nearby: 'قریبی سہولیات', findNearby: 'میرے قریب تلاش کریں', police: 'پولیس', hospital: 'ہسپتال', pharmacy: 'فارمیسی',
    none: 'قریب کچھ نہیں ملا (اس علاقے کا نقشہ ڈیٹا نہیں)۔ ایمرجنسی نمبر استعمال کریں۔',
    offline: 'آف لائن: آخری محفوظ نتائج',
    route: 'محفوظ راستہ', routeStart: 'آغاز', routeEnd: 'منزل', pickStart: 'آغاز کے لیے نقشے پر کلک کریں', pickEnd: 'منزل کے لیے نقشے پر کلک کریں',
    findRoute: 'راستہ تلاش کریں', routeInfo: 'فاصلہ (کلومیٹر)', unsafeNear: 'راستے کے قریب غیر محفوظ رپورٹس', clearRoute: 'صاف کریں',
  },
};

function distKm(a, b) {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function ClickPicker({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng) });
  return null;
}

function FlyTo({ center }) {
  const map = useMapEvents({});
  useEffect(() => { if (center) map.setView(center, 14); }, [center]);
  return null;
}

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
  };const delReview = async (id) => {
  if (!window.confirm(t.confirmDelete)) return;
  try {
    await axios.delete(API + '/reviews/' + id, {
      headers: { Authorization: 'Bearer ' + token }
    });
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
          {user?.role === 'admin' && (
  <button onClick={() => delReview(r._id)}>{t.deleteBtn}</button>
)}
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
      <div style={{ marginTop: 8, fontWeight: 'bold', color: report.verified ? '#2e9d4f' : '#888' }}>
          {report.verified ? '✔️ ' + t.verified : t.unverified}
        </div>
      {user?.role === 'admin' && (
  <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
    {!report.verified && <button onClick={async () => {
      await axios.put(`${API}/reports/${report._id}/verify`, {}, { headers: { Authorization: `Bearer ${token}` } });
      alert(t.verifiedMsg);
      window.location.reload();
    }}>✅ {t.verifyBtn}</button>}
    <button style={{ color: 'red' }} onClick={async () => {
      if (!window.confirm(t.confirmDelete)) return;
      await axios.delete(`${API}/reports/${report._id}`, { headers: { Authorization: `Bearer ${token}` } });
      alert(t.deleted);
      window.location.reload();
    }}>🗑️ {t.deleteBtn}</button>
  </div>
)}
    </div>
  );
}

function NearbyBox({ t, onResults }) {
  const [note, setNote] = useState('');

  const showSaved = () => {
    const saved = JSON.parse(localStorage.getItem('nearbySaved') || 'null');
    if (saved && saved.list.length) {
      onResults(saved.list, saved.center);
      setNote(t.offline);
    } else {
      setNote(t.error);
    }
  };

  const SERVERS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
  ];

  const find = () => {
    setNote('...');
    if (!navigator.geolocation) return setNote(t.sosNoGps);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const la = pos.coords.latitude;
        const lo = pos.coords.longitude;
        const around = '(around:5000,' + la + ',' + lo + ')';
        const q =
          '[out:json][timeout:20];(' +
          'node["amenity"~"police|hospital|pharmacy"]' + around + ';' +
          'way["amenity"~"police|hospital|pharmacy"]' + around + ';' +
          ');out center 20;';

        for (let i = 0; i < SERVERS.length; i++) {
          try {
            setNote('... (' + (i + 1) + '/' + SERVERS.length + ')');
            const { data } = await axios.post(
              SERVERS[i],
              'data=' + encodeURIComponent(q),
              { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 15000 }
            );
            if (!data || !data.elements) continue;
            const list = data.elements
              .map((e) => ({
                id: e.id,
                lat: e.lat || (e.center && e.center.lat),
                lng: e.lon || (e.center && e.center.lon),
                type: e.tags && e.tags.amenity,
                name: (e.tags && e.tags.name) || (e.tags && e.tags.amenity),
              }))
              .filter((p) => p.lat && p.lng);
            onResults(list, [la, lo]);
            if (list.length) {
              localStorage.setItem('nearbySaved', JSON.stringify({ list, center: [la, lo] }));
              setNote('');
            } else {
              setNote(t.none);
            }
            return;
          } catch (e) {
            console.log('Server failed:', SERVERS[i], e.message);
          }
        }
        showSaved();
      },
      () => setNote(t.sosNoGps)
    );
  };

  return (
    <div style={{ marginBottom: 10, padding: 8, border: '2px solid #0984e3', borderRadius: 6 }}>
      <b style={{ color: '#0984e3' }}>{t.nearby}</b>
      <button onClick={find} style={{ width: '100%', padding: 8, marginTop: 6 }}>{t.findNearby}</button>
      {note && <div style={{ color: 'crimson', fontSize: 12, marginTop: 4 }}>{note}</div>}
    </div>
  );
}

function SosBox({ t }) {
  const [phone, setPhone] = useState(localStorage.getItem('sosPhone') || '');
  const [note, setNote] = useState('');

  const getLink = (cb) => {
    if (!phone) return setNote(t.sosPhone);
    localStorage.setItem('sosPhone', phone);
    if (!navigator.geolocation) return setNote(t.sosNoGps);
    navigator.geolocation.getCurrentPosition(
      (pos) => cb('https://www.google.com/maps?q=' + pos.coords.latitude + ',' + pos.coords.longitude),
      () => setNote(t.sosNoGps)
    );
  };

  const send = () => {
    getLink((link) => {
      const text = encodeURIComponent('EMERGENCY! I need help. My location: ' + link);
      window.open('https://wa.me/' + phone + '?text=' + text, '_blank');
    });
  };

  const sendSms = () => {
    getLink((link) => {
      const text = encodeURIComponent('EMERGENCY! I need help. My location: ' + link);
      window.location.href = 'sms:+' + phone + '?body=' + text;
    });
  };

  const callStyle = { display: 'block', textAlign: 'center', padding: 8, marginTop: 6, background: '#6c5ce7', color: '#fff', textDecoration: 'none', borderRadius: 3 };

  return (
    <div style={{ marginBottom: 10, padding: 8, border: '2px solid #d63031', borderRadius: 6 }}>
      <b style={{ color: '#d63031' }}>{t.sos}</b>
      <input style={{ width: '100%', padding: 6, margin: '6px 0', boxSizing: 'border-box' }}
        placeholder={t.sosPhone} value={phone} onChange={(e) => setPhone(e.target.value)} />
      <button onClick={send}
        style={{ width: '100%', padding: 8, background: '#d63031', color: '#fff', border: 0 }}>
        {t.sosSend}
      </button>
      <button onClick={sendSms}
        style={{ width: '100%', padding: 8, marginTop: 6, background: '#2d3436', color: '#fff', border: 0 }}>
        {t.sosSms}
      </button>
      {note && <div style={{ color: 'crimson', fontSize: 12 }}>{note}</div>}
      <div style={{ fontSize: 12, marginTop: 8 }}>{t.callNote}</div>
      <a href="tel:15" style={callStyle}>{t.call15}</a>
      <a href="tel:1122" style={callStyle}>{t.call1122}</a>
      <a href="tel:16" style={callStyle}>{t.call16}</a>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');
  const t = T[lang];
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({ day: null, night: null });
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [picked, setPicked] = useState(null);
  const [rep, setRep] = useState({
    title: '', description: '', category: 'other', safetyLevel: 'safe', timeOfDay: 'day',
  });
  const [msg, setMsg] = useState('');
  const [places, setPlaces] = useState([]);
  const [mapCenter, setMapCenter] = useState(null);
  const [mode, setMode] = useState('');
  const [rStart, setRStart] = useState(null);
  const [rEnd, setREnd] = useState(null);
  const [routes, setRoutes] = useState([]);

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

  const findRoute = async () => {
    if (!rStart || !rEnd) return;
    try {
      const url = 'https://router.project-osrm.org/route/v1/driving/' +
        rStart[1] + ',' + rStart[0] + ';' + rEnd[1] + ',' + rEnd[0] +
        '?overview=full&geometries=geojson&alternatives=true';
      const { data } = await axios.get(url);
      const list = data.routes.map((r) => {
        const pts = r.geometry.coordinates.map((c) => [c[1], c[0]]);
        const unsafeCount = reports.filter(
          (rp) => rp.safetyLevel === 'unsafe' && pts.some((p) => distKm(p, [rp.lat, rp.lng]) < 0.3)
        ).length;
        return { pts, km: (r.distance / 1000).toFixed(1), unsafeCount };
      });
      list.sort((a, b) => a.unsafeCount - b.unsafeCount);
      setRoutes(list);
    } catch {
      setMsg(t.error);
    }
  };

  const dir = lang === 'ur' ? 'rtl' : 'ltr';
  const box = { padding: 14, background: '#fff', width: 300, maxHeight: '100vh', overflow: 'auto', fontFamily: 'sans-serif', fontSize: 14 };
  const input = { width: '100%', padding: 6, marginBottom: 8, boxSizing: 'border-box' };
  const dot = (c) => ({ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: c, margin: '0 6px' });
  const typeColor = (ty) => (ty === 'police' ? '#0984e3' : ty === 'hospital' ? '#6c5ce7' : '#00b894');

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

        <SosBox t={t} />
        <NearbyBox t={t} onResults={(list, c) => { setPlaces(list); setMapCenter(c); }} />

        <div style={{ marginBottom: 10, padding: 8, border: '2px solid #2e9d4f', borderRadius: 6 }}>
          <b style={{ color: '#2e9d4f' }}>{t.route}</b>
          <button style={{ width: '100%', padding: 6, marginTop: 6 }} onClick={() => setMode('start')}>
            {t.routeStart} {rStart ? '✔️' : ''}
          </button>
          <button style={{ width: '100%', padding: 6, marginTop: 6 }} onClick={() => setMode('end')}>
            {t.routeEnd} {rEnd ? '✔️' : ''}
          </button>
          {mode && <div style={{ fontSize: 12, color: 'gray' }}>{mode === 'start' ? t.pickStart : t.pickEnd}</div>}
          <button style={{ width: '100%', padding: 6, marginTop: 6 }} onClick={findRoute}>{t.findRoute}</button>
          <button style={{ width: '100%', padding: 6, marginTop: 6 }}
            onClick={() => { setRoutes([]); setRStart(null); setREnd(null); }}>{t.clearRoute}</button>
          {routes.map((r, i) => (
            <div key={i} style={{ fontSize: 12, marginTop: 6, color: i === 0 ? '#2e9d4f' : '#555' }}>
              {i === 0 ? '★ ' : ''}{t.routeInfo}: {r.km} | {t.unsafeNear}: {r.unsafeCount}
            </div>
          ))}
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
          <ClickPicker onPick={(ll) => {
            if (mode === 'start') { setRStart([ll.lat, ll.lng]); setMode(''); }
            else if (mode === 'end') { setREnd([ll.lat, ll.lng]); setMode(''); }
            else setPicked(ll);
          }} />
          <FlyTo center={mapCenter} />
          {picked && <CircleMarker center={[picked.lat, picked.lng]} radius={8} pathOptions={{ color: '#0984e3' }} />}
          {rStart && <CircleMarker center={rStart} radius={8} pathOptions={{ color: '#2e9d4f' }} />}
          {rEnd && <CircleMarker center={rEnd} radius={8} pathOptions={{ color: '#d63031' }} />}
          {routes.map((r, i) => (
            <Polyline key={i} positions={r.pts}
              pathOptions={{ color: i === 0 ? '#2e9d4f' : '#999', weight: i === 0 ? 6 : 4 }} />
          ))}
          {places.map((p) => (
            <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={9}
              pathOptions={{ color: '#fff', weight: 2, fillOpacity: 1, fillColor: typeColor(p.type) }}>
              <Popup><b>{p.name}</b><br />{t[p.type]}</Popup>
            </CircleMarker>
          ))}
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