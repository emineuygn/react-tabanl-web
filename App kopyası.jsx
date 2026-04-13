import { useState } from "react";
import jsPDF from "jspdf";

const cities = [
  "Adana","Adıyaman","Afyonkarahisar","Ağrı","Amasya","Ankara","Antalya","Artvin",
  "Aydın","Balıkesir","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale",
  "Çankırı","Çorum","Denizli","Diyarbakır","Edirne","Elazığ","Erzincan","Erzurum",
  "Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Isparta","Mersin",
  "İstanbul","İzmir","Kars","Kastamonu","Kayseri","Kırklareli","Kırşehir","Kocaeli",
  "Konya","Kütahya","Malatya","Manisa","Kahramanmaraş","Mardin","Muğla","Muş",
  "Nevşehir","Niğde","Ordu","Rize","Sakarya","Samsun","Siirt","Sinop","Sivas",
  "Tekirdağ","Tokat","Trabzon","Tunceli","Şanlıurfa","Uşak","Van","Yozgat","Zonguldak"
];

const firms = [
  { name: "THY", time: "13:00", price: 1500, logo: "🇹🇷" },
  { name: "Pegasus", time: "19:00", price: 1100, logo: "🟡" },
  { name: "AnadoluJet", time: "21:00", price: 1000, logo: "🔵" }
];

export default function App() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [results, setResults] = useState([]);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showPassengerForm, setShowPassengerForm] = useState(false);
  const [passenger, setPassenger] = useState({
    name: "",
    tc: "",
    phone: "",
    email: ""
  });

  const searchFlights = () => {
    if (!from || !to || !date || from === to) return;
    const list = firms.map(f => ({ ...f, from, to, date }));
    setResults(list);
  };

  const addToCart = flight => setCart([...cart, flight]);
  const removeFromCart = index => setCart(cart.filter((_, i) => i !== index));
  const total = cart.reduce((t, f) => t + f.price, 0);

  /* 📄 PDF OLUŞTURAN FONKSİYON */
  const generatePDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("✈️ Uçak Rezervasyon Bilgileri", 20, 20);

    doc.setFontSize(12);
    doc.text("YOLCU BİLGİLERİ", 20, 35);
    doc.text(`Ad Soyad: ${passenger.name}`, 20, 45);
    doc.text(`TC No: ${passenger.tc}`, 20, 55);
    doc.text(`Telefon: ${passenger.phone}`, 20, 65);
    doc.text(`E-posta: ${passenger.email}`, 20, 75);

    doc.text("UÇUŞ BİLGİLERİ", 20, 95);

    let y = 105;
    cart.forEach((c, i) => {
      doc.text(
        `${i + 1}) ${c.name} | ${c.from} → ${c.to} | ${c.date} ${c.time} | ${c.price} ₺`,
        20,
        y
      );
      y += 10;
    });

    doc.text(`Toplam Tutar: ${total} ₺`, 20, y + 10);

    doc.save("ucak_rezervasyon.pdf");
  };

  return (
    <div style={{ padding: 30, fontFamily: "Arial" }}>

      <div
        onClick={() => setShowCart(!showCart)}
        style={{
          position: "fixed",
          top: 20,
          right: 20,
          background: "red",
          color: "white",
          padding: "12px 18px",
          borderRadius: 6,
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        Sepet ({cart.length})
      </div>

      <h1>✈️ Uygun bilet</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: 15, maxWidth: 350 }}>
        <select value={from} onChange={e => setFrom(e.target.value)}>
          <option value="">Nereden</option>
          {cities.map(c => <option key={c}>{c}</option>)}
        </select>

        <select value={to} onChange={e => setTo(e.target.value)}>
          <option value="">Nereye</option>
          {cities.map(c => <option key={c}>{c}</option>)}
        </select>

        <input type="date" value={date} onChange={e => setDate(e.target.value)} />

        <button onClick={searchFlights}>Ara</button>
      </div>

      {results.map((r, i) => (
        <div key={i} style={{ border: "1px solid #ddd", padding: 15, marginTop: 10 }}>
          <b>{r.logo} {r.name}</b><br />
          {r.from} → {r.to} | {r.date} {r.time}<br />
          <b>{r.price} ₺</b><br />
          <button onClick={() => addToCart(r)}>Sepete Ekle</button>
        </div>
      ))}

      {showCart && (
        <div style={{ position: "fixed", right: 20, top: 80, background: "#fff", padding: 15 }}>
          <h3>Sepet</h3>
          {cart.map((c, i) => (
            <div key={i}>
              {c.name} {c.time}
              <button onClick={() => removeFromCart(i)}>–</button>
            </div>
          ))}
          <b>Toplam: {total} ₺</b><br />
          <button onClick={() => setShowPassengerForm(true)}>Ödeme Yap</button>
        </div>
      )}

      {showPassengerForm && (
        <div style={{ background: "#fff", padding: 20, border: "1px solid #ccc" }}>
          <h3>Yolcu Bilgileri</h3>

          <input placeholder="Ad Soyad" value={passenger.name}
            onChange={e => setPassenger({ ...passenger, name: e.target.value })} />

          <input placeholder="TC" value={passenger.tc}
            onChange={e => setPassenger({ ...passenger, tc: e.target.value })} />

          <input placeholder="Telefon" value={passenger.phone}
            onChange={e => setPassenger({ ...passenger, phone: e.target.value })} />

          <input placeholder="E-posta" value={passenger.email}
            onChange={e => setPassenger({ ...passenger, email: e.target.value })} />

          <button
            onClick={() => {
              generatePDF();
              alert(`🎉 Ödeme tamamlandı!\nPDF indirildi`);
              setCart([]);
              setShowPassengerForm(false);
              setPassenger({ name: "", tc: "", phone: "", email: "" });
            }}
          >
            Kaydet & Bitir
          </button>
        </div>
      )}

    </div>
  );
}
